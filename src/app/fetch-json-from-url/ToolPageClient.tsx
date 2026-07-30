'use client'

import UrlFetchTool from '@/components/tools/UrlFetchTool'

export default function ToolPageClient() {
  return (
    <UrlFetchTool
      title="Fetch JSON from URL"
      description="Fetch and display JSON data from any REST API endpoint. Enter a URL and click Fetch to see the formatted JSON response, along with its status code, content type and round-trip time."
      actionLabel="Fetch"
      outputLabel="JSON Response"
      exampleUrl="https://jsonplaceholder.typicode.com/todos/1"
    >
      <article className="max-w-[78ch] pb-16 prose prose-slate dark:prose-invert">
        <h2>What Is This Tool?</h2>
        <p>Fetch and display JSON data from any URL. Perfect for quickly inspecting API responses, debugging endpoints, and exploring JSON data from the web.</p>
        <h2>How to Use</h2>
        <ol><li>Paste an API URL into the input field.</li><li>Click Fetch to retrieve and display the data.</li><li>Review the formatted JSON response.</li></ol>
        <h2>Related Tools</h2>
        <ul><li><a href="/json-url-viewer">JSON URL Viewer</a></li><li><a href="/api-json-viewer">API JSON Viewer</a></li></ul>
      </article>
    </UrlFetchTool>
  )
}
