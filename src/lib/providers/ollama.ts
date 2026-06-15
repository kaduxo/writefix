import type { AppSettings } from "@prisma/client"
import { buildAnalysisPrompt } from "../analysis/prompt"
import { parseAnalysisResponse } from "../analysis/parser"
import type { IndustryMode } from "../analysis/types"
import type { LLMProvider, ProviderConnectionResult } from "./types"

export function createOllamaProvider(settings: AppSettings): LLMProvider {
  const baseUrl = settings.ollamaBaseUrl.replace(/\/$/, "")
  const model = settings.ollamaModel

  async function generate(prompt: string): Promise<string> {
    const response = await fetch(`${baseUrl}/api/generate`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        model,
        prompt,
        stream: false,
        format: "json",
      }),
    })

    if (!response.ok) {
      const errorText = await response.text()
      throw new Error(`Ollama error (${response.status}): ${errorText}`)
    }

    const data = await response.json()
    if (!data.response) throw new Error("No response from Ollama")
    return data.response
  }

  return {
    id: "ollama",
    label: "Ollama",
    modelName: model,
    async analyze(content: string, mode: IndustryMode) {
      const prompt = buildAnalysisPrompt(content, mode)
      const text = await generate(prompt)
      return parseAnalysisResponse(text, content, mode)
    },
    async testConnection(): Promise<ProviderConnectionResult> {
      try {
        const response = await fetch(`${baseUrl}/api/tags`)
        if (!response.ok) {
          return { ok: false, message: `Ollama not reachable at ${baseUrl}` }
        }
        const data = await response.json()
        const models = (data.models || []).map((m: { name: string }) => m.name)
        const hasModel = models.some((name: string) => name.startsWith(model))
        if (!hasModel) {
          return {
            ok: false,
            message: `Ollama is running but model "${model}" not found. Available: ${models.join(", ") || "none"}. Run: ollama pull ${model}`,
          }
        }
        return { ok: true, message: `Connected to Ollama at ${baseUrl} with model "${model}"` }
      } catch (error) {
        return {
          ok: false,
          message: error instanceof Error ? error.message : `Cannot reach Ollama at ${baseUrl}`,
        }
      }
    },
  }
}