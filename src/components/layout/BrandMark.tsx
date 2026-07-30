import Link from 'next/link'
import { cn } from '@/lib/cn'

/**
 * The wordmark: braces in the JSON amber, name set in the UI face. Kept in one
 * place so the rail, the top bar and the footer never drift apart.
 */
export default function BrandMark({
  href = '/',
  className,
  showWordmark = true,
}: {
  href?: string
  className?: string
  showWordmark?: boolean
}) {
  return (
    <Link
      href={href}
      className={cn('group inline-flex items-center gap-2', className)}
      aria-label="JSONKits home"
    >
      <span className="flex h-7 w-7 items-center justify-center rounded-md border border-accent-line bg-accent-soft font-mono text-[13px] font-bold leading-none text-accent transition-all group-hover:glow-sm">
        {'{}'}
      </span>
      {showWordmark && (
        <span className="text-[15px] font-semibold tracking-[-0.02em] text-ink">JSONKits</span>
      )}
    </Link>
  )
}
