'use client'

import { useCallback, useMemo, useRef, useState } from 'react'
import Link from 'next/link'
import { ArrowUpRight, Check, Copy, Minimize2, Sparkles } from 'lucide-react'
import { describeJson, positionToLineCol, tokenClass, tokenizeJson } from '@/lib/highlight'
import { cn } from '@/lib/cn'

const SAMPLE = `{
  "service": "checkout-api",
  "version": "2.7.1",
  "healthy": true,
  "regions": ["us-east-1", "eu-west-2"],
  "latency_ms": { "p50": 42, "p95": 118, "p99": 240 },
  "last_deploy": "2026-07-28T09:14:00Z",
  "replicas": 6,
  "flags": { "canary": false, "tracing": null }
}`

// Both layers must lay text out identically or the highlight drifts from the caret.
const TEXT_LAYER =
  'absolute inset-0 m-0 h-full w-full whitespace-pre-wrap break-words border-0 p-3.5 ' +
  'font-mono text-[12.5px] leading-[1.65] tracking-normal'

export default function HeroPlayground() {
  const [source, setSource] = useState(SAMPLE)
  const [copied, setCopied] = useState(false)
  const preRef = useRef<HTMLPreElement>(null)

  const parsed = useMemo(() => {
    if (!source.trim()) return { ok: false as const, detail: 'Nothing to parse yet' }
    try {
      return { ok: true as const, value: JSON.parse(source) as unknown }
    } catch (e) {
      const message = (e as Error).message
      const where = positionToLineCol(source, message)
      return { ok: false as const, detail: where ? `Parse error at ${where}` : message }
    }
  }, [source])

  const shape = useMemo(() => (parsed.ok ? describeJson(parsed.value) : null), [parsed])
  const tokens = useMemo(() => tokenizeJson(source), [source])
  const bytes = useMemo(() => new Blob([source]).size, [source])

  const syncScroll = useCallback((e: React.UIEvent<HTMLTextAreaElement>) => {
    if (!preRef.current) return
    preRef.current.scrollTop = e.currentTarget.scrollTop
    preRef.current.scrollLeft = e.currentTarget.scrollLeft
  }, [])

  const format = useCallback(() => {
    if (parsed.ok) setSource(JSON.stringify(parsed.value, null, 2))
  }, [parsed])

  const minify = useCallback(() => {
    if (parsed.ok) setSource(JSON.stringify(parsed.value))
  }, [parsed])

  const copy = useCallback(() => {
    navigator.clipboard.writeText(source).then(() => {
      setCopied(true)
      setTimeout(() => setCopied(false), 1400)
    })
  }, [source])

  return (
    <div className="overflow-hidden rounded-xl border border-accent-line bg-surface shadow-[0_0_0_1px_rgb(var(--accent-rgb)/0.15),0_24px_60px_-20px_rgb(var(--accent-rgb)/0.45)]">
      <div className="flex h-10 items-center gap-2.5 border-b border-line bg-surface-2 px-3">
        <span className="flex gap-1.5" aria-hidden="true">
          <span className="h-2.5 w-2.5 rounded-full bg-bad/70" />
          <span className="h-2.5 w-2.5 rounded-full bg-warn/70" />
          <span className="h-2.5 w-2.5 rounded-full bg-ok/70" />
        </span>
        <span className="font-mono text-[11px] text-ink-muted">payload.json</span>
        <span
          className={cn(
            'inline-flex items-center gap-1 rounded border px-1.5 py-px font-mono text-[10px] font-medium',
            parsed.ok ? 'border-ok-line bg-ok-soft text-ok' : 'border-bad-line bg-bad-soft text-bad',
          )}
        >
          <span className={cn('h-1.5 w-1.5 rounded-full', parsed.ok ? 'bg-ok' : 'bg-bad')} aria-hidden="true" />
          {parsed.ok ? 'valid' : 'invalid'}
        </span>
        <span className="ml-auto font-mono text-[11px] tnum text-ink-subtle">{bytes} B</span>
      </div>

      <div className="relative h-[17rem] bg-canvas">
        <pre ref={preRef} aria-hidden="true" className={cn(TEXT_LAYER, 'overflow-hidden text-ink')}>
          {tokens.map((token, i) => (
            <span key={i} className={tokenClass[token.kind]}>
              {token.text}
            </span>
          ))}
          {'\n'}
        </pre>
        <textarea
          value={source}
          onChange={e => setSource(e.target.value)}
          onScroll={syncScroll}
          spellCheck={false}
          aria-label="Editable JSON sample"
          className={cn(
            TEXT_LAYER,
            'resize-none overflow-auto bg-transparent text-transparent caret-accent outline-none',
          )}
        />
      </div>

      <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5 border-t border-line bg-surface-2 px-3 py-2 font-mono text-[11px] text-ink-subtle">
        {parsed.ok && shape ? (
          <>
            <span className="tnum">
              <span className="font-semibold text-accent">{shape.keys}</span> keys
            </span>
            <span aria-hidden="true">·</span>
            <span className="tnum">
              depth <span className="font-semibold text-accent">{shape.depth}</span>
            </span>
            <span aria-hidden="true">·</span>
            <span className="tnum">
              <span className="font-semibold text-accent">{shape.nodes}</span> nodes
            </span>
          </>
        ) : (
          <span className="text-bad">{parsed.detail}</span>
        )}

        <div className="ml-auto flex items-center gap-1">
          <button
            onClick={format}
            disabled={!parsed.ok}
            className="flex h-6 items-center gap-1 rounded px-1.5 transition-colors hover:bg-surface-3 hover:text-ink disabled:pointer-events-none disabled:opacity-40 cursor-pointer"
          >
            <Sparkles className="h-3 w-3" aria-hidden="true" />
            format
          </button>
          <button
            onClick={minify}
            disabled={!parsed.ok}
            className="flex h-6 items-center gap-1 rounded px-1.5 transition-colors hover:bg-surface-3 hover:text-ink disabled:pointer-events-none disabled:opacity-40 cursor-pointer"
          >
            <Minimize2 className="h-3 w-3" aria-hidden="true" />
            minify
          </button>
          <button
            onClick={copy}
            aria-label="Copy sample"
            className="flex h-6 items-center gap-1 rounded px-1.5 transition-colors hover:bg-surface-3 hover:text-ink cursor-pointer"
          >
            {copied ? (
              <Check className="h-3 w-3 text-ok" aria-hidden="true" />
            ) : (
              <Copy className="h-3 w-3" aria-hidden="true" />
            )}
            {copied ? 'copied' : 'copy'}
          </button>
        </div>
      </div>

      <Link
        href="/json-formatter"
        className="flex items-center gap-1.5 border-t border-line px-3 py-2 font-mono text-[12px] text-ink-muted transition-colors hover:bg-accent-soft hover:text-accent"
      >
        open in the full JSON Formatter
        <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
      </Link>
    </div>
  )
}
