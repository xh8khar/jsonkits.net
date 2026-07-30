'use client'

import { useEffect, useState } from 'react'
import { cn } from '@/lib/cn'

export const EDITOR_OPTIONS = {
  minimap: { enabled: false },
  fontSize: 13,
  fontFamily: 'var(--font-plex-mono), ui-monospace, SFMono-Regular, Menlo, monospace',
  fontLigatures: false,
  lineNumbers: 'on' as const,
  lineNumbersMinChars: 3,
  lineDecorationsWidth: 8,
  scrollBeyondLastLine: false,
  wordWrap: 'on' as const,
  automaticLayout: true,
  padding: { top: 10, bottom: 10 },
  renderLineHighlight: 'all' as const,
  smoothScrolling: true,
  cursorBlinking: 'smooth' as const,
  scrollbar: { verticalScrollbarSize: 10, horizontalScrollbarSize: 10, useShadows: false },
  overviewRulerLanes: 0,
  guides: { indentation: true },
  tabSize: 2,
}

function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`
}

export interface CodeStats {
  lines: number
  bytes: string
  chars: number
}

/** Line count and encoded size for the panel header. */
export function getCodeStats(value: string): CodeStats | null {
  if (!value) return null
  return {
    lines: value.split('\n').length,
    bytes: formatBytes(new Blob([value]).size),
    chars: value.length,
  }
}

/**
 * Live syntax verdict for JSON panes, debounced so typing stays smooth.
 * Returns `null` for non-JSON languages or an empty pane.
 */
export function useJsonValidity(value: string, language: string): 'valid' | 'invalid' | null {
  const [verdict, setVerdict] = useState<'valid' | 'invalid' | null>(null)

  useEffect(() => {
    if (language !== 'json' || !value.trim()) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setVerdict(null)
      return
    }
    const timer = setTimeout(() => {
      try {
        JSON.parse(value)
        setVerdict('valid')
      } catch {
        setVerdict('invalid')
      }
    }, 300)
    return () => clearTimeout(timer)
  }, [value, language])

  return verdict
}

export function LanguageChip({ language }: { language: string }) {
  return (
    <span className="rounded border border-accent-line bg-accent-soft px-1.5 py-px font-mono text-[10px] font-semibold uppercase tracking-wide text-accent">
      {language}
    </span>
  )
}

export function StatusChip({ verdict }: { verdict: 'valid' | 'invalid' }) {
  const valid = verdict === 'valid'
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1 rounded border px-1.5 py-px font-mono text-[10px] font-medium',
        valid ? 'border-ok-line bg-ok-soft text-ok' : 'border-bad-line bg-bad-soft text-bad',
      )}
    >
      <span className={cn('h-1.5 w-1.5 rounded-full', valid ? 'bg-ok' : 'bg-bad')} aria-hidden="true" />
      {valid ? 'valid' : 'invalid'}
    </span>
  )
}

export function PanelAction({
  label,
  onClick,
  disabled,
  active,
  children,
}: {
  label: string
  onClick: () => void
  disabled?: boolean
  active?: boolean
  children: React.ReactNode
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      title={label}
      aria-label={label}
      className={cn(
        'flex h-6 w-6 items-center justify-center rounded transition-colors cursor-pointer',
        'disabled:pointer-events-none disabled:opacity-40',
        active ? 'bg-accent-soft text-accent' : 'text-ink-subtle hover:bg-surface-3 hover:text-ink',
      )}
    >
      {children}
    </button>
  )
}

interface PanelProps {
  label: string
  language: string
  stats?: CodeStats | null
  verdict?: 'valid' | 'invalid' | null
  actions?: React.ReactNode
  tone?: 'default' | 'error'
  height: string
  children: React.ReactNode
}

/**
 * Shared editor chrome: a title strip carrying the pane's identity and live
 * measurements, with the editor (or an empty/error state) filling the body.
 */
export default function Panel({
  label,
  language,
  stats,
  verdict,
  actions,
  tone = 'default',
  height,
  children,
}: PanelProps) {
  return (
    <section
      className={cn(
        'flex min-w-0 flex-col overflow-hidden rounded-lg border bg-surface shadow-panel',
        tone === 'error' ? 'border-bad-line' : 'border-line',
      )}
    >
      <header className="flex h-9 shrink-0 items-center gap-2 border-b border-line bg-surface-2 px-2.5">
        <h2 className="eyebrow truncate text-ink-muted">{label}</h2>
        <LanguageChip language={language} />
        {verdict && <StatusChip verdict={verdict} />}

        <div className="ml-auto flex shrink-0 items-center gap-2">
          {stats && (
            <span className="hidden font-mono text-[11px] tnum text-ink-subtle sm:inline">
              {stats.lines.toLocaleString()} {stats.lines === 1 ? 'line' : 'lines'} · {stats.bytes}
            </span>
          )}
          {actions && <div className="flex items-center gap-0.5">{actions}</div>}
        </div>
      </header>

      <div className="relative" style={{ height }}>
        {children}
      </div>
    </section>
  )
}

/** Placeholder shown while the editor chunk is still downloading. */
export function EditorSkeleton() {
  return (
    <div className="flex h-full items-center justify-center">
      <span className="font-mono text-[11px] text-ink-subtle">loading editor…</span>
    </div>
  )
}
