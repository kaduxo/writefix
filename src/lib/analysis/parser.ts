import type { AnalysisResult, IndustryMode } from "./types"

export function parseAnalysisResponse(
  text: string,
  originalContent: string,
  industryMode: IndustryMode
): AnalysisResult {
  let jsonText = text.trim()
  if (jsonText.startsWith("```json")) {
    jsonText = jsonText.replace(/```json\n?/g, "").replace(/```\n?/g, "")
  } else if (jsonText.startsWith("```")) {
    jsonText = jsonText.replace(/```\n?/g, "")
  }

  let analysis: AnalysisResult
  try {
    analysis = JSON.parse(jsonText) as AnalysisResult
  } catch {
    throw new Error("Model returned invalid JSON. Try again or switch to a different model.")
  }

  if (!analysis.grammar) analysis.grammar = []
  analysis.grammar = analysis.grammar.map((issue) => ({
    ...issue,
    severity: issue.severity || "style",
  }))

  if (!analysis.tone) {
    analysis.tone = { type: "neutral", score: 5, description: "Neutral tone" }
  }
  if (!analysis.readability) {
    analysis.readability = { score: 5, gradeLevel: "Unknown", tips: [] }
  }
  if (!analysis.suggestions) analysis.suggestions = []

  if (!analysis.correctedText) {
    analysis.correctedText = originalContent
    for (const issue of analysis.grammar) {
      if (issue.position !== undefined) {
        analysis.correctedText = analysis.correctedText?.replace(issue.issue, issue.fix) || originalContent
      }
    }
  }

  analysis.industryMode = industryMode
  return analysis
}