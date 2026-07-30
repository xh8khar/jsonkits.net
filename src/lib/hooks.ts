'use client'

import { useCallback, useEffect, useState } from 'react'
import { tools } from '@/lib/navigation'
import type { Tool } from '@/types'

export type ThemeMode = 'light' | 'dark' | 'system'

const THEME_KEY = 'theme'
const RECENTS_KEY = 'jk_recent_tools'
const MAX_RECENTS = 6

function prefersDark(): boolean {
  return typeof window !== 'undefined' && window.matchMedia('(prefers-color-scheme: dark)').matches
}

function applyTheme(mode: ThemeMode): void {
  const dark = mode === 'dark' || (mode === 'system' && prefersDark())
  document.documentElement.classList.toggle('dark', dark)
  document.documentElement.style.colorScheme = dark ? 'dark' : 'light'
}

/**
 * Three-state theme: an explicit light/dark choice, or follow the OS. The
 * matching pre-paint script lives in `app/layout.tsx`; this hook only takes
 * over once React has mounted.
 */
export function useTheme() {
  const [mode, setMode] = useState<ThemeMode>('dark')
  const [resolved, setResolved] = useState<'light' | 'dark'>('dark')
  const [mounted, setMounted] = useState(false)

  // The stored preference lives in localStorage and the OS preference behind
  // matchMedia — neither is readable during render, so both are adopted here.
  /* eslint-disable react-hooks/set-state-in-effect */
  useEffect(() => {
    const stored = localStorage.getItem(THEME_KEY) as ThemeMode | null
    const initial: ThemeMode =
      stored === 'light' || stored === 'dark' || stored === 'system' ? stored : 'dark'
    setMode(initial)
    setResolved(initial === 'dark' || (initial === 'system' && prefersDark()) ? 'dark' : 'light')
    setMounted(true)
  }, [])
  /* eslint-enable react-hooks/set-state-in-effect */

  // While following the OS, react to it changing under us.
  useEffect(() => {
    if (mode !== 'system') return
    const mql = window.matchMedia('(prefers-color-scheme: dark)')
    const onChange = () => {
      applyTheme('system')
      setResolved(mql.matches ? 'dark' : 'light')
    }
    mql.addEventListener('change', onChange)
    return () => mql.removeEventListener('change', onChange)
  }, [mode])

  const setTheme = useCallback((next: ThemeMode) => {
    setMode(next)
    setResolved(next === 'dark' || (next === 'system' && prefersDark()) ? 'dark' : 'light')
    localStorage.setItem(THEME_KEY, next)
    applyTheme(next)
  }, [])

  return { mode, resolved, mounted, setTheme }
}

/** Monaco theme name matching the site's resolved light/dark palette. */
export function useEditorTheme(): string {
  const { resolved } = useTheme()
  return resolved === 'dark' ? 'jsonkits-dark' : 'jsonkits-light'
}

/** Tools the visitor opened most recently, newest first. */
export function useRecentTools(currentSlug?: string) {
  const [recents, setRecents] = useState<Tool[]>([])

  useEffect(() => {
    let slugs: string[] = []
    try {
      slugs = JSON.parse(localStorage.getItem(RECENTS_KEY) || '[]')
    } catch {
      slugs = []
    }

    if (currentSlug) {
      const tool = tools.find(t => t.slug === currentSlug)
      if (tool) {
        slugs = [currentSlug, ...slugs.filter(s => s !== currentSlug)].slice(0, MAX_RECENTS)
        try {
          localStorage.setItem(RECENTS_KEY, JSON.stringify(slugs))
        } catch {
          /* storage unavailable — recents are a convenience, not a requirement */
        }
      }
    }

    // eslint-disable-next-line react-hooks/set-state-in-effect
    setRecents(
      slugs
        .map(slug => tools.find(t => t.slug === slug))
        .filter((t): t is Tool => Boolean(t)),
    )
  }, [currentSlug])

  return recents
}

/** True once mounted on the client — for anything that must not render on the server. */
export function useMounted(): boolean {
  const [mounted, setMounted] = useState(false)
  // eslint-disable-next-line react-hooks/set-state-in-effect
  useEffect(() => setMounted(true), [])
  return mounted
}

/** `true` when the visitor is on a Mac, so shortcut hints can show ⌘ vs Ctrl. */
export function useIsMac(): boolean {
  const [isMac, setIsMac] = useState(false)
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setIsMac(/Mac|iPhone|iPad/.test(navigator.platform || navigator.userAgent))
  }, [])
  return isMac
}
