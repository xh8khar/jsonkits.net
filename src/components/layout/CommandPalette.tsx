'use client'

import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { useRouter } from 'next/navigation'
import { CornerDownLeft, History, Search, Sparkles } from 'lucide-react'
import { tools } from '@/lib/navigation'
import { categoryByValue, categoryDot } from '@/lib/categories'
import { useRecentTools } from '@/lib/hooks'
import { Kbd } from '@/components/ui/Kbd'
import { cn } from '@/lib/cn'
import type { Tool } from '@/types'

const MAX_RESULTS = 60

const POPULAR = [
  'formatter',
  'validator',
  'json-to-yaml',
  'json-to-csv',
  'json-to-typescript',
  'diff-checker',
]

/**
 * Ranks a tool against the query. Higher is better; `0` means no match.
 * Ordering intent: exact name, then name prefix, then a word inside the name,
 * then anywhere in the name, then the slug, then the description.
 */
function score(tool: Tool, terms: string[]): number {
  const name = tool.name.toLowerCase()
  const slug = tool.slug.toLowerCase()
  const desc = tool.description.toLowerCase()
  let total = 0

  for (const term of terms) {
    let best = 0
    if (name === term) best = 1000
    else if (name.startsWith(term)) best = 800 - name.length
    else if (new RegExp(`\\b${term.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}`).test(name)) best = 600
    else if (name.includes(term)) best = 420 - name.indexOf(term)
    else if (slug.includes(term)) best = 300
    else if (desc.includes(term)) best = 140
    if (best === 0) return 0
    total += best
  }

  return total
}

/** Mounted only while open, so every invocation starts from a clean slate. */
export default function CommandPalette({ onClose }: { onClose: () => void }) {
  const router = useRouter()
  const [query, setQuery] = useState('')
  const [active, setActive] = useState(0)
  const inputRef = useRef<HTMLInputElement>(null)
  const listRef = useRef<HTMLDivElement>(null)
  const recents = useRecentTools()

  const normalized = query.trim().toLowerCase()
  const terms = useMemo(() => normalized.split(/\s+/).filter(Boolean), [normalized])

  const results = useMemo(() => {
    if (terms.length === 0) {
      const popular = POPULAR.map(id => tools.find(t => t.id === id)).filter((t): t is Tool => Boolean(t))
      const recentSlugs = new Set(recents.map(r => r.slug))
      return [
        { heading: 'Recent', Icon: History, items: recents },
        { heading: 'Popular', Icon: Sparkles, items: popular.filter(p => !recentSlugs.has(p.slug)) },
      ].filter(group => group.items.length > 0)
    }

    const ranked = tools
      .map(tool => ({ tool, s: score(tool, terms) }))
      .filter(r => r.s > 0)
      .sort((a, b) => b.s - a.s || a.tool.name.length - b.tool.name.length)
      .slice(0, MAX_RESULTS)
      .map(r => r.tool)

    return ranked.length ? [{ heading: `${ranked.length} match${ranked.length === 1 ? '' : 'es'}`, Icon: Search, items: ranked }] : []
  }, [terms, recents])

  const flat = useMemo(() => results.flatMap(g => g.items), [results])

  useEffect(() => {
    const raf = requestAnimationFrame(() => inputRef.current?.focus())
    const prevOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      cancelAnimationFrame(raf)
      document.body.style.overflow = prevOverflow
    }
  }, [])

  // Keep the highlighted row in view while arrowing through long result sets.
  useEffect(() => {
    listRef.current?.querySelector('[data-active="true"]')?.scrollIntoView({ block: 'nearest' })
  }, [active])

  const go = useCallback(
    (tool: Tool | undefined) => {
      if (!tool) return
      onClose()
      router.push(tool.slug)
    },
    [onClose, router],
  )

  const onKeyDown = useCallback(
    (e: React.KeyboardEvent) => {
      if (e.key === 'ArrowDown') {
        e.preventDefault()
        setActive(i => (flat.length ? (i + 1) % flat.length : 0))
      } else if (e.key === 'ArrowUp') {
        e.preventDefault()
        setActive(i => (flat.length ? (i - 1 + flat.length) % flat.length : 0))
      } else if (e.key === 'Enter') {
        e.preventDefault()
        go(flat[active])
      } else if (e.key === 'Escape') {
        e.preventDefault()
        onClose()
      } else if (e.key === 'Home') {
        e.preventDefault()
        setActive(0)
      } else if (e.key === 'End') {
        e.preventDefault()
        setActive(Math.max(0, flat.length - 1))
      }
    },
    [active, flat, go, onClose],
  )

  let index = -1

  return (
    <div
      className="fixed inset-0 z-100 flex items-start justify-center px-4 pt-[10vh] pb-6"
      role="dialog"
      aria-modal="true"
      aria-label="Search tools"
    >
      <div className="absolute inset-0 bg-black/45 backdrop-blur-[2px]" onClick={onClose} aria-hidden="true" />

      <div
        className="animate-pop-in relative flex w-full max-w-2xl flex-col overflow-hidden rounded-xl border border-line bg-surface shadow-pop"
        onKeyDown={onKeyDown}
      >
        <div className="flex items-center gap-3 border-b border-line px-4">
          <Search className="h-4 w-4 shrink-0 text-ink-subtle" aria-hidden="true" />
          <input
            ref={inputRef}
            value={query}
            onChange={e => {
              setQuery(e.target.value)
              setActive(0)
            }}
            placeholder={`Search ${tools.length} tools…`}
            aria-label="Search tools"
            className="h-12 flex-1 bg-transparent text-[15px] text-ink outline-none"
          />
          <Kbd>esc</Kbd>
        </div>

        <div ref={listRef} className="max-h-[min(26rem,55vh)] overflow-y-auto overscroll-contain py-1.5">
          {flat.length === 0 ? (
            <div className="px-4 py-10 text-center">
              <p className="text-sm text-ink">No tool matches &ldquo;{query}&rdquo;</p>
              <p className="mt-1 text-[13px] text-ink-muted">
                Try a format name — <span className="font-mono">yaml</span>,{' '}
                <span className="font-mono">csv</span>, <span className="font-mono">protobuf</span>.
              </p>
            </div>
          ) : (
            results.map(group => (
              <div key={group.heading} className="mb-1 last:mb-0">
                <div className="eyebrow flex items-center gap-1.5 px-4 py-1.5">
                  <group.Icon className="h-3 w-3" aria-hidden="true" />
                  {group.heading}
                </div>
                {group.items.map(tool => {
                  index += 1
                  const i = index
                  const isActive = i === active
                  const meta = categoryByValue[tool.category]
                  return (
                    <button
                      key={tool.slug}
                      data-active={isActive}
                      onMouseMove={() => setActive(i)}
                      onClick={() => go(tool)}
                      className={cn(
                        'flex w-full items-center gap-3 px-4 py-2 text-left transition-colors cursor-pointer',
                        isActive ? 'bg-accent-soft' : 'hover:bg-surface-2',
                      )}
                    >
                      <span
                        className={cn('h-1.5 w-1.5 shrink-0 rounded-full', categoryDot[tool.category])}
                        aria-hidden="true"
                      />
                      <span className="min-w-0 flex-1">
                        <span className="block truncate text-[13.5px] font-medium text-ink">{tool.name}</span>
                        <span className="block truncate text-xs text-ink-muted">{tool.description}</span>
                      </span>
                      <span className="eyebrow shrink-0">{meta?.label ?? tool.category}</span>
                      {isActive && (
                        <CornerDownLeft className="h-3.5 w-3.5 shrink-0 text-accent" aria-hidden="true" />
                      )}
                    </button>
                  )
                })}
              </div>
            ))
          )}
        </div>

        <div className="flex items-center gap-4 border-t border-line bg-surface-2 px-4 py-2 text-[11px] text-ink-subtle">
          <span className="flex items-center gap-1.5">
            <Kbd>↑</Kbd>
            <Kbd>↓</Kbd>
            navigate
          </span>
          <span className="flex items-center gap-1.5">
            <Kbd>↵</Kbd>
            open
          </span>
          <span className="ml-auto font-mono tnum">{tools.length} tools</span>
        </div>
      </div>
    </div>
  )
}
