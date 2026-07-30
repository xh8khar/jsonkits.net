import Link from 'next/link'
import { Lock } from 'lucide-react'
import { tools } from '@/lib/navigation'
import BrandMark from './BrandMark'

const columns: { heading: string; links: { href: string; label: string; external?: boolean }[] }[] = [
  {
    heading: 'Start here',
    links: [
      { href: '/json-formatter', label: 'JSON Formatter' },
      { href: '/json-validator', label: 'JSON Validator' },
      { href: '/json-viewer', label: 'JSON Viewer' },
      { href: '/json-minifier', label: 'JSON Minifier' },
      { href: '/json-diff-checker', label: 'JSON Diff Checker' },
    ],
  },
  {
    heading: 'Popular converters',
    links: [
      { href: '/json-to-yaml', label: 'JSON → YAML' },
      { href: '/json-to-csv', label: 'JSON → CSV' },
      { href: '/json-to-typescript', label: 'JSON → TypeScript' },
      { href: '/json-to-go', label: 'JSON → Go' },
      { href: '/xml-to-json', label: 'XML → JSON' },
    ],
  },
  {
    heading: 'Resources',
    links: [
      { href: '/learn', label: 'Learn Center' },
      { href: '/blog', label: 'Blog' },
      { href: '/about', label: 'About' },
      { href: '/contact', label: 'Contact' },
    ],
  },
  {
    heading: 'Legal & machine-readable',
    links: [
      { href: '/privacy', label: 'Privacy Policy' },
      { href: '/terms', label: 'Terms of Service' },
      { href: '/sitemap.xml', label: 'sitemap.xml', external: true },
      { href: '/robots.txt', label: 'robots.txt', external: true },
      { href: '/llms.txt', label: 'llms.txt', external: true },
    ],
  },
]

export default function Footer() {
  return (
    <footer className="border-t border-line bg-surface">
      <div className="shell py-12">
        <div className="grid gap-10 md:grid-cols-[minmax(0,1.2fr)_repeat(4,minmax(0,1fr))]">
          <div>
            <BrandMark />
            <p className="mt-3 max-w-xs text-[13px] leading-relaxed text-ink-muted">
              {tools.length} JSON tools that run entirely in your browser. Paste a payload, get an
              answer — nothing is uploaded.
            </p>
            <p className="mt-4 inline-flex items-center gap-1.5 rounded-md border border-ok-line bg-ok-soft px-2 py-1 font-mono text-[11px] text-ok">
              <Lock className="h-3 w-3" aria-hidden="true" />
              client-side only
            </p>
          </div>

          {columns.map(column => (
            <div key={column.heading}>
              <h2 className="eyebrow mb-3">{column.heading}</h2>
              <ul className="space-y-2 text-[13px]">
                {column.links.map(link =>
                  link.external ? (
                    <li key={link.href}>
                      <a
                        href={link.href}
                        target="_blank"
                        rel="noopener"
                        className="font-mono text-ink-muted transition-colors hover:text-accent"
                      >
                        {link.label}
                      </a>
                    </li>
                  ) : (
                    <li key={link.href}>
                      <Link href={link.href} className="text-ink-muted transition-colors hover:text-accent">
                        {link.label}
                      </Link>
                    </li>
                  ),
                )}
              </ul>
            </div>
          ))}
        </div>

        <div className="mt-10 flex flex-col gap-2 border-t border-line pt-5 text-[12px] text-ink-subtle sm:flex-row sm:items-center sm:justify-between">
          <p>© {new Date().getFullYear()} JSONKits. Free forever, no account required.</p>
          <p className="font-mono">MIT License</p>
        </div>
      </div>
    </footer>
  )
}
