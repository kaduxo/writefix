import type { IndustryMode } from "./types"

const industryPrompts: Record<IndustryMode, string> = {
  legal:
    "Analyze this text for legal writing standards. Focus on precision, formal tone, and clarity. Check for proper legal terminology and citation requirements.",
  marketing:
    "Analyze this text for marketing effectiveness. Focus on persuasive language, emotional appeal, call-to-action clarity, and engagement metrics.",
  academic:
    "Analyze this text for academic writing standards. Focus on formal tone, proper citations, objective language, and scholarly conventions.",
  general: "Analyze this text for general writing quality.",
}

export function buildAnalysisPrompt(content: string, industryMode: IndustryMode = "general"): string {
  return `${industryPrompts[industryMode]} Return a JSON object with this exact structure:
{
  "grammar": [
    {"issue": "description of grammar/spelling issue", "fix": "corrected version", "position": 0, "severity": "critical"},
    {"issue": "another issue", "fix": "correction", "position": 50, "severity": "style"}
  ],
  "tone": {
    "type": "professional/casual/friendly/formal/etc",
    "score": 7,
    "description": "brief description of the tone"
  },
  "readability": {
    "score": 8,
    "gradeLevel": "8th grade / High school / College",
    "tips": ["tip 1", "tip 2", "tip 3"]
  },
  "suggestions": [
    "actionable suggestion 1",
    "actionable suggestion 2",
    "actionable suggestion 3"
  ],
  "correctedText": "the full text with all corrections applied"
}

IMPORTANT:
- For grammar issues, use "severity": "critical" for errors that change meaning (their/there, your/you're, etc.)
- Use "severity": "style" for clarity/flow improvements (wordy phrases, passive voice, etc.)
- Include the full corrected text in "correctedText" field

Text to analyze:
${content}

Return ONLY valid JSON, no markdown formatting.`
}