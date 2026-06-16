const SECRET_PATTERNS = [
  /sk-[a-zA-Z0-9_-]{10,}/g,
  /sk-ant-[a-zA-Z0-9_-]{10,}/g,
  /gho_[a-zA-Z0-9]{20,}/g,
  /ghp_[a-zA-Z0-9]{20,}/g,
  /AIza[a-zA-Z0-9_-]{20,}/g,
  /Bearer\s+\S+/gi,
  /x-api-key["':\s]+\S+/gi,
]

const MASK = "[redacted]"

export function redactSecrets(value: string): string {
  let result = value
  for (const pattern of SECRET_PATTERNS) {
    result = result.replace(pattern, MASK)
  }
  return result
}

export function clientErrorMessage(error: unknown, fallback: string): string {
  if (!(error instanceof Error)) return fallback

  const message = redactSecrets(error.message).trim()
  if (!message) return fallback

  // Provider error payloads often embed sensitive request context.
  if (message.includes("{") && message.includes("error")) return fallback
  if (message.length > 240) return fallback

  return message
}