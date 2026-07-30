'use client'

import { useMemo, useState } from 'react'
import ToolCard from './ToolCard'
import { tools } from '@/lib/navigation'
import { categories } from '@/lib/categories'
import { cn } from '@/lib/cn'
import type { ToolCategory } from '@/types'

interface ToolGridProps {
  searchQuery?: string
  activeCategory?: ToolCategory | 'all'
  onCategoryChange?: (category: ToolCategory | 'all') => void
}

export default function ToolGrid({
  searchQuery = '',
  activeCategory: controlledCategory,
  onCategoryChange,
}: ToolGridProps) {
  const [internalCategory, setInternalCategory] = useState<ToolCategory | 'all'>('all')
  const activeCategory = controlledCategory ?? internalCategory
  const setActiveCategory = onCategoryChange ?? setInternalCategory

  const filters = useMemo(
    () => [
      { label: 'All', value: 'all' as const, count: tools.length },
      ...categories.map(c => ({
        label: c.label,
        value: c.value,
        count: tools.filter(t => t.category === c.value).length,
      })),
    ],
    [],
  )

  const filtered = useMemo(() => {
    const query = searchQuery.trim().toLowerCase()
    return tools.filter(t => {
      const matchCategory = activeCategory === 'all' || t.category === activeCategory
      const matchSearch =
        !query ||
        t.name.toLowerCase().includes(query) ||
        t.description.toLowerCase().includes(query) ||
        t.slug.toLowerCase().includes(query)
      return matchCategory && matchSearch
    })
  }, [searchQuery, activeCategory])

  return (
    <section>
      <div className="mb-5 flex flex-wrap items-center gap-1.5">
        {filters.map(filter => {
          const active = activeCategory === filter.value
          return (
            <button
              key={filter.value}
              onClick={() => setActiveCategory(filter.value)}
              aria-pressed={active}
              className={cn(
                'flex h-8 items-center gap-1.5 rounded-lg border px-3 text-[13px] font-medium transition-all cursor-pointer',
                active
                  ? 'border-accent bg-accent font-semibold text-accent-ink glow-sm'
                  : 'border-line bg-surface text-ink-muted hover:border-accent-line hover:text-accent',
              )}
            >
              {filter.label}
              <span className={cn('font-mono text-[11px] tnum', active ? 'opacity-70' : 'text-ink-subtle')}>
                {filter.count}
              </span>
            </button>
          )
        })}
      </div>

      {filtered.length === 0 ? (
        <div className="rounded-lg border border-dashed border-line py-16 text-center">
          <p className="text-[14px] text-ink">
            Nothing matches {searchQuery ? <span className="font-mono">“{searchQuery}”</span> : 'this filter'}
          </p>
          <p className="mt-1 text-[13px] text-ink-muted">
            Try a format name like <span className="font-mono">yaml</span>,{' '}
            <span className="font-mono">csv</span> or <span className="font-mono">swift</span>.
          </p>
        </div>
      ) : (
        <>
          <p className="eyebrow mb-3">
            Showing {filtered.length} of {tools.length}
          </p>
          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-4">
            {filtered.map(tool => (
              <ToolCard key={tool.id} tool={tool} compact />
            ))}
          </div>
        </>
      )}
    </section>
  )
}
