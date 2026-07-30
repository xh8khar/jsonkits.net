const friendlyJsonMessages: Record<string, string> = {
  'Unexpected token': 'Unexpected character found in JSON. Check for missing commas, unquoted keys, or stray characters.',
  'Unexpected end of JSON input': 'JSON input is incomplete. Make sure all brackets, braces, and quotes are properly closed.',
  'Expected comma': 'Missing comma between elements. Add a comma after each item in arrays and objects.',
  'Expected double-quoted property name': 'Object keys must be enclosed in double quotes. Use "key" instead of key or \'key\'.',
  'JSON5': 'Invalid JSON format.',
  'is not valid JSON': 'The provided input is not valid JSON.',
  'Invalid JSON': 'The provided input is not valid JSON.',
}

export function friendlyJsonError(raw: string): string {
  for (const [key, msg] of Object.entries(friendlyJsonMessages)) {
    if (raw.includes(key)) return msg
  }
  const firstLine = raw.split('\n')[0]
  if (firstLine.length > 120) return 'Invalid JSON: syntax error detected.'
  return `Invalid JSON: ${firstLine}`
}

/**
 * A converter that reaches into a property of the parsed document throws a
 * runtime `TypeError` when the document isn't the shape it expects — most
 * often when the input is `null`, a bare number, or an array of scalars.
 *
 * That message ("Cannot read properties of null (reading 'items')") names an
 * internal variable and reads like a crash. These patterns rewrite it into
 * something that tells the reader what to change about their input.
 */
const shapeMismatchPatterns: { test: RegExp; message: (m: RegExpMatchArray) => string }[] = [
  {
    test: /Cannot convert undefined or null to object/,
    message: () =>
      'This tool needs a JSON object or array. A bare null, number, string, or boolean has no fields to convert.',
  },
  {
    test: /Cannot read propert(?:y|ies) of null \(reading '([^']+)'\)/,
    message: m =>
      `This tool expects a JSON object containing "${m[1]}", but the input is null. Paste an object or array instead.`,
  },
  {
    test: /Cannot read propert(?:y|ies) of undefined \(reading '([^']+)'\)/,
    message: m =>
      `This tool expects a JSON object containing "${m[1]}", but that field is missing from the input.`,
  },
  {
    test: /Cannot use 'in' operator to search for '[^']*' in (.+)/,
    message: m => `This tool expects JSON objects, but found ${m[1]} in the input.`,
  },
  {
    test: /(?:is not a function|is not iterable)/,
    message: () =>
      'The input is not in the shape this tool expects. Check the example for the structure it accepts.',
  },
  {
    test: /Maximum call stack size exceeded/,
    message: () => 'The input is nested too deeply to process. Try converting a smaller section of it.',
  },
  {
    test: /Converting circular structure/,
    message: () => 'The input contains a circular reference, which cannot be represented in this format.',
  },
]

export function friendlyConvertError(converterName: string, raw: string): string {
  if (raw === 'Invalid JSON' || raw.includes('JSON.parse')) {
    return friendlyJsonError(raw)
  }
  for (const { test, message } of shapeMismatchPatterns) {
    const match = raw.match(test)
    if (match) return message(match)
  }
  return raw
}
