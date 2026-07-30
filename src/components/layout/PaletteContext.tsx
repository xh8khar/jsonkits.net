'use client'

import { createContext, useContext } from 'react'

/** Lets any page open the ⌘K palette without threading props through the tree. */
export const PaletteContext = createContext<{ open: () => void }>({ open: () => {} })

export const usePalette = () => useContext(PaletteContext)
