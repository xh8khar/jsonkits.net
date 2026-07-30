'use client'

import { useState, useCallback, useEffect, useRef } from 'react'
import {
  ArrowUpDown,
  Clock,
  FileText,
  Maximize2,
  Minimize2,
  Play,
  Share2,
  Trash2,
  X,
} from 'lucide-react'
import { Button } from '@/components/ui/Button'
import { Kbd } from '@/components/ui/Kbd'
import { useToast } from '@/components/ui/Toast'
import InputPanel from './InputPanel'
import OutputPanel from './OutputPanel'
import { ToolArticle, ToolBody, ToolHeader, ToolJsonLd, ToolToolbar } from './ToolChrome'
import { decodeShareData, buildShareUrl } from '@/lib/share'
import { friendlyConvertError } from '@/lib/errorFormatter'
import { useEditorTheme, useIsMac } from '@/lib/hooks'
import { toFileExtension } from '@/lib/editorLanguage'

const MAX_HISTORY = 20

interface HistoryEntry {
  input: string
  output: string
  timestamp: number
}

function getHistoryKey(slug: string): string {
  return `jk_history_${slug}`
}

function loadHistory(slug: string): HistoryEntry[] {
  try {
    const raw = localStorage.getItem(getHistoryKey(slug))
    return raw ? JSON.parse(raw) : []
  } catch { return [] }
}

function saveHistory(slug: string, entry: HistoryEntry): void {
  const entries = loadHistory(slug)
  entries.unshift(entry)
  if (entries.length > MAX_HISTORY) entries.length = MAX_HISTORY
  try { localStorage.setItem(getHistoryKey(slug), JSON.stringify(entries)) } catch { /* ignore */ }
}


interface ToolLayoutProps {
  title: string
  description: string
  inputLabel?: string
  outputLabel?: string
  inputPlaceholder?: string
  outputPlaceholder?: string
  convertLabel?: string
  onConvert: (input: string) => string | Promise<string>
  exampleInput?: string
  inputLanguage?: string
  outputLanguage?: string
  bidirectional?: boolean
  onReverse?: (input: string) => string | Promise<string>
  extraActions?: React.ReactNode
  children?: React.ReactNode
  toolSlug?: string
}

export default function ToolLayout({
  title,
  description,
  inputLabel = 'Input',
  outputLabel = 'Output',
  inputPlaceholder = 'Paste your JSON here...',
  outputPlaceholder = 'Result will appear here...',
  convertLabel = 'Convert',
  onConvert: convertFn,
  exampleInput,
  inputLanguage = 'json',
  outputLanguage = 'json',
  bidirectional,
  onReverse,
  extraActions,
  children,
  toolSlug,
}: ToolLayoutProps) {
  const [input, setInput] = useState('')
  const [output, setOutput] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [isReversed, setIsReversed] = useState(false)
  const [historyOpen, setHistoryOpen] = useState(false)
  const [previewOpen, setPreviewOpen] = useState(false)
  const [expanded, setExpanded] = useState(false)
  const previewRef = useRef<HTMLDivElement>(null)
  const outputRef = useRef<HTMLDivElement>(null)
  const historyRef = useRef<HTMLDivElement>(null)
  const [history, setHistory] = useState<HistoryEntry[]>([])
  const slugRef = useRef('')
  const { addToast } = useToast()
  const isMac = useIsMac()
  const editorTheme = useEditorTheme()
  // Scales with the viewport so short laptops and phones aren't forced to
  // scroll past a fixed-height pane, but never grows past a comfortable read.
  const editorHeight = expanded ? 'clamp(24rem, 72vh, 40rem)' : 'clamp(14rem, 38vh, 26rem)'

  // History lives in localStorage, which only exists after hydration, so it has
  // to be pulled in from an effect rather than seeded during render.
  useEffect(() => {
    const slug = toolSlug || window.location.pathname.replace(/^\//, '')
    slugRef.current = slug
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setHistory(loadHistory(slug))
  }, [toolSlug])

  // Same for a shared payload: the fragment/query is only readable client-side.
  /* eslint-disable react-hooks/set-state-in-effect */
  useEffect(() => {
    const hash = window.location.hash
    if (hash.startsWith('#d=')) {
      const decoded = decodeShareData(hash.slice(3))
      if (decoded) {
        setInput(decoded.input)
        setOutput(decoded.output)
      } else {
        addToast('Share link data is corrupted or invalid', 'error')
      }
      return
    }
    const params = new URLSearchParams(window.location.search)
    const d = params.get('d')
    if (d) {
      const decoded = decodeShareData(d)
      if (decoded) {
        setInput(decoded.input)
        setOutput(decoded.output)
      } else {
        addToast('Share link data is corrupted or invalid', 'error')
      }
    }
    // Runs once on mount — re-reading the URL on every render would clobber edits.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])
  /* eslint-enable react-hooks/set-state-in-effect */

  const handleConvert = useCallback(async () => {
    if (!input.trim()) {
      addToast('Add some input first', 'error')
      return
    }
    setLoading(true)
    setError('')
    try {
      const fn = isReversed && onReverse ? onReverse : convertFn
      const result = await fn(input)
      setOutput(result)
      const entry: HistoryEntry = { input, output: result, timestamp: Date.now() }
      saveHistory(slugRef.current, entry)
      setHistory(loadHistory(slugRef.current))
      addToast('Converted successfully', 'success')
    } catch (e) {
      const msg = friendlyConvertError(title, (e as Error).message)
      setError(msg)
      setOutput('')
      addToast(msg, 'error')
    } finally {
      setLoading(false)
    }
  }, [input, isReversed, convertFn, onReverse, addToast, title])

  const handleCopy = useCallback(async () => {
    if (!output) return
    try {
      await navigator.clipboard.writeText(output)
      addToast('Copied to clipboard', 'success')
    } catch {
      addToast('Could not reach the clipboard — copy manually instead', 'error')
    }
  }, [output, addToast])

  const handleDownload = useCallback(() => {
    if (!output) return
    const ext = toFileExtension(outputLanguage)
    const blob = new Blob([output], { type: 'text/plain' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `output.${ext}`
    a.click()
    URL.revokeObjectURL(url)
    addToast(`Downloaded output.${ext}`, 'success')
  }, [output, outputLanguage, addToast])

  const handleSwap = useCallback(() => {
    if (!bidirectional || !onReverse) return
    setIsReversed(!isReversed)
    setOutput('')
    setError('')
    addToast('Swapped direction', 'info')
  }, [bidirectional, onReverse, isReversed, addToast])

  const loadExample = useCallback(() => {
    if (exampleInput) {
      setInput(exampleInput)
      setOutput('')
      setError('')
      addToast('Example loaded', 'info')
    }
  }, [exampleInput, addToast])

  const handleClear = useCallback(() => {
    setInput('')
    setOutput('')
    setError('')
  }, [])

  const handleShare = useCallback(() => {
    if (!input && !output) return
    const url = buildShareUrl(input, output)
    navigator.clipboard.writeText(url).then(() => {
      addToast('Share link copied to clipboard', 'success')
    }).catch(() => {
      addToast('Could not reach the clipboard — copy the URL manually', 'error')
    })
  }, [input, output, addToast])

  // ⌘↵ / Ctrl↵ runs the tool from anywhere on the page, editor included.
  useEffect(() => {
    function onKeyDown(e: KeyboardEvent) {
      if ((e.metaKey || e.ctrlKey) && e.key === 'Enter') {
        e.preventDefault()
        handleConvert()
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [handleConvert])

  useEffect(() => {
    if (!historyOpen) return
    function onPointerDown(e: MouseEvent) {
      if (historyRef.current && !historyRef.current.contains(e.target as Node)) setHistoryOpen(false)
    }
    function onKey(e: KeyboardEvent) {
      if (e.key === 'Escape') setHistoryOpen(false)
    }
    document.addEventListener('mousedown', onPointerDown)
    document.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('mousedown', onPointerDown)
      document.removeEventListener('keydown', onKey)
    }
  }, [historyOpen])

  // On wide screens the result is already beside the input, so only the stacked
  // mobile layout needs to be scrolled to the fresh output.
  useEffect(() => {
    if (!output && !error) return
    if (window.matchMedia('(min-width: 1024px)').matches) return
    outputRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }, [output, error])

  useEffect(() => {
    if (previewOpen) {
      previewRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })
    }
  }, [previewOpen])

  // Rendered preview for outputs a browser can display directly: HTML
  // documents/fragments (sandboxed iframe, scripts disabled), inline SVG, and
  // data-URL images such as generated QR codes.
  const effectiveOutputLanguage = isReversed && bidirectional ? inputLanguage : outputLanguage
  const previewKind: 'html' | 'image' | null = !output || error
    ? null
    : output.startsWith('data:image/')
      ? 'image'
      : effectiveOutputLanguage === 'html' || /^\s*<(svg|!doctype html|html)\b/i.test(output)
        ? 'html'
        : null

  const hasContent = Boolean(input.trim() || output.trim())

  return (
    <div className="flex flex-col">
      <ToolJsonLd title={title} description={description} />
      <ToolHeader title={title} description={description} />

      <ToolToolbar>
          <Button onClick={handleConvert} loading={loading} icon={<Play />}>
            {convertLabel}
          </Button>
          <span className="mr-1 hidden items-center gap-1 sm:flex" aria-hidden="true">
            <Kbd>{isMac ? '⌘' : 'Ctrl'}</Kbd>
            <Kbd>↵</Kbd>
          </span>

          {bidirectional && onReverse && (
            <Button variant="secondary" size="sm" onClick={handleSwap} icon={<ArrowUpDown />}>
              {isReversed ? 'Reversed' : 'Swap'}
            </Button>
          )}

          {exampleInput && (
            <Button variant="ghost" size="sm" onClick={loadExample} icon={<FileText />}>
              Example
            </Button>
          )}

          <Button variant="ghost" size="sm" onClick={handleClear} icon={<Trash2 />} disabled={!hasContent}>
            Clear
          </Button>

          {extraActions}

          <div className="ml-auto flex items-center gap-1.5">
            {history.length > 0 && (
              <div ref={historyRef} className="relative">
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setHistoryOpen(!historyOpen)}
                  aria-expanded={historyOpen}
                  icon={<Clock />}
                >
                  History
                  <span className="ml-1 font-mono text-[11px] tnum text-ink-subtle">{history.length}</span>
                </Button>
                {historyOpen && (
                  <div className="animate-pop-in absolute right-0 top-full z-50 mt-1.5 max-h-72 w-[min(24rem,calc(100vw-2rem))] overflow-y-auto rounded-lg border border-line bg-surface py-1 shadow-pop">
                    <p className="eyebrow px-3 py-1.5">Recent runs on this tool</p>
                    {history.map(entry => (
                      <button
                        key={entry.timestamp}
                        className="block w-full border-t border-line px-3 py-2 text-left transition-colors hover:bg-surface-2 cursor-pointer"
                        onClick={() => {
                          setInput(entry.input)
                          setOutput(entry.output)
                          setError('')
                          setHistoryOpen(false)
                        }}
                      >
                        <span className="block font-mono text-[11px] tnum text-ink-subtle">
                          {new Date(entry.timestamp).toLocaleString()}
                        </span>
                        <span className="mt-0.5 block truncate font-mono text-[12px] text-ink-muted">
                          {entry.input.slice(0, 90)}
                        </span>
                      </button>
                    ))}
                  </div>
                )}
              </div>
            )}

            {output && !error && (
              <Button variant="ghost" size="sm" onClick={handleShare} icon={<Share2 />}>
                Share
              </Button>
            )}

            <Button
              variant="ghost"
              size="sm"
              iconOnly
              onClick={() => setExpanded(!expanded)}
              aria-label={expanded ? 'Shrink editors' : 'Expand editors'}
              title={expanded ? 'Shrink editors' : 'Expand editors'}
              icon={expanded ? <Minimize2 /> : <Maximize2 />}
            />
          </div>
      </ToolToolbar>

      <ToolBody>
        <div className="grid gap-3 lg:grid-cols-2">
          <InputPanel
            label={isReversed && bidirectional ? outputLabel : inputLabel}
            value={input}
            onChange={setInput}
            placeholder={inputPlaceholder}
            language={isReversed && bidirectional ? outputLanguage : inputLanguage}
            height={editorHeight}
            editorTheme={editorTheme}
          />
          <div ref={outputRef} className="scroll-mt-32">
            <OutputPanel
              label={isReversed && bidirectional ? inputLabel : outputLabel}
              value={output}
              placeholder={outputPlaceholder}
              language={isReversed && bidirectional ? inputLanguage : outputLanguage}
              error={error}
              height={editorHeight}
              editorTheme={editorTheme}
              onCopy={handleCopy}
              onDownload={handleDownload}
              onTogglePreview={previewKind ? () => setPreviewOpen(!previewOpen) : undefined}
              previewOpen={previewOpen}
              runHint={convertLabel.toLowerCase()}
            />
          </div>
        </div>

        {previewOpen && previewKind && (
          <div
            ref={previewRef}
            className="animate-fade-in mt-3 scroll-mt-32 overflow-hidden rounded-lg border border-line bg-surface shadow-panel"
          >
            <div className="flex h-9 items-center gap-2 border-b border-line bg-surface-2 px-2.5">
              <h2 className="eyebrow">Rendered preview</h2>
              <span className="rounded border border-line bg-surface px-1.5 py-px font-mono text-[10px] text-ink-subtle">
                sandboxed
              </span>
              <button
                onClick={() => setPreviewOpen(false)}
                className="ml-auto flex h-6 w-6 items-center justify-center rounded text-ink-subtle transition-colors hover:bg-surface-3 hover:text-ink cursor-pointer"
                aria-label="Close preview"
              >
                <X className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            </div>
            {previewKind === 'image' ? (
              <div className="flex items-center justify-center bg-white p-6">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={output} alt="Generated output preview" className="max-h-96 max-w-full" />
              </div>
            ) : (
              <iframe
                sandbox=""
                srcDoc={output}
                title="Rendered output preview"
                className="h-[32rem] w-full bg-white"
              />
            )}
          </div>
        )}
      </ToolBody>

      {children && <ToolArticle>{children}</ToolArticle>}
    </div>
  )
}
