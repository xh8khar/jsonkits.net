import { cn } from '@/lib/cn'

/** A single keycap. Group several side by side for a chord. */
export function Kbd({ children, className }: { children: React.ReactNode; className?: string }) {
  return (
    <kbd
      className={cn(
        'inline-flex h-5 min-w-5 items-center justify-center rounded-[5px] border border-line',
        'bg-surface-2 px-1.5 font-mono text-[10px] font-medium text-ink-muted',
        className,
      )}
    >
      {children}
    </kbd>
  )
}
