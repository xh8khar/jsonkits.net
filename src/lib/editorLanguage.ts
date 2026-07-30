/**
 * Tool pages describe their panes in the site's own vocabulary ("curl", "env",
 * "tsv"). Monaco only knows its own language ids, and silently renders anything
 * else as unhighlighted text — worse, declaring `json` for output that isn't
 * JSON makes the editor mark a correct conversion with error squiggles.
 *
 * This is the one place that translates our vocabulary into Monaco's, and into
 * the file extension used when the result is downloaded.
 */

/** Site language id → Monaco language id. Unlisted ids pass straight through. */
const MONACO_ALIASES: Record<string, string> = {
  text: 'plaintext',
  txt: 'plaintext',
  tsx: 'typescript',
  ts: 'typescript',
  js: 'javascript',
  c: 'cpp',
  objc: 'objective-c',
  jsonp: 'javascript',
  mongodb: 'javascript',
  curl: 'shell',
  bash: 'shell',
  sh: 'shell',
  env: 'ini',
  properties: 'ini',
  toml: 'ini',
  terraform: 'hcl',

  // Formats and languages Monaco has no grammar for — plain text beats a
  // wrong grammar, which would highlight arbitrary words as keywords.
  csv: 'plaintext',
  tsv: 'plaintext',
  jsonl: 'plaintext',
  ndjson: 'plaintext',
  json5: 'plaintext',
  base64: 'plaintext',
  hex: 'plaintext',
  binary: 'plaintext',
  unicode: 'plaintext',
  urlparams: 'plaintext',
  urlencoded: 'plaintext',
  querystring: 'plaintext',
  formdata: 'plaintext',
  latex: 'plaintext',
  matlab: 'plaintext',
  sas: 'plaintext',
  cobol: 'plaintext',
  fortran: 'plaintext',
  zig: 'plaintext',
  elm: 'plaintext',
  ocaml: 'plaintext',
  haskell: 'plaintext',
  erlang: 'plaintext',
  groovy: 'plaintext',
  crystal: 'plaintext',
  vba: 'vb',
  prometheus: 'plaintext',
  srt: 'plaintext',
  vcard: 'plaintext',
  ical: 'plaintext',
  gpx: 'xml',
  kml: 'xml',
  svg: 'xml',
  plist: 'xml',
  soap: 'xml',
  rss: 'xml',
  atom: 'xml',
}

/** Every Monaco grammar this app can actually reach. */
const MONACO_KNOWN = new Set([
  'plaintext', 'json', 'javascript', 'typescript', 'html', 'css', 'scss', 'less',
  'xml', 'yaml', 'markdown', 'sql', 'mysql', 'pgsql', 'redis', 'redshift',
  'python', 'java', 'csharp', 'cpp', 'objective-c', 'go', 'rust', 'swift',
  'kotlin', 'scala', 'ruby', 'php', 'perl', 'lua', 'r', 'dart', 'shell',
  'powershell', 'ini', 'graphql', 'protobuf', 'dockerfile', 'hcl', 'clojure',
  'elixir', 'fsharp', 'julia', 'pascal', 'scheme', 'vb', 'tcl', 'st',
  'coffeescript', 'handlebars', 'razor', 'pug', 'twig', 'restructuredtext',
])

/** Resolves a pane's declared language to something Monaco will accept. */
export function toMonacoLanguage(language: string | undefined): string {
  if (!language) return 'plaintext'
  const normalized = language.toLowerCase()
  const aliased = MONACO_ALIASES[normalized] ?? normalized
  return MONACO_KNOWN.has(aliased) ? aliased : 'plaintext'
}

/** File extension used when a result is downloaded. */
const EXTENSIONS: Record<string, string> = {
  json: 'json', json5: 'json5', jsonl: 'jsonl', ndjson: 'ndjson', jsonp: 'js',
  yaml: 'yaml', toml: 'toml', ini: 'ini', env: 'env', properties: 'properties',
  csv: 'csv', tsv: 'tsv', xml: 'xml', html: 'html', markdown: 'md',
  sql: 'sql', mongodb: 'js', graphql: 'graphql', protobuf: 'proto',
  typescript: 'ts', tsx: 'tsx', javascript: 'js', python: 'py', java: 'java',
  csharp: 'cs', cpp: 'cpp', c: 'c', objc: 'm', go: 'go', rust: 'rs',
  swift: 'swift', kotlin: 'kt', scala: 'scala', ruby: 'rb', php: 'php',
  perl: 'pl', lua: 'lua', r: 'r', dart: 'dart', shell: 'sh', curl: 'sh',
  powershell: 'ps1', elixir: 'ex', erlang: 'erl', elm: 'elm', ocaml: 'ml',
  haskell: 'hs', fsharp: 'fs', clojure: 'clj', julia: 'jl', groovy: 'groovy',
  matlab: 'm', latex: 'tex', zig: 'zig', cobol: 'cbl', fortran: 'f90',
  sas: 'sas', vba: 'bas', crystal: 'cr', text: 'txt', plaintext: 'txt',
  base64: 'txt', hex: 'txt', binary: 'bin', unicode: 'txt',
  urlparams: 'txt', urlencoded: 'txt', querystring: 'txt', formdata: 'txt',
  srt: 'srt', vcard: 'vcf', ical: 'ics', gpx: 'gpx', kml: 'kml', svg: 'svg',
  prometheus: 'prom', terraform: 'tf',
}

export function toFileExtension(language: string | undefined): string {
  if (!language) return 'txt'
  return EXTENSIONS[language.toLowerCase()] ?? 'txt'
}

/** True when a pane's declared language means "this should parse as JSON". */
export function expectsJson(language: string | undefined): boolean {
  return language?.toLowerCase() === 'json'
}
