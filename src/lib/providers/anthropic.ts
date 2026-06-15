import type { AppSettings } from "@prisma/client"
import { buildAnalysisPrompt } from "../analysis/prompt"
import { parseAnalysisResponse } from "../analysis/parser"
import type { IndustryMode } from "../analysis/types"
import type { LLMProvider, ProviderConnectionResult } from "./types"

export function createAnthropicProvider(settings: AppSettings): LLMProvider {
  const apiKey = settings.anthropicApiKey
  const model = settings.anthropicModel || "claude-3-5-haiku-20241022"

  async function chat(prompt: string): Promise<string> {
    if (!apiKey) throw new Error("Anthropic API key is not configured")

    const response = await fetch("https://api.anthropic.com/v1/messages", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-api-key": apiKey,
        "anthropic-version": "2023-06-01",
      },
      body: JSON.stringify({
        model,
        max_tokens: 4096,
        messages: [{ role: "user", content: prompt }],
      }),
    })

    if (!response.ok) {
      const errorText = await response.text()
      throw new Error(`Anthropic API error (${response.status}): ${errorText}`)
    }

    const data = await response.json()
    const content = data.content?.[0]?.text
    if (!content) throw new Error("No content in Anthropic response")
    return content
  }

  return {
    id: "anthropic",
    label: "Anthropic",
    modelName: model,
    async analyze(content: string, mode: IndustryMode) {
      const prompt = buildAnalysisPrompt(content, mode)
      const text = await chat(prompt)
      return parseAnalysisResponse(text, content, mode)
    },
    async testConnection(): Promise<ProviderConnectionResult> {
      try {
        const text = await chat('Reply with exactly: {"status":"ok"}')
        return {
          ok: true,
          message: `Connected to Anthropic model "${model}". Response: ${text.slice(0, 80)}`,
        }
      } catch (error) {
        return {
          ok: false,
          message: error instanceof Error ? error.message : "Anthropic connection failed",
        }
      }
    },
  }
}