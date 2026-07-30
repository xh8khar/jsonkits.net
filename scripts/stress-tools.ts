/**
 * Feeds every JSON-input tool a battery of awkward-but-valid documents.
 *
 * A tool is allowed to reject input it cannot handle — "JSON to CSV needs an
 * array of objects" is a fine answer. What it must not do is crash on an
 * internal assumption (`TypeError: Cannot read properties of undefined`) or
 * emit a result with `undefined` / `[object Object]` baked into it, because
 * both of those reach the user as a broken-looking answer.
 *
 * Usage: npx tsx scripts/stress-tools.ts [--verbose] [--only <slug>]
 */

import { readFileSync, readdirSync, existsSync } from 'node:fs'
import { join } from 'node:path'
import * as converters from '../src/lib/converters'
import { friendlyConvertError } from '../src/lib/errorFormatter'

const APP_DIR = join(import.meta.dirname, '..', 'src', 'app')
const args = process.argv.slice(2)
const VERBOSE = args.includes('--verbose')
const ONLY = args.includes('--only') ? args[args.indexOf('--only') + 1] : null

const CASES: { name: string; json: string }[] = [
  { name: 'empty-object', json: '{}' },
  { name: 'empty-array', json: '[]' },
  { name: 'null-root', json: 'null' },
  { name: 'scalar-root', json: '42' },
  { name: 'string-root', json: '"hello"' },
  { name: 'array-of-empty-objects', json: '[{},{}]' },
  { name: 'null-values', json: '{"a":null,"b":null}' },
  { name: 'nested-nulls', json: '{"a":{"b":{"c":null}}}' },
  { name: 'mixed-array', json: '[1,"two",null,true,{"a":1},[2]]' },
  { name: 'ragged-rows', json: '[{"a":1},{"b":2},{"a":3,"c":4}]' },
  { name: 'unicode', json: '{"emoji":"🚀","cjk":"日本語","accents":"café"}' },
  { name: 'escapes', json: '{"quote":"say \\"hi\\"","tab":"a\\tb","newline":"a\\nb","back":"a\\\\b"}' },
  { name: 'awkward-keys', json: '{"class":1,"1abc":2,"a-b":3,"a b":4,"":5,"$ref":6}' },
  { name: 'deep-nesting', json: '{"a":{"b":{"c":{"d":{"e":{"f":{"g":1}}}}}}}' },
  { name: 'big-numbers', json: '{"big":9007199254740993,"neg":-0.000001,"exp":1e21}' },
  { name: 'empty-strings', json: '{"a":"","b":[""]}' },
  { name: 'array-of-arrays', json: '[[1,2],[3,4]]' },
  { name: 'bool-only', json: '{"yes":true,"no":false}' },
]

interface Finding {
  slug: string
  fn: string
  caseName: string
  issue: string
  detail: string
}

function attr(src: string, name: string): string | undefined {
  const braced = new RegExp(`${name}=\\{([A-Za-z0-9_]+)\\}`).exec(src)
  if (braced) return braced[1]
  const quoted = new RegExp(`${name}="([^"]*)"`).exec(src)
  return quoted?.[1]
}

const registry = converters as unknown as Record<string, (input: string) => string | Promise<string>>

/**
 * What matters is the message that reaches the pane, not the class thrown.
 * A tool may raise a `TypeError` internally as long as the error formatter
 * turns it into an instruction the reader can act on.
 */
function leaksInternals(e: unknown): boolean {
  const raw = (e as Error)?.message ?? String(e)
  const shown = friendlyConvertError('tool', raw)
  return /Cannot read propert|Cannot convert undefined|Cannot use 'in' operator|is not a function|is not iterable|undefined is not|Maximum call stack|Converting circular|\bof undefined\b|\bof null\b/i.test(
    shown,
  )
}

async function stress(): Promise<{ findings: Finding[]; ran: number; checks: number }> {
  const findings: Finding[] = []
  let ran = 0
  let checks = 0

  const slugs = readdirSync(APP_DIR, { withFileTypes: true })
    .filter(d => d.isDirectory())
    .map(d => d.name)
    .filter(s => (ONLY ? s === ONLY : true))
    .sort()

  for (const slug of slugs) {
    const file = join(APP_DIR, slug, 'ToolPageClient.tsx')
    if (!existsSync(file)) continue

    const src = readFileSync(file, 'utf8')
    const fnName = attr(src, 'onConvert')
    if (!fnName) continue

    // Only tools that take JSON in — feeding JSON to a CSV parser proves nothing.
    const inputLanguage = attr(src, 'inputLanguage') ?? 'json'
    if (inputLanguage !== 'json') continue

    const fn = registry[fnName]
    if (typeof fn !== 'function') continue

    ran++

    for (const testCase of CASES) {
      checks++
      let output: string
      try {
        output = await fn(testCase.json)
      } catch (e) {
        if (leaksInternals(e)) {
          findings.push({
            slug,
            fn: fnName,
            caseName: testCase.name,
            issue: 'unhelpful-error',
            detail: `shown to user: ${friendlyConvertError('tool', (e as Error).message)}`,
          })
        }
        continue
      }

      if (typeof output !== 'string') continue

      if (/\bundefined\b/.test(output)) {
        findings.push({
          slug,
          fn: fnName,
          caseName: testCase.name,
          issue: 'undefined-in-output',
          detail: output.slice(0, 140).replace(/\n/g, '\\n'),
        })
      } else if (output.includes('[object Object]')) {
        findings.push({
          slug,
          fn: fnName,
          caseName: testCase.name,
          issue: 'stringified-object',
          detail: output.slice(0, 140).replace(/\n/g, '\\n'),
        })
      } else if (/\bNaN\b/.test(output)) {
        findings.push({
          slug,
          fn: fnName,
          caseName: testCase.name,
          issue: 'nan-in-output',
          detail: output.slice(0, 140).replace(/\n/g, '\\n'),
        })
      }
    }

    if (VERBOSE) console.log(`  stressed ${slug} (${fnName})`)
  }

  return { findings, ran, checks }
}

stress().then(({ findings, ran, checks }) => {
  console.log(`\nStressed ${ran} JSON-input tools with ${CASES.length} payloads (${checks} runs).`)

  const byIssue = new Map<string, Finding[]>()
  for (const f of findings) {
    if (!byIssue.has(f.issue)) byIssue.set(f.issue, [])
    byIssue.get(f.issue)!.push(f)
  }

  for (const [issue, items] of [...byIssue].sort((a, b) => b[1].length - a[1].length)) {
    // Group by tool so one broken converter isn't reported 18 times.
    const byTool = new Map<string, Finding[]>()
    for (const item of items) {
      const key = `${item.slug} [${item.fn}]`
      if (!byTool.has(key)) byTool.set(key, [])
      byTool.get(key)!.push(item)
    }
    console.log(`\n${issue} — ${items.length} across ${byTool.size} tools`)
    for (const [tool, group] of byTool) {
      console.log(`  ${tool}`)
      console.log(`    cases: ${group.map(g => g.caseName).join(', ')}`)
      console.log(`    e.g. ${group[0].detail}`)
    }
  }

  console.log(`\n=== ${findings.length} problems across ${byIssue.size} categories ===`)
  if (findings.length > 0) process.exit(1)
})
