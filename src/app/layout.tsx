import type { Metadata, Viewport } from 'next'
import { IBM_Plex_Sans, IBM_Plex_Mono } from 'next/font/google'
import './globals.css'
import AppShell from '@/components/layout/AppShell'
import { ToastProvider } from '@/components/ui/Toast'
import ErrorBoundary from '@/components/ErrorBoundary'
import { SentryInit } from '@/components/SentryInit'

const SITE_URL = 'https://www.jsonkits.net'

const plexSans = IBM_Plex_Sans({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-plex-sans',
  display: 'swap',
})

const plexMono = IBM_Plex_Mono({
  subsets: ['latin'],
  weight: ['400', '500', '600'],
  variable: '--font-plex-mono',
  display: 'swap',
})

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: '#f6fafc' },
    { media: '(prefers-color-scheme: dark)', color: '#070a0e' },
  ],
}

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: 'JSONKits — Free Online JSON Tools for Developers',
    template: '%s | JSONKits',
  },
  description: 'Free online JSON tools: formatter, validator, converter, viewer, and more. Browser-based JSON utilities. No server upload. 100% private.',
  keywords: ['json tools', 'json formatter', 'json validator', 'json converter', 'json to yaml', 'free json tools'],
  robots: {
    index: true,
    follow: true,
    googleBot: { index: true, follow: true, 'max-snippet': -1, 'max-image-preview': 'large', 'max-video-preview': -1 },
  },
  alternates: { canonical: SITE_URL },
  openGraph: {
    type: 'website',
    locale: 'en_US',
    url: SITE_URL,
    siteName: 'JSONKits',
    title: 'JSONKits — Free Online JSON Tools for Developers',
    description: 'Free online JSON tools: formatter, validator, converter, viewer.',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'JSONKits — Free Online JSON Tools',
    description: 'Free online JSON tools: formatter, validator, converter, viewer.',
  },
}

const organizationJsonLd = {
  '@context': 'https://schema.org',
  '@type': 'Organization',
  name: 'JSONKits',
  url: SITE_URL,
  logo: `${SITE_URL}/favicon.ico`,
  description: 'Free online JSON tools: formatter, validator, converter, viewer, and 300+ browser-based JSON utilities. All processing is 100% client-side.',
}

const websiteJsonLd = {
  '@context': 'https://schema.org',
  '@type': 'WebSite',
  name: 'JSONKits',
  url: SITE_URL,
  description: 'Free online JSON tools for developers — 300+ browser-based JSON utilities. All processing happens client-side with no server uploads.',
  publisher: { '@type': 'Organization', name: 'JSONKits', url: SITE_URL },
}

// Runs before first paint so the stored theme is applied without a flash of the
// wrong palette. Dark is the default: this is a tool people keep open next to
// their editor, and the design is built around the dark skin.
const themeBootstrap = `
try {
  var stored = localStorage.getItem('theme') || 'dark';
  var dark = stored === 'dark' || (stored === 'system' && window.matchMedia('(prefers-color-scheme: dark)').matches);
  document.documentElement.classList.toggle('dark', dark);
  document.documentElement.style.colorScheme = dark ? 'dark' : 'light';
} catch (e) {}
`

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${plexSans.variable} ${plexMono.variable}`} suppressHydrationWarning>
      <head>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(organizationJsonLd) }}
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(websiteJsonLd) }}
        />
        <script dangerouslySetInnerHTML={{ __html: themeBootstrap }} />
      </head>
      <body className="min-h-screen bg-canvas text-ink antialiased">
        <a
          href="#main"
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-100 focus:rounded-md focus:bg-accent focus:px-4 focus:py-2 focus:text-sm focus:font-medium focus:text-accent-ink"
        >
          Skip to content
        </a>
        <ToastProvider>
          <ErrorBoundary>
            <SentryInit />
            <AppShell>{children}</AppShell>
          </ErrorBoundary>
        </ToastProvider>
      </body>
    </html>
  )
}
