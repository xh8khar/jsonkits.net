'use client'

import { useMemo } from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { ChevronRight } from 'lucide-react'
import { tools } from '@/lib/navigation'
import { categoryByValue } from '@/lib/categories'
import { cn } from '@/lib/cn'

const SITE_URL = 'https://www.jsonkits.net'

/**
 * Page furniture shared by every tool — the 379 pages driven by `ToolLayout`
 * and the handful with bespoke interactions alike, so they never drift apart.
 */

export function ToolHeader({ title, description }: { title: string; description: string }) {
  const pathname = usePathname()
  const category = useMemo(() => {
    const tool = tools.find(t => t.slug === pathname || pathname === `${t.slug}/`)
    return tool ? categoryByValue[tool.category] : undefined
  }, [pathname])

  return (
    <header className="border-b border-line bg-surface">
      <div className="shell py-6">
        <nav aria-label="Breadcrumb" className="mb-2.5 flex items-center gap-1 text-[12px] text-ink-subtle">
          <Link href="/" className="transition-colors hover:text-accent">Home</Link>
          {category && (
            <>
              <ChevronRight className="h-3 w-3" aria-hidden="true" />
              <span className={category.color}>{category.label}</span>
            </>
          )}
          <ChevronRight className="h-3 w-3" aria-hidden="true" />
          <span className="truncate text-ink-muted">{title}</span>
        </nav>
        <h1 className="text-[1.75rem] font-semibold leading-tight tracking-[-0.02em] text-ink sm:text-[2rem]">
          {title}
        </h1>
        <p className="mt-2 max-w-[72ch] text-[14.5px] leading-relaxed text-ink-muted">{description}</p>
      </div>
    </header>
  )
}

export function ToolToolbar({ children }: { children: React.ReactNode }) {
  return (
    <div className="sticky top-14 z-20 border-b border-line bg-canvas/90 backdrop-blur-md">
      <div className="shell flex flex-wrap items-center gap-1.5 py-2.5">{children}</div>
    </div>
  )
}

export function ToolBody({ children, className }: { children: React.ReactNode; className?: string }) {
  return <div className={cn('shell py-4', className)}>{children}</div>
}

/** Structured data every tool page publishes about itself. */
export function ToolJsonLd({ title, description }: { title: string; description: string }) {
  const pathname = usePathname()
  const pageUrl = `${SITE_URL}${pathname || '/'}`

  const softwareAppJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'SoftwareApplication',
    name: title,
    description,
    url: pageUrl,
    applicationCategory: 'DeveloperApplication',
    operatingSystem: 'Any (Web-based)',
    browserRequirements: 'Requires JavaScript. Works in any modern browser.',
    isAccessibleForFree: true,
    offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
  }

  const breadcrumbJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Home', item: SITE_URL },
      { '@type': 'ListItem', position: 2, name: title, item: pageUrl },
    ],
  }

  return (
    <>
      <script
        type="application/ld+json"
        suppressHydrationWarning
        dangerouslySetInnerHTML={{ __html: JSON.stringify(softwareAppJsonLd) }}
      />
      <script
        type="application/ld+json"
        suppressHydrationWarning
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }}
      />
    </>
  )
}

/** Wraps the long-form SEO copy that follows each tool. */
export function ToolArticle({ children }: { children: React.ReactNode }) {
  return <div className="shell">{children}</div>
}
