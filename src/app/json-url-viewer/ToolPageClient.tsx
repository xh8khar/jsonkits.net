'use client'

import UrlFetchTool from '@/components/tools/UrlFetchTool'

export default function ToolPageClient() {
  return (
    <UrlFetchTool
      title="JSON URL Viewer"
      description="Fetch and display JSON data from any REST API endpoint. Enter a URL and click Fetch to see the formatted response with its status code, content type and timing."
      actionLabel="Fetch"
      outputLabel="JSON Response"
      exampleUrl="https://jsonplaceholder.typicode.com/todos/1"
    >
      <article className="max-w-[78ch] pb-16 prose prose-slate dark:prose-invert">
        <h2>What Is This Tool?</h2>
        <p>Fetch and display JSON data from any URL. Perfect for quickly inspecting API responses, debugging endpoints, and exploring JSON data from the web.</p>
        <h2>How to Use</h2>
        <ol><li>Paste an API URL into the input field.</li><li>Click Fetch to retrieve and display the data.</li><li>Review the formatted JSON response.</li></ol>
        <h2>Frequently Asked Questions</h2>
        <h3>Is this tool safe?</h3>
        <p>Yes. Fetch requests are made directly from your browser. We do not proxy or store any data.</p>
        <h3>Can I fetch from any URL?</h3>
        <p>Public APIs that support CORS will work. Some endpoints may block browser-based requests.</p>
        <h2>Related Tools</h2>
        <ul><li><a href="/json-viewer">JSON Viewer</a></li><li><a href="/json-formatter">JSON Formatter</a></li></ul>
      </article>
    </UrlFetchTool>
  )
}
