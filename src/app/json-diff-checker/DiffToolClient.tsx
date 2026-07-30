'use client'

import { useState, useCallback, useEffect } from 'react'
import { FileText, Play, Trash2 } from 'lucide-react'
import { Button } from '@/components/ui/Button'
import { Kbd } from '@/components/ui/Kbd'
import { useToast } from '@/components/ui/Toast'
import InputPanel from '@/components/tools/InputPanel'
import OutputPanel from '@/components/tools/OutputPanel'
import { ToolArticle, ToolBody, ToolHeader, ToolJsonLd, ToolToolbar } from '@/components/tools/ToolChrome'
import { jsonDiff } from '@/lib/converters'
import { useEditorTheme, useIsMac } from '@/lib/hooks'

const exampleA = JSON.stringify({ name: 'JSONKits', version: 1, features: ['formatter', 'validator'], active: true }, null, 2)
const exampleB = JSON.stringify({ name: 'JSONKits', version: 2, features: ['formatter', 'validator', 'converter'], active: false }, null, 2)

const title = 'JSON Diff Checker'
const description =
  'Compare two JSON objects and see exactly what changed. Find added, removed, and modified fields with before/after values at every nesting level.'

export default function DiffToolClient() {
  const [inputA, setInputA] = useState('')
  const [inputB, setInputB] = useState('')
  const [output, setOutput] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const { addToast } = useToast()
  const editorTheme = useEditorTheme()
  const isMac = useIsMac()

  const handleCompare = useCallback(async () => {
    if (!inputA.trim() || !inputB.trim()) {
      addToast('Fill in both sides before comparing', 'error')
      return
    }
    setLoading(true)
    setError('')
    try {
      const result = await jsonDiff(inputA, inputB)
      setOutput(result)
      addToast('Comparison complete', 'success')
    } catch (e) {
      const msg = (e as Error).message
      setError(msg)
      setOutput('')
      addToast(msg, 'error')
    } finally {
      setLoading(false)
    }
  }, [inputA, inputB, addToast])

  useEffect(() => {
    function onKeyDown(e: KeyboardEvent) {
      if ((e.metaKey || e.ctrlKey) && e.key === 'Enter') {
        e.preventDefault()
        handleCompare()
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [handleCompare])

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
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = 'diff.json'
    a.click()
    URL.revokeObjectURL(url)
    addToast('Downloaded diff.json', 'success')
  }, [output, addToast])

  const loadExample = useCallback(() => {
    setInputA(exampleA)
    setInputB(exampleB)
    setOutput('')
    setError('')
    addToast('Example loaded', 'info')
  }, [addToast])

  const handleClear = useCallback(() => {
    setInputA('')
    setInputB('')
    setOutput('')
    setError('')
  }, [])

  return (
    <div className="flex flex-col">
      <ToolJsonLd title={title} description={description} />
      <ToolHeader title={title} description={description} />

      <ToolToolbar>
        <Button onClick={handleCompare} loading={loading} icon={<Play />}>
          Compare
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
          disabled={!inputA && !inputB && !output}
        >
          Clear
        </Button>
      </ToolToolbar>

      <ToolBody>
        <div className="grid gap-3 lg:grid-cols-2">
          <InputPanel
            label="Original"
            value={inputA}
            onChange={setInputA}
            placeholder="Paste the original JSON here…"
            language="json"
            height="22rem"
            editorTheme={editorTheme}
          />
          <InputPanel
            label="Modified"
            value={inputB}
            onChange={setInputB}
            placeholder="Paste the modified JSON here…"
            language="json"
            height="22rem"
            editorTheme={editorTheme}
          />
        </div>

        <div className="mt-3">
          <OutputPanel
            label="Differences"
            value={output}
            placeholder="Added, removed and changed fields will be listed here…"
            language="json"
            error={error}
            height="24rem"
            editorTheme={editorTheme}
            onCopy={handleCopy}
            onDownload={handleDownload}
            runHint="compare"
          />
        </div>
      </ToolBody>

      <ToolArticle>
        <article className="max-w-[78ch] pb-16 prose prose-slate dark:prose-invert">
          <h2>What Is JSON Diff?</h2>
          <p>JSON diff (or JSON comparison) is the process of comparing two JSON objects to identify what has changed between them. The tool highlights additions, removals, and modifications at every nested level.</p>
          <p>JSON diff checking is essential for:</p>
          <ul>
            <li><strong>API Debugging</strong>: Comparing expected vs actual API responses.</li>
            <li><strong>Code Review</strong>: Seeing what changed in configuration files.</li>
            <li><strong>Data Migration</strong>: Verifying data transformations.</li>
            <li><strong>Regression Testing</strong>: Ensuring changes don&apos;t break existing behavior.</li>
          </ul>
          <h2>How to Compare JSON Online</h2>
          <ol>
            <li><strong>Paste JSON A</strong>: Paste the first JSON version into the left editor.</li>
            <li><strong>Paste JSON B</strong>: Paste the second JSON version into the right editor.</li>
            <li><strong>Click Compare</strong>: Click the &quot;Compare&quot; button to see differences highlighted.</li>
            <li><strong>Review Changes</strong>: Added fields, removed fields, and modified values are clearly labeled.</li>
          </ol>
          <h2>Frequently Asked Questions</h2>
          <h3>What types of changes are detected?</h3>
          <p>The diff checker detects added fields, removed fields, modified values, and changed data types at any nesting level. The output provides a detailed path-based change report.</p>
          <h3>Can I diff large JSON files?</h3>
          <p>Yes. The comparison runs in your browser and handles large objects limited only by your device memory. Files up to several megabytes work well.</p>
          <h3>Is this tool safe?</h3>
          <p>Absolutely. This tool operates 100% client-side. Your JSON data never leaves your browser and is processed locally. We do not store, track, or upload your data to any server.</p>
          <h2>Real-World Examples</h2>
          <p>JSON diffing is essential when reviewing API contract changes between versions, debugging why a configuration update broke a deployment, tracking data migration accuracy, and verifying that a transformation pipeline produced the expected output.</p>
          <h2>Related Tools</h2>
          <ul>
            <li><a href="/json-formatter">JSON Formatter</a> — Pretty-print JSON for readability before comparing</li>
            <li><a href="/json-validator">JSON Validator</a> — Validate both JSON inputs before running a diff</li>
            <li><a href="/json-viewer">JSON Viewer</a> — View JSON in a readable tree structure</li>
          </ul>
        </article>
      </ToolArticle>
    </div>
  )
}
