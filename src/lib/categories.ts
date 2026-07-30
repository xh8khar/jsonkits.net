import { ArrowLeftRight, Braces, Columns2, Eye, ShieldCheck, Sparkles } from 'lucide-react'
import type { LucideIcon } from 'lucide-react'
import type { ToolCategory } from '@/types'

export interface CategoryMeta {
  value: ToolCategory
  label: string
  /** Used on cards and category tiles — says what the group is for, not what it is. */
  blurb: string
  Icon: LucideIcon
  /** Token-backed colour, so category identity survives a theme switch. */
  color: string
  soft: string
}

export const categories: CategoryMeta[] = [
  {
    value: 'formatter',
    label: 'Format',
    blurb: 'Beautify, minify, indent and clean up JSON',
    Icon: Braces,
    color: 'text-cat-formatter',
    soft: 'bg-cat-formatter/10',
  },
  {
    value: 'converter',
    label: 'Convert',
    blurb: 'Move JSON to and from 40+ formats and languages',
    Icon: ArrowLeftRight,
    color: 'text-cat-converter',
    soft: 'bg-cat-converter/10',
  },
  {
    value: 'validator',
    label: 'Validate',
    blurb: 'Check syntax, schemas and structure',
    Icon: ShieldCheck,
    color: 'text-cat-validator',
    soft: 'bg-cat-validator/10',
  },
  {
    value: 'viewer',
    label: 'View',
    blurb: 'Explore payloads as trees, tables and logs',
    Icon: Eye,
    color: 'text-cat-viewer',
    soft: 'bg-cat-viewer/10',
  },
  {
    value: 'generator',
    label: 'Generate',
    blurb: 'Build mock data, schemas and code from samples',
    Icon: Sparkles,
    color: 'text-cat-generator',
    soft: 'bg-cat-generator/10',
  },
  {
    value: 'compare',
    label: 'Compare',
    blurb: 'Diff, merge and patch two documents',
    Icon: Columns2,
    color: 'text-cat-compare',
    soft: 'bg-cat-compare/10',
  },
]

export const categoryByValue: Record<string, CategoryMeta> = Object.fromEntries(
  categories.map(c => [c.value, c]),
)

/** Small colour chip used in dense lists where an icon would be too loud. */
export const categoryDot: Record<string, string> = {
  formatter: 'bg-cat-formatter',
  validator: 'bg-cat-validator',
  viewer: 'bg-cat-viewer',
  converter: 'bg-cat-converter',
  generator: 'bg-cat-generator',
  compare: 'bg-cat-compare',
  utility: 'bg-ink-subtle',
}
