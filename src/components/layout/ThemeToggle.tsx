'use client'

import { Monitor, Moon, Sun } from 'lucide-react'
import { useTheme, type ThemeMode } from '@/lib/hooks'
import { cn } from '@/lib/cn'

const options: { value: ThemeMode; label: string; Icon: typeof Sun }[] = [
  { value: 'light', label: 'Light', Icon: Sun },
  { value: 'system', label: 'Match system', Icon: Monitor },
  { value: 'dark', label: 'Dark', Icon: Moon },
]

export default function ThemeToggle() {
  const { mode, mounted, setTheme } = useTheme()

  return (
    <div
      role="radiogroup"
      aria-label="Colour theme"
      className="flex items-center gap-0.5 rounded-lg border border-line bg-surface-2 p-0.5"
    >
      {options.map(({ value, label, Icon }) => {
        // Before mount the stored preference is unknown; showing nothing as
        // selected avoids a wrong pill flashing on the first paint.
        const selected = mounted && mode === value
        return (
          <button
            key={value}
            role="radio"
            aria-checked={selected}
            aria-label={label}
            title={label}
            onClick={() => setTheme(value)}
            className={cn(
              'flex h-6 w-6 items-center justify-center rounded-md transition-colors cursor-pointer',
              selected
                ? 'bg-surface text-ink shadow-panel'
                : 'text-ink-subtle hover:text-ink',
            )}
          >
            <Icon className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        )
      })}
    </div>
  )
}
