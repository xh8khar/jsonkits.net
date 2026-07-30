export interface UrlValidation {
  valid: boolean
  error?: string
}

/** Shared by every "fetch JSON from a URL" tool so they reject the same things. */
export function validateUrl(url: string): UrlValidation {
  if (!url.trim()) return { valid: false, error: 'Please enter a URL' }
  if (!url.startsWith('http://') && !url.startsWith('https://')) {
    return { valid: false, error: 'URL must start with http:// or https://' }
  }
  try {
    new URL(url)
    return { valid: true }
  } catch {
    return { valid: false, error: 'Invalid URL format' }
  }
}

/**
 * A browser `fetch` that fails for CORS reasons reports only "Failed to fetch",
 * which sends people hunting for a bug in their URL. Say what actually happened.
 */
export function explainFetchFailure(url: string, message: string): string {
  if (/failed to fetch|networkerror|load failed/i.test(message)) {
    const host = (() => {
      try {
        return new URL(url).host
      } catch {
        return 'that host'
      }
    })()
    return `Could not reach ${host}. The endpoint is either offline or does not send CORS headers allowing browser requests.`
  }
  return message
}
