'use client'

import { useCallback, useEffect, useMemo, useState } from 'react'
import { usePathname } from 'next/navigation'
import Sidebar from './Sidebar'
import Navbar from './Navbar'
import Footer from './Footer'
import CommandPalette from './CommandPalette'
import { PaletteContext } from './PaletteContext'

export default function AppShell({ children }: { children: React.ReactNode }) {
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [paletteOpen, setPaletteOpen] = useState(false)
  const pathname = usePathname()

  useEffect(() => {
    // Closes the mobile drawer on route change; not derivable during render since it
    // depends on the previous pathname rather than the current one.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setSidebarOpen(false)
  }, [pathname])

  // ⌘K / Ctrl-K from anywhere, including while the editor has focus.
  useEffect(() => {
    function onKeyDown(e: KeyboardEvent) {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault()
        setPaletteOpen(open => !open)
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [])

  const openPalette = useCallback(() => setPaletteOpen(true), [])
  const closePalette = useCallback(() => setPaletteOpen(false), [])
  const paletteApi = useMemo(() => ({ open: openPalette }), [openPalette])

  return (
    <PaletteContext.Provider value={paletteApi}>
      <div className="flex">
        <Sidebar
          mobileOpen={sidebarOpen}
          onMobileClose={() => setSidebarOpen(false)}
          onOpenPalette={openPalette}
        />
        <div className="flex min-h-screen min-w-0 flex-1 flex-col">
          <Navbar onMenuClick={() => setSidebarOpen(open => !open)} onOpenPalette={openPalette} />
          <main id="main" className="flex-1">
            {children}
          </main>
          <Footer />
        </div>
        {paletteOpen && <CommandPalette onClose={closePalette} />}
      </div>
    </PaletteContext.Provider>
  )
}
