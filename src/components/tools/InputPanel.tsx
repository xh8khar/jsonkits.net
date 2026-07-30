'use client'

import { useCallback, useRef, useState } from 'react'
import dynamic from 'next/dynamic'
import { Eraser, FileUp } from 'lucide-react'
import { useToast } from '@/components/ui/Toast'
import Panel, {
  EDITOR_OPTIONS,
  EditorSkeleton,
  PanelAction,
  getCodeStats,
  useJsonValidity,
} from './Panel'
import { toMonacoLanguage } from '@/lib/editorLanguage'
import { cn } from '@/lib/cn'

const MonacoEditor = dynamic(() => import('./MonacoEditorClient'), {
  ssr: false,
  loading: () => <EditorSkeleton />,
})

const MAX_FILE_BYTES = 20 * 1024 * 1024

interface InputPanelProps {
  label: string
  value: string
  onChange: (value: string) => void
  placeholder?: string
  language?: string
  /** CSS height for the editor body — panes share one value so they stay aligned. */
  height?: string
  editorTheme?: string
}

export default function InputPanel({
  label,
  value,
  onChange,
  placeholder,
  language = 'json',
  height = '26rem',
  editorTheme = 'jsonkits-dark',
}: InputPanelProps) {
  const fileInputRef = useRef<HTMLInputElement>(null)
  const dragDepth = useRef(0)
  const [dragging, setDragging] = useState(false)
  const { addToast } = useToast()

  const stats = getCodeStats(value)
  const verdict = useJsonValidity(value, language)

  const handleFile = useCallback(
    (file: File | undefined) => {
      if (!file) return
      if (file.size > MAX_FILE_BYTES) {
        addToast(`${file.name} is larger than 20 MB — try splitting it first`, 'error')
        return
      }
      const reader = new FileReader()
      reader.onload = ev => {
        onChange((ev.target?.result as string) ?? '')
        addToast(`Loaded ${file.name}`, 'success')
      }
      reader.onerror = () => addToast(`Could not read ${file.name}`, 'error')
      reader.readAsText(file)
    },
    [onChange, addToast],
  )

  const handleFileChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      handleFile(e.target.files?.[0])
      e.target.value = ''
    },
    [handleFile],
  )

  // Depth counter: dragging over child nodes fires leave events that would
  // otherwise make the highlight flicker.
  const handleDragEnter = useCallback((e: React.DragEvent) => {
    e.preventDefault()
    dragDepth.current += 1
    setDragging(true)
  }, [])

  const handleDragLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault()
    dragDepth.current = Math.max(0, dragDepth.current - 1)
    if (dragDepth.current === 0) setDragging(false)
  }, [])

  const handleDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault()
      dragDepth.current = 0
      setDragging(false)
      handleFile(e.dataTransfer.files?.[0])
    },
    [handleFile],
  )

  return (
    <Panel
      label={label}
      language={language}
      stats={stats}
      verdict={verdict}
      height={height}
      actions={
        <>
          <PanelAction label="Open a file" onClick={() => fileInputRef.current?.click()}>
            <FileUp className="h-3.5 w-3.5" aria-hidden="true" />
          </PanelAction>
          <PanelAction label="Clear input" onClick={() => onChange('')} disabled={!value}>
            <Eraser className="h-3.5 w-3.5" aria-hidden="true" />
          </PanelAction>
        </>
      }
    >
      <input
        ref={fileInputRef}
        type="file"
        accept=".json,.jsonl,.ndjson,.yaml,.yml,.csv,.tsv,.ts,.txt,.xml,.toml,.ini,.env,.properties,.graphql,.sql,.md,.har,.log"
        onChange={handleFileChange}
        className="hidden"
        tabIndex={-1}
      />

      <div
        onDragEnter={handleDragEnter}
        onDragOver={e => e.preventDefault()}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        className="h-full"
      >
        <MonacoEditor
          height="100%"
          language={toMonacoLanguage(language)}
          value={value}
          onChange={v => onChange(v || '')}
          theme={editorTheme}
          options={EDITOR_OPTIONS}
          loading={<EditorSkeleton />}
        />

        {!value && !dragging && (
          <div className="pointer-events-none absolute inset-0 flex select-none items-center justify-center px-6">
            <p className="text-center text-[13px] leading-relaxed text-ink-subtle">
              {placeholder || 'Paste your JSON here…'}
              <br />
              <span className="font-mono text-[11px]">or drop a file anywhere in this pane</span>
            </p>
          </div>
        )}

        {dragging && (
          <div className="pointer-events-none absolute inset-0 flex items-center justify-center bg-accent-soft/85">
            <p className="flex items-center gap-2 rounded-lg border border-dashed border-accent px-4 py-2.5 text-[13px] font-medium text-accent">
              <FileUp className="h-4 w-4" aria-hidden="true" />
              Drop to load this file
            </p>
          </div>
        )}

        <span
          className={cn(
            'pointer-events-none absolute inset-0 rounded-b-lg ring-inset transition-shadow',
            dragging ? 'ring-2 ring-accent' : 'ring-0',
          )}
          aria-hidden="true"
        />
      </div>
    </Panel>
  )
}
