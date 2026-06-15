import type { AppSettings } from "@prisma/client"
import { buildAnalysisPrompt } from "../analysis/prompt"
import { parseAnalysisResponse } from "../analysis/parser"
import type { IndustryMode } from "../analysis/types"
import type { LLMProvider, ProviderConnectionResult } from "./types"

export function createOpenAICompatibleProvider(settings: AppSettings): LLMProvider {
  const baseUrl = (settings.openaiBaseUrl || "http://localhost:1234/v1").replace(/\/$/, "")
  const model = settings.openaiModel || "local-model"
  const apiKey = settings.openaiApiKey || "not-needed"

  async function chat(prompt: string): Promise<string> {
    const response = await fetch(`${baseUrl}/chat/completions`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model,
        messages: [{ role: "user", content: prompt }],
        temperature: 0.2,
      }),
    })

    if (!response.ok) {
      const errorText = await response.text()
      throw new Error(`OpenAI-compatible API error (${response.status}): ${errorText}`)
    }

    const data = await response.json()
    const content = data.choices?.[0]?.message?.content
    if (!content) throw new Error("No content in OpenAI-compatible response")
    return content
  }

  return {
    id: "openai",
    label: "OpenAI-compatible",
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
          message: `Connected to ${baseUrl} using model "${model}". Response: ${text.slice(0, 80)}`,
        }
      } catch (error) {
        return {
          ok: false,
          message: error instanceof Error ? error.message : "Connection failed",
        }
      }
    },
  }
}