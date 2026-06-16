import type { AppSettings } from "@prisma/client"
import { prisma } from "./prisma"

export type ProviderId = "ollama" | "openai" | "gemini" | "anthropic"

export async function getOrCreateSettings(): Promise<AppSettings> {
  const existing = await prisma.appSettings.findUnique({ where: { id: "default" } })
  if (existing) return existing

  return prisma.appSettings.create({
    data: {
      id: "default",
      activeProvider: process.env.DEFAULT_PROVIDER || "ollama",
      ollamaBaseUrl: process.env.OLLAMA_BASE_URL || "http://localhost:11434",
      ollamaModel: process.env.OLLAMA_MODEL || "llama3.2",
      openaiBaseUrl: process.env.OPENAI_BASE_URL || null,
      openaiModel: process.env.OPENAI_MODEL || null,
      openaiApiKey: process.env.OPENAI_API_KEY || null,
      geminiApiKey: process.env.GEMINI_API_KEY || null,
      geminiModel: process.env.GEMINI_MODEL || "gemini-2.0-flash",
      anthropicApiKey: process.env.ANTHROPIC_API_KEY || null,
      anthropicModel: process.env.ANTHROPIC_MODEL || "claude-3-5-haiku-20241022",
    },
  })
}

export function getProviderLabel(provider: string): string {
  const labels: Record<string, string> = {
    ollama: "Ollama",
    openai: "OpenAI-compatible",
    gemini: "Google Gemini",
    anthropic: "Anthropic",
  }
  return labels[provider] || provider
}

export function getActiveModelName(settings: AppSettings): string {
  switch (settings.activeProvider) {
    case "ollama":
      return settings.ollamaModel
    case "openai":
      return settings.openaiModel || "unknown"
    case "gemini":
      return settings.geminiModel
    case "anthropic":
      return settings.anthropicModel
    default:
      return "unknown"
  }
}

const MASKED_KEY = "••••••••"

export function sanitizeSettings(settings: AppSettings) {
  return {
    id: settings.id,
    activeProvider: settings.activeProvider,
    ollamaBaseUrl: settings.ollamaBaseUrl,
    ollamaModel: settings.ollamaModel,
    openaiBaseUrl: settings.openaiBaseUrl,
    openaiModel: settings.openaiModel,
    openaiApiKey: settings.openaiApiKey ? MASKED_KEY : null,
    hasOpenaiApiKey: Boolean(settings.openaiApiKey),
    geminiApiKey: settings.geminiApiKey ? MASKED_KEY : null,
    hasGeminiApiKey: Boolean(settings.geminiApiKey),
    geminiModel: settings.geminiModel,
    anthropicApiKey: settings.anthropicApiKey ? MASKED_KEY : null,
    hasAnthropicApiKey: Boolean(settings.anthropicApiKey),
    anthropicModel: settings.anthropicModel,
    privacyMode: settings.privacyMode,
    defaultIndustryMode: settings.defaultIndustryMode,
    updatedAt: settings.updatedAt,
  }
}