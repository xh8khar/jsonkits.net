'use client'

import dynamic from 'next/dynamic'
import { Check, Copy, Download, Eye, TriangleAlert } from 'lucide-react'
import { useCallback, useState } from 'react'
import Panel, {
  EDITOR_OPTIONS,
  EditorSkeleton,
  PanelAction,
  getCodeStats,
  useJsonValidity,
} from './Panel'
import { Kbd } from '@/components/ui/Kbd'
import { toMonacoLanguage } from '@/lib/editorLanguage'

const MonacoEditor = dynamic(() => import('./MonacoEditorClient'), {
  ssr: false,
  loading: () => <EditorSkeleton />,
})

interface OutputPanelProps {
  label: string
  value: string
  placeholder?: string
  language?: string
  error?: string
  height?: string
  editorTheme?: string
  onCopy?: () => void
  onDownload?: () => void
  onTogglePreview?: () => void
  previewOpen?: boolean
  /** Hint shown in the empty state, e.g. the shortcut that produces output. */
  runHint?: string
}

export default function OutputPanel({
  label,
  value,
  placeholder,
  language = 'json',
  error,
  height = '26rem',
  editorTheme = 'jsonkits-dark',
  onCopy,
  onDownload,
  onTogglePreview,
  previewOpen,
  runHint,
}: OutputPanelProps) {
  const [copied, setCopied] = useState(false)
  const stats = getCodeStats(value)
  const verdict = useJsonValidity(error ? '' : value, language)

  const handleCopy = useCallback(() => {
    onCopy?.()
    setCopied(true)
    setTimeout(() => setCopied(false), 1400)
  }, [onCopy])

  return (
    <Panel
      label={label}
      language={language}
      stats={error ? null : stats}
      verdict={verdict}
      tone={error ? 'error' : 'default'}
      height={height}
      actions={
        <>
          {onTogglePreview && (
            <PanelAction label="Toggle rendered preview" onClick={onTogglePreview} active={previewOpen}>
              <Eye className="h-3.5 w-3.5" aria-hidden="true" />
            </PanelAction>
          )}
          {onCopy && (
            <PanelAction label="Copy output" onClick={handleCopy} disabled={!value || Boolean(error)}>
              {copied ? (
                <Check className="h-3.5 w-3.5 text-ok" aria-hidden="true" />
              ) : (
                <Copy className="h-3.5 w-3.5" aria-hidden="true" />
              )}
            </PanelAction>
          )}
          {onDownload && (
            <PanelAction label="Download output" onClick={onDownload} disabled={!value || Boolean(error)}>
              <Download className="h-3.5 w-3.5" aria-hidden="true" />
            </PanelAction>
          )}
        </>
      }
    >
      {error ? (
        <div className="h-full overflow-auto bg-bad-soft/60 p-4">
          <p className="flex items-center gap-1.5 font-mono text-[11px] font-medium uppercase tracking-wide text-bad">
            <TriangleAlert className="h-3.5 w-3.5" aria-hidden="true" />
            Conversion failed
          </p>
          <p className="mt-2 font-mono text-[12.5px] leading-relaxed text-ink">{error}</p>
        </div>
      ) : value ? (
        <MonacoEditor
          height="100%"
          language={toMonacoLanguage(language)}
          value={value}
          theme={editorTheme}
          options={{ ...EDITOR_OPTIONS, readOnly: true, domReadOnly: true }}
          loading={<EditorSkeleton />}
        />
      ) : (
        <div className="flex h-full select-none items-center justify-center px-6">
          <p className="text-center text-[13px] leading-relaxed text-ink-subtle">
            {placeholder || 'Result will appear here…'}
            {runHint && (
              <>
                <br />
                <span className="mt-1 inline-flex items-center gap-1.5 font-mono text-[11px]">
                  press <Kbd>⌘</Kbd>
                  <Kbd>↵</Kbd> to {runHint}
                </span>
              </>
            )}
          </p>
        </div>
      )}
    </Panel>
  )
}
