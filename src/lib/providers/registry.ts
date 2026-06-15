import type { AppSettings } from "@prisma/client"
import { createAnthropicProvider } from "./anthropic"
import { createGeminiProvider } from "./gemini"
import { createOllamaProvider } from "./ollama"
import { createOpenAICompatibleProvider } from "./openai-compatible"
import type { LLMProvider } from "./types"

export function resolveProvider(settings: AppSettings): LLMProvider {
  switch (settings.activeProvider) {
    case "openai":
      return createOpenAICompatibleProvider(settings)
    case "gemini":
      return createGeminiProvider(settings)
    case "anthropic":
      return createAnthropicProvider(settings)
    case "ollama":
    default:
      return createOllamaProvider(settings)
  }
}