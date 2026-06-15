import { GoogleGenerativeAI } from "@google/generative-ai"
import type { AppSettings } from "@prisma/client"
import { buildAnalysisPrompt } from "../analysis/prompt"
import { parseAnalysisResponse } from "../analysis/parser"
import type { IndustryMode } from "../analysis/types"
import type { LLMProvider, ProviderConnectionResult } from "./types"

export function createGeminiProvider(settings: AppSettings): LLMProvider {
  const apiKey = settings.geminiApiKey
  const modelName = settings.geminiModel || "gemini-2.0-flash"

  return {
    id: "gemini",
    label: "Google Gemini",
    modelName,
    async analyze(content: string, mode: IndustryMode) {
      if (!apiKey) throw new Error("Gemini API key is not configured")
      const genAI = new GoogleGenerativeAI(apiKey)
      const model = genAI.getGenerativeModel({ model: modelName })
      const prompt = buildAnalysisPrompt(content, mode)
      const result = await model.generateContent(prompt)
      const text = result.response.text()
      return parseAnalysisResponse(text, content, mode)
    },
    async testConnection(): Promise<ProviderConnectionResult> {
      if (!apiKey) {
        return { ok: false, message: "Gemini API key is not configured" }
      }
      try {
        const genAI = new GoogleGenerativeAI(apiKey)
        const model = genAI.getGenerativeModel({ model: modelName })
        const result = await model.generateContent('Reply with exactly: {"status":"ok"}')
        return {
          ok: true,
          message: `Connected to Gemini model "${modelName}". Response: ${result.response.text().slice(0, 80)}`,
        }
      } catch (error) {
        return {
          ok: false,
          message: error instanceof Error ? error.message : "Gemini connection failed",
        }
      }
    },
  }
}