'use client'

import { useCallback, useEffect, useRef, useState } from 'react'
import { Download, FileText, Globe, Play, Trash2 } from 'lucide-react'
import { Button } from '@/components/ui/Button'
import { Kbd } from '@/components/ui/Kbd'
import { useToast } from '@/components/ui/Toast'
import OutputPanel from './OutputPanel'
import { ToolArticle, ToolBody, ToolHeader, ToolJsonLd, ToolToolbar } from './ToolChrome'
import { explainFetchFailure, validateUrl } from '@/lib/fetchJson'
import { useEditorTheme, useIsMac } from '@/lib/hooks'
import { cn } from '@/lib/cn'

interface ResponseMeta {
  status: number
  statusText: string
  contentType: string
  elapsedMs: number
  bytes: number
}

interface UrlFetchToolProps {
  title: string
  description: string
  actionLabel: string
  outputLabel: string
  exampleUrl: string
  children?: React.ReactNode
}

/**
 * Shared by the three endpoint-inspection tools. A URL is one line, so it gets
 * a real input rather than a code editor, and the response carries the status
 * line, content type and timing a developer checks first.
 */
export default function UrlFetchTool({
  title,
  description,
  actionLabel,
  outputLabel,
  exampleUrl,
  children,
}: UrlFetchToolProps) {
  const [url, setUrl] = useState('')
  const [output, setOutput] = useState('')
  const [error, setError] = useState('')
  const [meta, setMeta] = useState<ResponseMeta | null>(null)
  const [loading, setLoading] = useState(false)
  const inputRef = useRef<HTMLInputElement>(null)
  const { addToast } = useToast()
  const editorTheme = useEditorTheme()
  const isMac = useIsMac()

  const handleFetch = useCallback(async () => {
    const target = url.trim()
    const check = validateUrl(target)
    if (!check.valid) {
      addToast(check.error!, 'error')
      inputRef.current?.focus()
      return
    }

    setLoading(true)
    setError('')
    const startedAt = performance.now()

    try {
      const res = await fetch(target)
      const body = await res.text()
      const elapsedMs = Math.round(performance.now() - startedAt)
      const contentType = res.headers.get('content-type') || 'unknown'

      setMeta({
        status: res.status,
        statusText: res.statusText,
        contentType: contentType.split(';')[0],
        elapsedMs,
        bytes: new Blob([body]).size,
      })

      if (!res.ok) {
        setOutput('')
        setError(`The endpoint returned HTTP ${res.status} ${res.statusText}.`)
        addToast(`HTTP ${res.status} ${res.statusText}`, 'error')
        return
      }

      try {
        setOutput(JSON.stringify(JSON.parse(body), null, 2))
        addToast(`${res.status} ${res.statusText} in ${elapsedMs} ms`, 'success')
      } catch {
        setOutput('')
        setError(`The response is not JSON — the server sent ${contentType}.`)
        addToast('Response was not JSON', 'error')
      }
    } catch (e) {
      const message = explainFetchFailure(target, (e as Error).message)
      setMeta(null)
      setOutput('')
      setError(message)
      addToast(message, 'error')
    } finally {
      setLoading(false)
    }
  }, [url, addToast])

  useEffect(() => {
    function onKeyDown(e: KeyboardEvent) {
      if ((e.metaKey || e.ctrlKey) && e.key === 'Enter') {
        e.preventDefault()
        handleFetch()
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [handleFetch])

  const loadExample = useCallback(() => {
    setUrl(exampleUrl)
    setOutput('')
    setError('')
    setMeta(null)
    addToast('Example loaded', 'info')
  }, [exampleUrl, addToast])

  const handleClear = useCallback(() => {
    setUrl('')
    setOutput('')
    setError('')
    setMeta(null)
  }, [])

  const handleCopy = useCallback(() => {
    if (!output) return
    navigator.clipboard
      .writeText(output)
      .then(() => addToast('Copied to clipboard', 'success'))
      .catch(() => addToast('Could not reach the clipboard — copy manually instead', 'error'))
  }, [output, addToast])

  const handleDownload = useCallback(() => {
    if (!output) return
    const blob = new Blob([output], { type: 'application/json' })
    const href = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = href
    a.download = 'response.json'
    a.click()
    URL.revokeObjectURL(href)
    addToast('Downloaded response.json', 'success')
  }, [output, addToast])

  return (
    <div className="flex flex-col">
      <ToolJsonLd title={title} description={description} />
      <ToolHeader title={title} description={description} />

      <ToolToolbar>
        <Button onClick={handleFetch} loading={loading} icon={<Play />}>
          {actionLabel}
        </Button>
        <span className="mr-1 hidden items-center gap-1 sm:flex" aria-hidden="true">
          <Kbd>{isMac ? '⌘' : 'Ctrl'}</Kbd>
          <Kbd>↵</Kbd>
        </span>
        <Button variant="ghost" size="sm" onClick={loadExample} icon={<FileText />}>
          Example
        </Button>
        <Button
          variant="ghost"
          size="sm"
          onClick={handleClear}
          icon={<Trash2 />}
          disabled={!url && !output && !error}
        >
          Clear
        </Button>
        <div className="ml-auto">
          <Button variant="ghost" size="sm" onClick={handleDownload} icon={<Download />} disabled={!output}>
            Download
          </Button>
        </div>
      </ToolToolbar>

      <ToolBody>
        <div className="mb-3 overflow-hidden rounded-lg border border-line bg-surface shadow-panel">
          <div className="flex h-9 items-center gap-2 border-b border-line bg-surface-2 px-2.5">
            <h2 className="eyebrow">Endpoint</h2>
            <span className="rounded border border-line bg-surface px-1.5 py-px font-mono text-[10px] font-medium text-ink-subtle">
              GET
            </span>
            {meta && (
              <span className="ml-auto flex items-center gap-2 font-mono text-[11px] tnum text-ink-subtle">
                <span
                  className={cn(
                    'rounded border px-1.5 py-px font-medium',
                    meta.status < 400
                      ? 'border-ok-line bg-ok-soft text-ok'
                      : 'border-bad-line bg-bad-soft text-bad',
                  )}
                >
                  {meta.status} {meta.statusText}
                </span>
                <span className="hidden sm:inline">{meta.contentType}</span>
                <span>{meta.elapsedMs} ms</span>
              </span>
            )}
          </div>
          <div className="flex items-center gap-2 px-3 py-2.5">
            <Globe className="h-4 w-4 shrink-0 text-ink-subtle" aria-hidden="true" />
            <input
              ref={inputRef}
              type="url"
              inputMode="url"
              value={url}
              onChange={e => setUrl(e.target.value)}
              onKeyDown={e => {
                if (e.key === 'Enter') handleFetch()
              }}
              placeholder="https://api.example.com/data.json"
              aria-label="Endpoint URL"
              spellCheck={false}
              className="w-full bg-transparent font-mono text-[13px] text-ink outline-none"
            />
          </div>
        </div>

        <OutputPanel
          label={outputLabel}
          value={output}
          error={error}
          language="json"
          height="30rem"
          editorTheme={editorTheme}
          placeholder="The formatted response body will appear here…"
          runHint={actionLabel.toLowerCase()}
          onCopy={handleCopy}
          onDownload={handleDownload}
        />

        <p className="mt-2 font-mono text-[11px] text-ink-subtle">
          Requests go straight from your browser to the endpoint — JSONKits never proxies or stores
          them. Endpoints without CORS headers will refuse the call.
        </p>
      </ToolBody>

      {children && <ToolArticle>{children}</ToolArticle>}
    </div>
  )
}
