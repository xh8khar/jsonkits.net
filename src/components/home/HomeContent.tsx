'use client'

import { useRef, useState } from 'react'
import Link from 'next/link'
import { ArrowRight, ChevronDown, Search } from 'lucide-react'
import ToolGrid from './ToolGrid'
import ToolCard from './ToolCard'
import HeroPlayground from './HeroPlayground'
import { tools } from '@/lib/navigation'
import { learnPosts } from '@/lib/learn/posts'
import { categories } from '@/lib/categories'
import { usePalette } from '@/components/layout/PaletteContext'
import { cn } from '@/lib/cn'
import type { FAQItem, ToolCategory } from '@/types'

const featuredArticleSlugs = [
  'getting-started-with-json',
  'json-vs-yaml-guide',
  'common-json-mistakes',
]

const faqs: FAQItem[] = [
  {
    question: 'What is JSONKits?',
    answer:
      'JSONKits is a free collection of 384+ browser-based JSON tools for developers — formatters, validators, viewers, converters, generators, and comparison tools. Everything runs entirely in your browser using JavaScript and WebAssembly.',
  },
  {
    question: 'Is JSONKits free to use?',
    answer:
      'Yes, every tool on JSONKits is completely free with no subscriptions, usage limits, or credit card required.',
  },
  {
    question: 'Is my data uploaded to a server?',
    answer:
      'No. All processing happens 100% client-side in your browser. Your JSON, CSV, YAML, or other data is never sent to, stored on, or seen by any server — which makes JSONKits safe to use with sensitive or proprietary data.',
  },
  {
    question: 'Do I need to create an account?',
    answer:
      'No sign-up is required. Open any tool and start using it immediately.',
  },
  {
    question: 'What is JSON used for?',
    answer:
      'JSON (JavaScript Object Notation) is a lightweight, text-based data format used to exchange data between servers, APIs, mobile apps, and web applications. It is the standard format for REST APIs, configuration files, and NoSQL databases like MongoDB.',
  },
  {
    question: 'How is JSON different from YAML or XML?',
    answer:
      'JSON is more compact and easier to parse than XML, while YAML is more human-readable and supports comments, which JSON does not. All three are used for data serialization, but JSON is the most widely supported across programming languages and web APIs. See our JSON vs YAML and JSON vs XML guides for a full comparison.',
  },
  {
    question: 'Can I use JSONKits tools offline or without an internet connection?',
    answer:
      'Once a tool page has loaded, all conversion and formatting logic runs locally in your browser, so most tools continue to work without a live network connection.',
  },
  {
    question: 'How many tools does JSONKits offer?',
    answer:
      'JSONKits currently offers 384 tools across formatters, validators, viewers, converters, generators, and compare utilities, covering formats like YAML, XML, CSV, TypeScript, SQL, and many more.',
  },
]

const faqJsonLd = {
  '@context': 'https://schema.org',
  '@type': 'FAQPage',
  mainEntity: faqs.map(faq => ({
    '@type': 'Question',
    name: faq.question,
    acceptedAnswer: { '@type': 'Answer', text: faq.answer },
  })),
}

const popularIds = [
  'formatter',
  'validator',
  'minifier',
  'diff-checker',
  'json-to-yaml',
  'json-to-csv',
  'json-to-typescript',
  'xml-to-json',
]

// Every entry here maps to a real tool on the site.
const formats = [
  'YAML', 'CSV', 'XML', 'TOML', 'INI', 'TSV', 'XLSX', 'Markdown', 'Protobuf', 'Avro',
  'CBOR', 'MsgPack', 'BSON', 'NDJSON', 'GraphQL', 'OpenAPI', 'Postman', 'cURL',
  'TypeScript', 'Go', 'Rust', 'Swift', 'Kotlin', 'Python', 'Java', 'C#', 'Dart', 'Zod',
  'SQL', 'MongoDB', 'Firestore', 'Kubernetes', 'Terraform', 'GeoJSON', 'JWT', 'HAR',
]

const guarantees = [
  {
    title: 'Nothing is uploaded',
    body: 'Every conversion runs in your tab. Safe for production payloads and customer data.',
  },
  {
    title: 'No round-trip latency',
    body: 'Results appear as fast as your machine can parse them — no queue, no cold start.',
  },
  {
    title: 'No account, no limits',
    body: 'No sign-up, no quota, no paywalled formats. Open a tool and use it.',
  },
  {
    title: 'Built for real payloads',
    body: 'Drag in a file, share a link, replay from history, and keep the editor open all day.',
  },
]

export default function HomeContent() {
  const [searchQuery, setSearchQuery] = useState('')
  const [activeCategory, setActiveCategory] = useState<ToolCategory | 'all'>('all')
  const allToolsRef = useRef<HTMLDivElement>(null)
  const searchRef = useRef<HTMLInputElement>(null)
  const palette = usePalette()

  const popularTools = popularIds
    .map(id => tools.find(t => t.id === id))
    .filter((t): t is NonNullable<typeof t> => Boolean(t))

  const featuredArticles = featuredArticleSlugs
    .map(slug => learnPosts.find(p => p.slug === slug))
    .filter((p): p is NonNullable<typeof p> => Boolean(p))

  const categoryCounts = categories.map(group => ({
    ...group,
    count: tools.filter(t => t.category === group.value).length,
  }))

  const scrollToAllTools = () => {
    allToolsRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })
    setTimeout(() => searchRef.current?.focus(), 320)
  }

  const handleCategoryClick = (value: ToolCategory) => {
    setActiveCategory(value)
    allToolsRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }

  return (
    <div className="animate-fade-in">
      {/* Hero — a terminal, committed to dark in either theme. The product is
          the pitch, so the editor is live and on screen immediately. */}
      <section className="on-dark circuit relative overflow-hidden border-b border-line">
        <div className="shell relative grid items-center gap-10 py-14 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.08fr)] lg:py-20">
          <div>
            <p className="prompt font-mono text-[12.5px] tracking-tight text-ink-muted">
              jsonkits --list | wc -l
              <span className="ml-2 font-semibold text-accent">{tools.length}</span>
              <span className="animate-caret ml-1 inline-block h-3.5 w-[7px] translate-y-px bg-accent" />
            </p>

            <h1 className="mt-5 text-[2.4rem] font-bold leading-[1.04] tracking-[-0.035em] text-ink sm:text-[3.25rem]">
              JSON tools
              <br />
              for developers.
            </h1>

            <p className="mt-5 max-w-lg text-[15.5px] leading-relaxed text-ink-muted">
              Format, validate, convert, diff and generate JSON without shipping your payload to
              someone else&rsquo;s server.{' '}
              <span className="text-ink">Everything runs in this tab.</span>
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-2.5">
              <button
                onClick={palette.open}
                className="glow-sm flex h-11 items-center gap-2 rounded-lg bg-accent px-5 text-[14px] font-semibold text-accent-ink transition-all hover:bg-accent-hover hover:glow cursor-pointer"
              >
                <Search className="h-4 w-4" aria-hidden="true" />
                Find a tool
                <span className="ml-1 hidden h-5 items-center rounded-[5px] border border-current/25 bg-current/15 px-1.5 font-mono text-[10px] font-semibold sm:inline-flex">
                  ⌘K
                </span>
              </button>
              <button
                onClick={scrollToAllTools}
                className="flex h-11 items-center gap-2 rounded-lg border border-line bg-surface px-5 text-[14px] font-medium text-ink transition-colors hover:border-accent-line hover:text-accent cursor-pointer"
              >
                Browse all {tools.length}
                <ChevronDown className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            <dl className="mt-9 grid max-w-lg grid-cols-3 gap-px overflow-hidden rounded-lg border border-line bg-line">
              {[
                { value: tools.length, label: 'tools' },
                { value: '0', label: 'bytes uploaded' },
                { value: '$0', label: 'forever' },
              ].map(stat => (
                <div key={stat.label} className="bg-surface px-3 py-3">
                  <dt className="font-mono text-xl font-semibold tnum text-accent">{stat.value}</dt>
                  <dd className="eyebrow mt-0.5">{stat.label}</dd>
                </div>
              ))}
            </dl>
          </div>

          <div className="lg:pl-2">
            <HeroPlayground />
          </div>
        </div>
      </section>

      {/* The format wall — the breadth of the kit, stated as data. */}
      <section className="border-b border-line bg-surface">
        <div className="shell flex flex-col gap-3 py-5 sm:flex-row sm:items-baseline sm:gap-6">
          <p className="eyebrow shrink-0">Speaks</p>
          <ul className="flex flex-wrap gap-1.5">
            {formats.map(format => (
              <li
                key={format}
                className="rounded border border-line bg-surface-2 px-1.5 py-0.5 font-mono text-[11px] text-ink-muted transition-colors hover:border-accent-line hover:text-accent"
              >
                {format}
              </li>
            ))}
            <li className="rounded border border-accent-line bg-accent-soft px-1.5 py-0.5 font-mono text-[11px] text-accent">
              +40 more
            </li>
          </ul>
        </div>
      </section>

      <section className="border-b border-line">
        <div className="shell py-14">
          <h2 className="prompt text-xl font-semibold tracking-[-0.02em] text-ink">
            Pick a job
          </h2>
          <p className="mt-1.5 text-[13.5px] text-ink-muted">
            The number is how many tools cover it.
          </p>

          <div className="mt-7 grid gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
            {categoryCounts.map(cat => (
              <button
                key={cat.value}
                onClick={() => handleCategoryClick(cat.value)}
                className="group relative flex items-start gap-3.5 overflow-hidden rounded-lg border border-line bg-surface p-4 text-left transition-all duration-150 hover:-translate-y-0.5 hover:border-accent-line hover:shadow-raised cursor-pointer"
              >
                <span
                  className={cn(
                    'flex h-10 w-10 shrink-0 items-center justify-center rounded-md border border-current/20',
                    cat.soft,
                    cat.color,
                  )}
                  aria-hidden="true"
                >
                  <cat.Icon className="h-5 w-5" strokeWidth={2} />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="flex items-baseline gap-2">
                    <span className="text-[15px] font-semibold text-ink transition-colors group-hover:text-accent">
                      {cat.label}
                    </span>
                    <span className={cn('font-mono text-[12px] font-semibold tnum', cat.color)}>
                      {cat.count}
                    </span>
                  </span>
                  <span className="mt-1 block text-[12.5px] leading-snug text-ink-muted">{cat.blurb}</span>
                </span>
              </button>
            ))}
          </div>
        </div>
      </section>

      <section className="border-b border-line bg-surface">
        <div className="shell py-14">
          <div className="mb-7 flex flex-wrap items-baseline justify-between gap-2">
            <h2 className="prompt text-xl font-semibold tracking-[-0.02em] text-ink">Most used</h2>
            <button
              onClick={scrollToAllTools}
              className="flex items-center gap-1 font-mono text-[12.5px] font-medium text-accent transition-opacity hover:opacity-80 cursor-pointer"
            >
              all {tools.length}
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </div>
          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-4">
            {popularTools.map(tool => (
              <ToolCard key={tool.id} tool={tool} />
            ))}
          </div>
        </div>
      </section>

      <section ref={allToolsRef} className="scroll-mt-16 border-b border-line">
        <div className="shell py-14">
          <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
            <div>
              <h2 className="prompt text-xl font-semibold tracking-[-0.02em] text-ink">Every tool</h2>
              <p className="mt-1.5 text-[13.5px] text-ink-muted">Filter by job or search by format name.</p>
            </div>
            <div className="relative w-full max-w-sm">
              <Search
                className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-subtle"
                aria-hidden="true"
              />
              <input
                ref={searchRef}
                type="search"
                value={searchQuery}
                onChange={e => setSearchQuery(e.target.value)}
                placeholder="yaml, protobuf, swift…"
                aria-label="Filter tools"
                className="h-10 w-full rounded-lg border border-line bg-surface pl-9 pr-3 font-mono text-[13px] text-ink outline-none transition-colors focus:border-accent"
              />
            </div>
          </div>
          <ToolGrid
            searchQuery={searchQuery}
            activeCategory={activeCategory}
            onCategoryChange={setActiveCategory}
          />
        </div>
      </section>

      {/* Dark band again — bookends the page and breaks up the light stretch. */}
      <section className="on-dark circuit border-b border-line">
        <div className="shell grid gap-10 py-14 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.6fr)]">
          <div>
            <h2 className="prompt text-xl font-semibold tracking-[-0.02em] text-ink">
              Why it stays local
            </h2>
            <p className="mt-3 max-w-sm text-[13.5px] leading-relaxed text-ink-muted">
              JSONKits is a static site. There is no upload endpoint, no queue and no database — the
              conversion logic is JavaScript that ships with the page and runs on your machine.
            </p>
            <Link
              href="/about"
              className="mt-5 inline-flex items-center gap-1.5 font-mono text-[12.5px] font-medium text-accent transition-opacity hover:opacity-80"
            >
              how it works
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
          </div>
          <dl className="grid gap-2.5 sm:grid-cols-2">
            {guarantees.map(item => (
              <div
                key={item.title}
                className="rounded-lg border border-line bg-surface p-4 transition-colors hover:border-accent-line"
              >
                <dt className="flex items-center gap-2 text-[13.5px] font-semibold text-ink">
                  <span className="h-1.5 w-1.5 rounded-full bg-accent" aria-hidden="true" />
                  {item.title}
                </dt>
                <dd className="mt-1.5 pl-3.5 text-[12.5px] leading-snug text-ink-muted">{item.body}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      <section className="border-b border-line bg-surface">
        <div className="shell py-14">
          <div className="mb-7 flex flex-wrap items-baseline justify-between gap-2">
            <div>
              <h2 className="prompt text-xl font-semibold tracking-[-0.02em] text-ink">Learn JSON</h2>
              <p className="mt-1.5 text-[13.5px] text-ink-muted">
                Syntax, common errors, and how JSON compares to other formats.
              </p>
            </div>
            <Link
              href="/learn"
              className="flex items-center gap-1 font-mono text-[12.5px] font-medium text-accent transition-opacity hover:opacity-80"
            >
              learn center
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
          </div>
          <div className="grid gap-2.5 sm:grid-cols-3">
            {featuredArticles.map(post => (
              <Link
                key={post.slug}
                href={`/learn/${post.slug}`}
                className="group rounded-lg border border-line bg-canvas p-4 transition-all duration-150 hover:-translate-y-0.5 hover:border-accent-line hover:shadow-raised"
              >
                <span className="eyebrow">{post.readTime}</span>
                <h3 className="mt-2 text-[14.5px] font-semibold text-ink transition-colors group-hover:text-accent">
                  {post.title}
                </h3>
                <p className="mt-1.5 line-clamp-2 text-[12.5px] leading-snug text-ink-muted">
                  {post.description}
                </p>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section>
        <div className="shell py-14">
          <div className="max-w-3xl">
            <h2 className="prompt text-xl font-semibold tracking-[-0.02em] text-ink">
              Frequently asked
            </h2>
            <div className="mt-6 divide-y divide-line border-y border-line">
              {faqs.map(faq => (
                <details key={faq.question} className="group py-3.5">
                  <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-[14px] font-medium text-ink transition-colors hover:text-accent">
                    {faq.question}
                    <ChevronDown
                      className="h-4 w-4 shrink-0 text-ink-subtle transition-transform duration-200 group-open:rotate-180 group-open:text-accent"
                      aria-hidden="true"
                    />
                  </summary>
                  <p className="mt-2.5 max-w-[70ch] text-[13.5px] leading-relaxed text-ink-muted">
                    {faq.answer}
                  </p>
                </details>
              ))}
            </div>
          </div>
        </div>
      </section>

      <script
        type="application/ld+json"
        suppressHydrationWarning
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd) }}
      />
    </div>
  )
}
