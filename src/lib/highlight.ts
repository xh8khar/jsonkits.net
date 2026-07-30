export type TokenKind = 'key' | 'string' | 'number' | 'literal' | 'punct' | 'plain'

export interface Token {
  text: string
  kind: TokenKind
}

const JSON_TOKENS =
  /("(?:\\.|[^"\\])*")(\s*:)|("(?:\\.|[^"\\])*")|\b(true|false|null)\b|(-?\d+(?:\.\d+)?(?:[eE][+-]?\d+)?)|([{}[\],:])/g

/**
 * Splits JSON source into coloured spans. Deliberately lenient — it runs while
 * the visitor is mid-keystroke, so partial and invalid documents still colour.
 */
export function tokenizeJson(source: string): Token[] {
  const tokens: Token[] = []
  let last = 0
  let match: RegExpExecArray | null

  JSON_TOKENS.lastIndex = 0
  while ((match = JSON_TOKENS.exec(source)) !== null) {
    if (match.index > last) tokens.push({ text: source.slice(last, match.index), kind: 'plain' })

    if (match[1]) {
      tokens.push({ text: match[1], kind: 'key' })
      tokens.push({ text: match[2], kind: 'punct' })
    } else if (match[3]) {
      tokens.push({ text: match[3], kind: 'string' })
    } else if (match[4]) {
      tokens.push({ text: match[4], kind: 'literal' })
    } else if (match[5]) {
      tokens.push({ text: match[5], kind: 'number' })
    } else if (match[6]) {
      tokens.push({ text: match[6], kind: 'punct' })
    }

    last = match.index + match[0].length
  }

  if (last < source.length) tokens.push({ text: source.slice(last), kind: 'plain' })
  return tokens
}

/** Matches the editor theme, so highlighting reads the same everywhere. */
export const tokenClass: Record<TokenKind, string> = {
  key: 'text-accent font-semibold',
  string: 'text-brace',
  number: 'text-cat-generator',
  literal: 'text-ok',
  punct: 'text-ink-subtle',
  plain: '',
}

export interface JsonShape {
  keys: number
  depth: number
  nodes: number
}

/** Structural summary of a parsed document — the numbers a developer scans for. */
export function describeJson(value: unknown): JsonShape {
  let keys = 0
  let nodes = 0

  const walk = (node: unknown, depth: number): number => {
    nodes += 1
    if (Array.isArray(node)) {
      return node.reduce<number>((deepest, item) => Math.max(deepest, walk(item, depth + 1)), depth)
    }
    if (node && typeof node === 'object') {
      const entries = Object.values(node as Record<string, unknown>)
      keys += entries.length
      return entries.reduce<number>((deepest, item) => Math.max(deepest, walk(item, depth + 1)), depth)
    }
    return depth
  }

  // `walk` is what fills `keys` and `nodes`, so it has to run before the
  // summary object reads them — an inline `depth: walk(...)` would report zero.
  const depth = walk(value, 1)
  return { keys, depth, nodes }
}

/** Turns a `JSON.parse` byte offset into a line/column a person can act on. */
export function positionToLineCol(source: string, message: string): string | null {
  const match = /position (\d+)/.exec(message)
  if (!match) return null
  const offset = Number(match[1])
  const before = source.slice(0, offset)
  const line = before.split('\n').length
  const column = offset - before.lastIndexOf('\n')
  return `line ${line}, column ${column}`
}
