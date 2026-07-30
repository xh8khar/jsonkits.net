'use client'

import { useState, useCallback, useEffect, useRef } from 'react'
import { CircleCheck, FileText, Play, Trash2, TriangleAlert } from 'lucide-react'
import { Button } from '@/components/ui/Button'
import { Kbd } from '@/components/ui/Kbd'
import { useToast } from '@/components/ui/Toast'
import InputPanel from '@/components/tools/InputPanel'
import { ToolArticle, ToolBody, ToolHeader, ToolJsonLd, ToolToolbar } from '@/components/tools/ToolChrome'
import { validateJSON } from '@/lib/converters'
import { describeJson, positionToLineCol } from '@/lib/highlight'
import { useEditorTheme, useIsMac } from '@/lib/hooks'

const example = '{\n  "name": "JSONKits",\n  "version": 1,\n  "features": ["formatter", "validator"],\n  "active": true\n}'

interface Verdict {
  valid: boolean
  error?: string
  where?: string | null
  shape?: { keys: number; depth: number; nodes: number }
}

export default function ToolPageClient() {
  const [input, setInput] = useState('')
  const [result, setResult] = useState<Verdict | null>(null)
  const resultRef = useRef<HTMLDivElement>(null)
  const { addToast } = useToast()
  const editorTheme = useEditorTheme()
  const isMac = useIsMac()

  const handleValidate = useCallback(() => {
    if (!input.trim()) {
      addToast('Add some JSON to validate first', 'error')
      return
    }
    const res = validateJSON(input)
    if (res.valid) {
      setResult({ valid: true, shape: describeJson(JSON.parse(input)) })
      addToast('Valid JSON', 'success')
    } else {
      setResult({ valid: false, error: res.error, where: positionToLineCol(input, res.error || '') })
      addToast(res.error!, 'error')
    }
  }, [input, addToast])

  useEffect(() => {
    function onKeyDown(e: KeyboardEvent) {
      if ((e.metaKey || e.ctrlKey) && e.key === 'Enter') {
        e.preventDefault()
        handleValidate()
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [handleValidate])

  useEffect(() => {
    if (!result) return
    if (window.matchMedia('(min-width: 1024px)').matches) return
    resultRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }, [result])

  const loadExample = useCallback(() => {
    setInput(example)
    setResult(null)
    addToast('Example loaded', 'info')
  }, [addToast])

  const handleClear = useCallback(() => {
    setInput('')
    setResult(null)
  }, [])

  const title = 'JSON Validator'
  const description =
    'Check if your JSON is valid and get detailed error messages with line numbers. Fix syntax errors instantly — everything is parsed in your browser.'

  return (
    <div className="flex flex-col">
      <ToolJsonLd title={title} description={description} />
      <ToolHeader title={title} description={description} />

      <ToolToolbar>
        <Button onClick={handleValidate} icon={<Play />}>
          Validate
        </Button>
        <span className="mr-1 hidden items-center gap-1 sm:flex" aria-hidden="true">
          <Kbd>{isMac ? '⌘' : 'Ctrl'}</Kbd>
          <Kbd>↵</Kbd>
        </span>
        <Button variant="ghost" size="sm" onClick={loadExample} icon={<FileText />}>
          Example
        </Button>
        <Button variant="ghost" size="sm" onClick={handleClear} icon={<Trash2 />} disabled={!input}>
          Clear
        </Button>
      </ToolToolbar>

      <ToolBody>
        <div className="grid gap-3 lg:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)]">
          <InputPanel
            label="JSON Input"
            value={input}
            onChange={setInput}
            placeholder="Paste your JSON here to validate…"
            height="28rem"
            editorTheme={editorTheme}
          />

          <div ref={resultRef} className="scroll-mt-32">
            {result ? (
              <div
                className={`overflow-hidden rounded-lg border shadow-panel ${
                  result.valid ? 'border-ok-line bg-ok-soft/50' : 'border-bad-line bg-bad-soft/50'
                }`}
              >
                <div className="flex items-start gap-3 p-4">
                  {result.valid ? (
                    <CircleCheck className="mt-0.5 h-5 w-5 shrink-0 text-ok" aria-hidden="true" />
                  ) : (
                    <TriangleAlert className="mt-0.5 h-5 w-5 shrink-0 text-bad" aria-hidden="true" />
                  )}
                  <div className="min-w-0">
                    <p className={`text-[15px] font-medium ${result.valid ? 'text-ok' : 'text-bad'}`}>
                      {result.valid ? 'Valid JSON' : 'Invalid JSON'}
                    </p>
                    {result.valid ? (
                      <p className="mt-1 text-[13px] text-ink-muted">
                        Parsed successfully against the JSON specification.
                      </p>
                    ) : (
                      <>
                        <p className="mt-1 font-mono text-[12.5px] leading-relaxed text-ink">{result.error}</p>
                        {result.where && (
                          <p className="mt-1.5 font-mono text-[11px] text-bad">Look at {result.where}</p>
                        )}
                      </>
                    )}
                  </div>
                </div>

                {result.valid && result.shape && (
                  <dl className="grid grid-cols-3 divide-x divide-line border-t border-ok-line bg-surface">
                    {[
                      { label: 'keys', value: result.shape.keys },
                      { label: 'depth', value: result.shape.depth },
                      { label: 'nodes', value: result.shape.nodes },
                    ].map(stat => (
                      <div key={stat.label} className="px-4 py-3">
                        <dt className="eyebrow">{stat.label}</dt>
                        <dd className="mt-0.5 font-mono text-lg tnum text-ink">{stat.value.toLocaleString()}</dd>
                      </div>
                    ))}
                  </dl>
                )}
              </div>
            ) : (
              <div className="flex h-full min-h-[9rem] items-center justify-center rounded-lg border border-dashed border-line p-6">
                <p className="text-center text-[13px] leading-relaxed text-ink-subtle">
                  The verdict appears here.
                  <br />
                  <span className="mt-1 inline-flex items-center gap-1.5 font-mono text-[11px]">
                    press <Kbd>{isMac ? '⌘' : 'Ctrl'}</Kbd>
                    <Kbd>↵</Kbd> to validate
                  </span>
                </p>
              </div>
            )}
          </div>
        </div>
      </ToolBody>

      <ToolArticle>
        <article className="max-w-[78ch] pb-16 prose prose-slate dark:prose-invert">
          <h2>What Is JSON Validation?</h2>
          <p>JSON validation is the process of checking whether a given string conforms to the JSON syntax specification. A valid JSON string must follow strict rules about data types, structure, and formatting.</p>
          <p>JSON validation is essential for:</p>
          <ul>
            <li><strong>Debugging</strong>: Finding syntax errors in API payloads.</li>
            <li><strong>Quality Assurance</strong>: Ensuring configuration files are correct.</li>
            <li><strong>Development</strong>: Catching errors before they reach production.</li>
          </ul>
          <h2>How to Validate JSON Online</h2>
          <ol>
            <li>Paste your JSON into the input editor.</li>
            <li>Click &quot;Validate&quot; to check the syntax.</li>
            <li>If valid, you&apos;ll see a success message. If invalid, detailed error information appears.</li>
            <li>Fix any reported errors and validate again.</li>
          </ol>
          <h2>Frequently Asked Questions</h2>
          <h3>What errors can be detected?</h3>
          <p>The validator detects common errors like missing commas, unquoted keys, trailing commas, mismatched brackets, and invalid data types.</p>
          <h3>What is the difference between validation and formatting?</h3>
          <p>Validation checks syntax correctness, while formatting modifies whitespace for readability. Both are often used together in development workflows.</p>
          <h3>Is this tool safe?</h3>
          <p>Absolutely. Processing happens 100% in your browser. Your data is never sent to any server.</p>
          <h2>Real-World Examples</h2>
          <p>JSON validation is used when writing API clients, editing configuration files like tsconfig.json, debugging webhook payloads, ensuring CI/CD pipeline configs are valid, and teaching JSON syntax to new developers.</p>
          <h2>Related Tools</h2>
          <ul>
            <li><a href="/json-formatter">JSON Formatter</a> — Beautify and pretty-print JSON</li>
            <li><a href="/json-viewer">JSON Viewer</a> — Explore JSON in a tree structure</li>
            <li><a href="/json-diff-checker">JSON Diff Checker</a> — Compare two JSON objects</li>
          </ul>
        </article>
      </ToolArticle>
    </div>
  )
}
