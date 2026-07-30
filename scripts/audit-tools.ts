/**
 * Runs every tool page's own example input through the converter that page
 * wires up, then checks the result against what the page claims to produce.
 *
 * The point is coverage: the hand-written suites assert deeply on ~40 tools,
 * this one touches all of them and catches the class of bug that produces a
 * visibly wrong answer — a throw, an empty pane, invalid JSON on a `*-to-json`
 * tool, or output that ignored the input entirely.
 *
 * Usage: npx tsx scripts/audit-tools.ts [--verbose] [--only <slug>]
 */

import { readFileSync, readdirSync, existsSync } from 'node:fs'
import { join } from 'node:path'
import * as converters from '../src/lib/converters'

const APP_DIR = join(import.meta.dirname, '..', 'src', 'app')
const args = process.argv.slice(2)
const VERBOSE = args.includes('--verbose')
const ONLY = args.includes('--only') ? args[args.indexOf('--only') + 1] : null

type Severity = 'fail' | 'warn'

interface Finding {
  slug: string
  fn: string
  severity: Severity
  issue: string
  detail: string
}

/**
 * Behaviour that trips a heuristic but is correct, with the reason it is
 * correct. Anything not listed here is a genuinely new signal worth reading.
 */
const EXPECTED: Record<string, string> = {
  // Viewer/utility tools whose job is to validate and pretty-print. Their
  // examples are already formatted, so identical output is the right answer.
  'passthrough:json-copy': 'validates then returns the document unchanged',
  'passthrough:json-download': 'validates then returns the document unchanged',
  'passthrough:json-upload': 'validates and pretty-prints',
  'passthrough:json-editor': 'validates then returns the document unchanged',
  'passthrough:json-expand': 'pretty-prints; the example is already expanded',
  'passthrough:json-explorer': 'pretty-prints; the example is already expanded',
  'passthrough:json-file-viewer': 'pretty-prints; the example is already expanded',
  'passthrough:json-clipboard-viewer': 'pretty-prints; the example is already expanded',
  'passthrough:json-viewer': 'pretty-prints; the example is already expanded',

  // Transforms that cannot be information-preserving in both directions.
  'lossy-round-trip:json-to-schema': 'a schema describes data, it does not contain it',
  'lossy-round-trip:schema-to-json': 'sample data generated from a schema is not the original',
  'lossy-round-trip:json-to-openapi': 'an OpenAPI document wraps data in a spec envelope',
  'lossy-round-trip:openapi-to-json': 'extracting data from a spec drops the envelope',
  'lossy-round-trip:json-to-postman': 'a Postman collection adds ids and metadata',
  'lossy-round-trip:postman-to-json': 'extracting requests drops collection metadata',
  'lossy-round-trip:json-to-graphql-schema': 'a GraphQL schema is types, not values',
  'lossy-round-trip:json-to-oracle': 'SQL has no boolean type, so true/false become 1/0',
  'lossy-round-trip:json-to-sqlite': 'SQL has no boolean type, so true/false become 1/0',
  'lossy-round-trip:json-to-vcard': 'vCard has a fixed field set and adds required properties',
  'lossy-round-trip:json-to-xml': 'XML requires a single root element, which wraps the document',

  // XOR ciphertext deliberately does not carry the key, so the reverse
  // direction needs the user to supply the same `key:` line again.
  'reverse-throws:json-encrypt': 'the key is not embedded in the encrypted output by design',
}

interface ToolSpec {
  slug: string
  file: string
  convertFn?: string
  reverseFn?: string
  example?: string
  outputLanguage?: string
  inputLanguage?: string
  convertLabel?: string
}

/**
 * Reads a JS expression starting at `from`, stopping at the first newline that
 * is outside every string and bracket. Handles the four shapes these pages use:
 * single/double-quoted strings, template literals, and `JSON.stringify(...)`.
 */
function readExpression(src: string, from: number): string {
  let i = from
  let depth = 0
  let quote: string | null = null
  let escaped = false

  while (i < src.length) {
    const ch = src[i]

    if (escaped) {
      escaped = false
      i++
      continue
    }
    if (ch === '\\') {
      escaped = true
      i++
      continue
    }
    if (quote) {
      if (ch === quote) quote = null
      i++
      continue
    }
    if (ch === "'" || ch === '"' || ch === '`') {
      quote = ch
      i++
      continue
    }
    if (ch === '(' || ch === '[' || ch === '{') depth++
    if (ch === ')' || ch === ']' || ch === '}') depth--
    if (ch === '\n' && depth === 0) break
    i++
  }

  return src.slice(from, i).trim().replace(/;$/, '')
}

function attr(src: string, name: string): string | undefined {
  const braced = new RegExp(`${name}=\\{([A-Za-z0-9_]+)\\}`).exec(src)
  if (braced) return braced[1]
  const quoted = new RegExp(`${name}="([^"]*)"`).exec(src)
  return quoted?.[1]
}

function collectTools(): ToolSpec[] {
  const specs: ToolSpec[] = []

  for (const slug of readdirSync(APP_DIR, { withFileTypes: true })) {
    if (!slug.isDirectory()) continue
    const file = join(APP_DIR, slug.name, 'ToolPageClient.tsx')
    if (!existsSync(file)) continue

    const src = readFileSync(file, 'utf8')
    const spec: ToolSpec = {
      slug: slug.name,
      file,
      convertFn: attr(src, 'onConvert'),
      reverseFn: attr(src, 'onReverse'),
      outputLanguage: attr(src, 'outputLanguage'),
      inputLanguage: attr(src, 'inputLanguage'),
      convertLabel: attr(src, 'convertLabel'),
    }

    const marker = src.indexOf('const example = ')
    if (marker !== -1) {
      const expression = readExpression(src, marker + 'const example = '.length)
      try {
        spec.example = eval(expression) as string
      } catch (e) {
        spec.example = undefined
        if (VERBOSE) console.error(`  [${slug.name}] could not evaluate example: ${(e as Error).message}`)
      }
    }

    specs.push(spec)
  }

  return specs.sort((a, b) => a.slug.localeCompare(b.slug))
}

const registry = converters as unknown as Record<string, (input: string) => string | Promise<string>>

/** Structural equality ignoring key order — for round-trip comparisons. */
function deepEqual(a: unknown, b: unknown): boolean {
  if (a === b) return true
  if (typeof a !== typeof b || a === null || b === null) return false
  if (Array.isArray(a) !== Array.isArray(b)) return false
  if (typeof a !== 'object') return false

  const ka = Object.keys(a as object).sort()
  const kb = Object.keys(b as object).sort()
  if (ka.length !== kb.length || ka.some((k, i) => k !== kb[i])) return false
  return ka.every(k =>
    deepEqual((a as Record<string, unknown>)[k], (b as Record<string, unknown>)[k]),
  )
}

async function audit(): Promise<Finding[]> {
  const findings: Finding[] = []
  const specs = collectTools().filter(s => (ONLY ? s.slug === ONLY : true))

  let ran = 0
  let skipped = 0

  for (const spec of specs) {
    const { slug, convertFn, example } = spec

    if (!convertFn) {
      skipped++
      if (VERBOSE) console.log(`  skip ${slug} (bespoke page, no onConvert)`)
      continue
    }

    const fn = registry[convertFn]
    if (typeof fn !== 'function') {
      findings.push({
        slug,
        fn: convertFn,
        severity: 'fail',
        issue: 'missing-converter',
        detail: `'${convertFn}' is not exported from src/lib/converters`,
      })
      continue
    }

    if (example === undefined) {
      findings.push({
        slug,
        fn: convertFn,
        severity: 'warn',
        issue: 'no-example',
        detail: 'page has no usable exampleInput, so it could not be exercised',
      })
      continue
    }

    ran++

    let output: string
    try {
      output = await fn(example)
    } catch (e) {
      findings.push({
        slug,
        fn: convertFn,
        severity: 'fail',
        issue: 'throws-on-own-example',
        detail: (e as Error).message,
      })
      continue
    }

    if (typeof output !== 'string') {
      findings.push({
        slug,
        fn: convertFn,
        severity: 'fail',
        issue: 'non-string-output',
        detail: `returned ${typeof output}`,
      })
      continue
    }

    if (output.trim() === '') {
      findings.push({
        slug,
        fn: convertFn,
        severity: 'fail',
        issue: 'empty-output',
        detail: 'produced an empty result from its own example',
      })
      continue
    }

    // A tool whose output pane is labelled JSON must emit parseable JSON,
    // otherwise the editor shows red squiggles on a "successful" conversion.
    const claimsJson = spec.outputLanguage === 'json' || (!spec.outputLanguage && slug.endsWith('-to-json'))
    if (claimsJson && !output.startsWith('data:')) {
      try {
        JSON.parse(output)
      } catch (e) {
        findings.push({
          slug,
          fn: convertFn,
          severity: 'fail',
          issue: 'invalid-json-output',
          detail: `${(e as Error).message} — first 80 chars: ${JSON.stringify(output.slice(0, 80))}`,
        })
        continue
      }
    }

    // Output that is byte-identical to the input means the converter almost
    // certainly fell through without doing anything.
    if (output.trim() === example.trim() && !/formatter|beautif|pretty|indent|validat/.test(slug)) {
      findings.push({
        slug,
        fn: convertFn,
        severity: 'warn',
        issue: 'passthrough',
        detail: 'output is identical to the input',
      })
    }

    // Round-trip: for a bidirectional JSON pair, reverse(convert(x)) should
    // recover the original document.
    if (spec.reverseFn && registry[spec.reverseFn]) {
      let restored: string | undefined
      try {
        restored = await registry[spec.reverseFn](output)
      } catch (e) {
        findings.push({
          slug,
          fn: spec.reverseFn,
          severity: 'warn',
          issue: 'reverse-throws',
          detail: `reverse of its own forward output failed: ${(e as Error).message}`,
        })
      }

      if (restored !== undefined) {
        let original: unknown
        let roundTripped: unknown
        try {
          original = JSON.parse(example)
          roundTripped = JSON.parse(restored)
        } catch {
          original = undefined
        }
        if (original !== undefined && !deepEqual(original, roundTripped)) {
          findings.push({
            slug,
            fn: `${convertFn} → ${spec.reverseFn}`,
            severity: 'warn',
            issue: 'lossy-round-trip',
            detail: `round trip changed the document: ${JSON.stringify(roundTripped).slice(0, 120)}`,
          })
        }
      }
    }

    if (VERBOSE) console.log(`  ok ${slug} (${convertFn})`)
  }

  console.log(`\nExercised ${ran} tools, skipped ${skipped} bespoke pages.`)
  return findings
}

function report(label: string, group: Finding[]) {
  if (group.length === 0) return
  console.log(`\n${label} (${group.length})`)
  const byIssue = new Map<string, Finding[]>()
  for (const f of group) {
    if (!byIssue.has(f.issue)) byIssue.set(f.issue, [])
    byIssue.get(f.issue)!.push(f)
  }
  for (const [issue, items] of [...byIssue].sort((a, b) => b[1].length - a[1].length)) {
    console.log(`\n  ${issue} — ${items.length}`)
    for (const item of items) {
      console.log(`    ${item.slug} [${item.fn}]`)
      console.log(`      ${item.detail}`)
    }
  }
}

audit().then(all => {
  const known = all.filter(f => EXPECTED[`${f.issue}:${f.slug}`])
  const findings = all.filter(f => !EXPECTED[`${f.issue}:${f.slug}`])
  const fails = findings.filter(f => f.severity === 'fail')
  const warns = findings.filter(f => f.severity === 'warn')

  report('FAILURES', fails)
  report('WARNINGS', warns)

  if (known.length > 0) {
    console.log(`\nKnown and accepted (${known.length}) — see EXPECTED in this script`)
    if (VERBOSE) {
      for (const f of known) {
        console.log(`  ${f.slug} [${f.issue}] — ${EXPECTED[`${f.issue}:${f.slug}`]}`)
      }
    }
  }

  console.log(`\n=== ${fails.length} failures, ${warns.length} warnings ===`)
  if (fails.length > 0) process.exit(1)
})
