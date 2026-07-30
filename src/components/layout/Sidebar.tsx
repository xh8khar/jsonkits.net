'use client'

import { useEffect, useMemo, useRef, useState } from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { ChevronRight, History, Lock, Search, X } from 'lucide-react'
import { tools } from '@/lib/navigation'
import { categories, categoryDot } from '@/lib/categories'
import { useRecentTools } from '@/lib/hooks'
import { Kbd } from '@/components/ui/Kbd'
import BrandMark from './BrandMark'
import { cn } from '@/lib/cn'
import type { ToolCategory } from '@/types'

interface SidebarProps {
  mobileOpen: boolean
  onMobileClose: () => void
  onOpenPalette: () => void
}

export default function Sidebar({ mobileOpen, onMobileClose, onOpenPalette }: SidebarProps) {
  const pathname = usePathname()

  const activeCategory = useMemo(
    () => tools.find(t => t.slug === pathname || pathname?.startsWith(t.slug + '/'))?.category,
    [pathname],
  )

  const currentSlug = useMemo(
    () => tools.find(t => t.slug === pathname || pathname === `${t.slug}/`)?.slug,
    [pathname],
  )
  const recents = useRecentTools(currentSlug)

  // activeCategory derives purely from usePathname, which is identical during
  // prerender and hydration, so seeding it here keeps the active tool's group
  // expanded (and its link highlighted) in the static HTML too.
  const [expanded, setExpanded] = useState<Set<ToolCategory>>(() => {
    const initial = new Set<ToolCategory>(['formatter'])
    if (activeCategory) initial.add(activeCategory)
    return initial
  })

  // Client-side navigations after mount still need to expand the new category.
  useEffect(() => {
    if (activeCategory) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setExpanded(prev => (prev.has(activeCategory) ? prev : new Set(prev).add(activeCategory)))
    }
  }, [activeCategory])

  const activeLinkRef = useRef<HTMLAnchorElement | null>(null)
  useEffect(() => {
    activeLinkRef.current?.scrollIntoView({ block: 'nearest' })
  }, [pathname])

  const toggleCategory = (cat: ToolCategory) => {
    setExpanded(prev => {
      const next = new Set(prev)
      if (next.has(cat)) next.delete(cat)
      else next.add(cat)
      return next
    })
  }

  const isActive = (slug: string) => pathname === slug || pathname === `${slug}/`

  return (
    <>
      {mobileOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/50 backdrop-blur-[1px] lg:hidden"
          onClick={onMobileClose}
          aria-hidden="true"
        />
      )}

      <aside
        aria-label="Tool navigator"
        className={cn(
          'fixed inset-y-0 left-0 z-50 flex w-[17rem] shrink-0 flex-col border-r border-line bg-surface',
          'transition-transform duration-200 ease-out lg:sticky lg:top-0 lg:h-screen lg:translate-x-0',
          mobileOpen ? 'translate-x-0' : '-translate-x-full',
        )}
      >
        <div className="flex h-14 shrink-0 items-center justify-between border-b border-line px-3">
          <BrandMark />
          <button
            onClick={onMobileClose}
            className="rounded-md p-1.5 text-ink-subtle transition-colors hover:bg-surface-2 hover:text-ink lg:hidden cursor-pointer"
            aria-label="Close menu"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <div className="shrink-0 p-3">
          <button
            onClick={onOpenPalette}
            className="flex w-full items-center gap-2 rounded-lg border border-line bg-surface-2 px-2.5 py-2 text-left text-[13px] text-ink-subtle transition-all hover:border-accent-line hover:text-accent hover:glow-sm cursor-pointer"
          >
            <Search className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span className="flex-1">Search tools</span>
            <Kbd>⌘K</Kbd>
          </button>
        </div>

        <nav className="flex-1 overflow-y-auto overscroll-contain px-2 pb-4">
          {recents.length > 0 && (
            <div className="mb-3">
              <p className="eyebrow flex items-center gap-1.5 px-2 py-1.5">
                <History className="h-3 w-3" aria-hidden="true" />
                Recent
              </p>
              {recents.slice(0, 4).map(tool => (
                <Link
                  key={tool.slug}
                  href={tool.slug}
                  onClick={onMobileClose}
                  className={cn(
                    'flex items-center gap-2 rounded-md px-2 py-1.5 text-[13px] transition-colors',
                    isActive(tool.slug)
                      ? 'bg-accent-soft font-medium text-accent'
                      : 'text-ink-muted hover:bg-surface-2 hover:text-accent',
                  )}
                >
                  <span
                    className={cn('h-1.5 w-1.5 shrink-0 rounded-full', categoryDot[tool.category])}
                    aria-hidden="true"
                  />
                  <span className="truncate">{tool.name}</span>
                </Link>
              ))}
            </div>
          )}

          <p className="eyebrow px-2 py-1.5">Browse</p>
          <div className="space-y-0.5">
            {categories.map(group => {
              const groupTools = tools.filter(t => t.category === group.value)
              const isOpen = expanded.has(group.value)
              return (
                <div key={group.value}>
                  <button
                    onClick={() => toggleCategory(group.value)}
                    aria-expanded={isOpen}
                    className="flex w-full items-center gap-2 rounded-md px-2 py-1.5 text-[13px] font-medium text-ink transition-colors hover:bg-surface-2 hover:text-accent cursor-pointer"
                  >
                    <ChevronRight
                      className={cn(
                        'h-3.5 w-3.5 shrink-0 text-ink-subtle transition-transform duration-150',
                        isOpen && 'rotate-90',
                      )}
                      aria-hidden="true"
                    />
                    <group.Icon className={cn('h-3.5 w-3.5 shrink-0', group.color)} aria-hidden="true" />
                    <span className="flex-1 text-left">{group.label}</span>
                    <span className="font-mono text-[11px] tnum text-ink-subtle">{groupTools.length}</span>
                  </button>

                  {isOpen && (
                    <div className="animate-fade-in mb-1 ml-[1.05rem] space-y-px border-l border-line pl-2">
                      {groupTools.map(tool => {
                        const active = isActive(tool.slug)
                        return (
                          <Link
                            key={tool.id}
                            href={tool.slug}
                            onClick={onMobileClose}
                            ref={active ? activeLinkRef : undefined}
                            aria-current={active ? 'page' : undefined}
                            title={tool.name}
                            className={cn(
                              'relative block truncate rounded-md px-2 py-1.5 text-[13px] transition-colors',
                              active
                                ? 'bg-accent-soft font-medium text-accent'
                                : 'text-ink-muted hover:bg-surface-2 hover:text-accent',
                            )}
                          >
                            {active && (
                              <span
                                className="absolute -left-[9px] top-1/2 h-5 w-0.5 -translate-y-1/2 rounded-full bg-accent shadow-[0_0_10px_var(--color-accent)]"
                                aria-hidden="true"
                              />
                            )}
                            {tool.name}
                          </Link>
                        )
                      })}
                    </div>
                  )}
                </div>
              )
            })}
          </div>
        </nav>

        <div className="shrink-0 border-t border-line px-3 py-2.5">
          <p className="flex items-center gap-1.5 font-mono text-[11px] text-ink-subtle">
            <Lock className="h-3 w-3 shrink-0 text-ok" aria-hidden="true" />
            <span className="tnum text-ink-muted">{tools.length}</span> tools · runs in your browser
          </p>
        </div>
      </aside>
    </>
  )
}
