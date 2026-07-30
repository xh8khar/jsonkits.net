'use client'

// Bundles Monaco locally instead of fetching it from the jsDelivr CDN at
// runtime, so the editor works offline and behind strict CSPs. This module
// must only load in the browser (import it via next/dynamic with ssr: false).
import * as monaco from 'monaco-editor'
import Editor, { loader } from '@monaco-editor/react'

self.MonacoEnvironment = {
  getWorker(_workerId: string, label: string) {
    switch (label) {
      case 'json':
        return new Worker(new URL('monaco-editor/esm/vs/language/json/json.worker.js', import.meta.url))
      case 'css':
      case 'scss':
      case 'less':
        return new Worker(new URL('monaco-editor/esm/vs/language/css/css.worker.js', import.meta.url))
      case 'html':
      case 'handlebars':
      case 'razor':
        return new Worker(new URL('monaco-editor/esm/vs/language/html/html.worker.js', import.meta.url))
      case 'typescript':
      case 'javascript':
        return new Worker(new URL('monaco-editor/esm/vs/language/typescript/ts.worker.js', import.meta.url))
      default:
        return new Worker(new URL('monaco-editor/esm/vs/editor/editor.worker.js', import.meta.url))
    }
  },
}

// The site palette *is* the syntax palette: keys take the cyan accent, strings
// the brace amber, numbers magenta, literals green. Surfaces match the panel
// chrome exactly so the editor and its frame read as one component.
const shared = {
  'editorOverviewRuler.border': '#00000000',
  'editorGutter.background': '#00000000',
  'scrollbar.shadow': '#00000000',
} as const

monaco.editor.defineTheme('jsonkits-light', {
  base: 'vs',
  inherit: true,
  rules: [
    { token: '', foreground: '06131A' },
    { token: 'string.key.json', foreground: '046B83', fontStyle: 'bold' },
    { token: 'string.value.json', foreground: 'A6640A' },
    { token: 'string', foreground: 'A6640A' },
    { token: 'number', foreground: 'C01E63' },
    { token: 'keyword', foreground: '0C7A47' },
    { token: 'keyword.json', foreground: '0C7A47' },
    { token: 'type', foreground: '6D28D9' },
    { token: 'delimiter', foreground: '486070' },
    { token: 'comment', foreground: '7791A1', fontStyle: 'italic' },
    { token: 'tag', foreground: '046B83' },
    { token: 'attribute.name', foreground: 'C01E63' },
  ],
  colors: {
    ...shared,
    'editor.background': '#FFFFFF',
    'editor.foreground': '#06131A',
    'editorLineNumber.foreground': '#B3CBD8',
    'editorLineNumber.activeForeground': '#0693B0',
    'editor.selectionBackground': '#BFEDF7',
    'editor.inactiveSelectionBackground': '#DCF5FB',
    'editor.lineHighlightBackground': '#F1F7FA',
    'editorCursor.foreground': '#0693B0',
    'editorIndentGuide.background1': '#E6EEF3',
    'editorIndentGuide.activeBackground1': '#8AD9EA',
    'editorBracketMatch.background': '#CDEFF7',
    'editorBracketMatch.border': '#0693B0',
    'editorWhitespace.foreground': '#DCE7ED',
    'scrollbarSlider.background': '#B3CBD866',
    'scrollbarSlider.hoverBackground': '#8AD9EAAA',
    'scrollbarSlider.activeBackground': '#0693B0AA',
  },
})

monaco.editor.defineTheme('jsonkits-dark', {
  base: 'vs-dark',
  inherit: true,
  rules: [
    { token: '', foreground: 'E2EFF5' },
    { token: 'string.key.json', foreground: '22D3EE', fontStyle: 'bold' },
    { token: 'string.value.json', foreground: 'FFB454' },
    { token: 'string', foreground: 'FFB454' },
    { token: 'number', foreground: 'F472B6' },
    { token: 'keyword', foreground: '4ADE80' },
    { token: 'keyword.json', foreground: '4ADE80' },
    { token: 'type', foreground: 'A78BFA' },
    { token: 'delimiter', foreground: '5D7586' },
    { token: 'comment', foreground: '4A6070', fontStyle: 'italic' },
    { token: 'tag', foreground: '22D3EE' },
    { token: 'attribute.name', foreground: 'F472B6' },
  ],
  colors: {
    ...shared,
    'editor.background': '#0C1218',
    'editor.foreground': '#E2EFF5',
    'editorLineNumber.foreground': '#2A3D4C',
    'editorLineNumber.activeForeground': '#22D3EE',
    'editor.selectionBackground': '#0E4657',
    'editor.inactiveSelectionBackground': '#0A2C38',
    'editor.lineHighlightBackground': '#131C24',
    'editorCursor.foreground': '#22D3EE',
    'editorIndentGuide.background1': '#182430',
    'editorIndentGuide.activeBackground1': '#12586E',
    'editorBracketMatch.background': '#0E4657',
    'editorBracketMatch.border': '#22D3EE',
    'editorWhitespace.foreground': '#1C2A36',
    'scrollbarSlider.background': '#2A3D4C66',
    'scrollbarSlider.hoverBackground': '#12586EAA',
    'scrollbarSlider.activeBackground': '#22D3EEAA',
  },
})

loader.config({ monaco })

export default Editor
