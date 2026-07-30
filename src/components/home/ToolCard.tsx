import Link from 'next/link'
import {
  ArrowLeft,
  ArrowRight,
  Braces,
  Code,
  Columns2,
  Eye,
  FileText,
  Minimize2,
  ShieldCheck,
  Table2,
} from 'lucide-react'
import type { LucideIcon } from 'lucide-react'
import { categoryByValue } from '@/lib/categories'
import { cn } from '@/lib/cn'
import type { Tool } from '@/types'

const iconMap: Record<string, LucideIcon> = {
  Braces,
  CheckCircle: ShieldCheck,
  Eye,
  Compress: Minimize2,
  ArrowRight,
  ArrowLeft,
  Table: Table2,
  FileText,
  Code,
  Columns: Columns2,
}

export default function ToolCard({ tool, compact }: { tool: Tool; compact?: boolean }) {
  const Icon = iconMap[tool.icon] ?? Braces
  const meta = categoryByValue[tool.category]

  return (
    <Link
      href={tool.slug}
      className={cn(
        'group flex gap-3 rounded-lg border border-line bg-surface transition-all duration-150',
        'hover:-translate-y-0.5 hover:border-accent-line hover:glow-sm',
        compact ? 'p-3' : 'p-4',
      )}
    >
      <span
        className={cn(
          'flex h-8 w-8 shrink-0 items-center justify-center rounded-md border border-current/20',
          meta?.soft ?? 'bg-surface-2',
          meta?.color ?? 'text-ink-muted',
        )}
        aria-hidden="true"
      >
        <Icon className="h-4 w-4" strokeWidth={2} />
      </span>
      <span className="min-w-0 flex-1">
        <span className="block truncate text-[13.5px] font-medium text-ink transition-colors group-hover:text-accent">
          {tool.name}
        </span>
        <span className="mt-0.5 line-clamp-2 block text-[12.5px] leading-snug text-ink-muted">
          {tool.description}
        </span>
      </span>
    </Link>
  )
}
