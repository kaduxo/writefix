import type { AnalysisResult, IndustryMode } from "../analysis/types"

export interface ProviderConnectionResult {
  ok: boolean
  message: string
}

export interface LLMProvider {
  id: string
  label: string
  modelName: string
  analyze(content: string, mode: IndustryMode): Promise<AnalysisResult>
  testConnection(): Promise<ProviderConnectionResult>
}