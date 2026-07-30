'use client'

import UrlFetchTool from '@/components/tools/UrlFetchTool'

export default function ToolPageClient() {
  return (
    <UrlFetchTool
      title="API JSON Viewer"
      description="View and explore JSON responses from REST API endpoints. Enter an API URL to fetch the response and inspect it formatted, with its status code, content type and round-trip time."
      actionLabel="Send request"
      outputLabel="API Response"
      exampleUrl="https://jsonplaceholder.typicode.com/posts/1"
    >
      <article className="max-w-[78ch] pb-16 prose prose-slate dark:prose-invert">
        <h2>What Is This Tool?</h2>
        <p>View and explore JSON responses from any REST API. Perfect for API development, testing endpoints, and debugging JSON responses.</p>
        <h2>How to Use</h2>
        <ol><li>Enter a REST API URL in the input field.</li><li>Click &quot;Send request&quot; to fetch and display the response.</li><li>Review the formatted JSON output.</li></ol>
        <h2>Related Tools</h2>
        <ul><li><a href="/fetch-json-from-url">Fetch JSON from URL</a></li><li><a href="/json-url-viewer">JSON URL Viewer</a></li></ul>
      </article>
    </UrlFetchTool>
  )
}
