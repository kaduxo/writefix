export type IndustryMode = "general" | "legal" | "marketing" | "academic"

export interface GrammarIssue {
  issue: string
  fix: string
  position?: number
  severity: "critical" | "style"
}

export interface ToneAnalysis {
  type: string
  score: number
  description: string
}

export interface ReadabilityScore {
  score: number
  gradeLevel: string
  tips: string[]
}

export interface AnalysisResult {
  grammar: GrammarIssue[]
  tone: ToneAnalysis
  readability: ReadabilityScore
  suggestions: string[]
  correctedText?: string
  industryMode?: IndustryMode
}