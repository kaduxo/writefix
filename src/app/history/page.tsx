import { HistoryClient } from "@/components/history-client"
import { PageShell } from "@/components/page-shell"
import { prisma } from "@/lib/prisma"
import type { AnalysisResult } from "@/lib/analysis/types"

function parseStoredResults(raw: string): AnalysisResult {
  try {
    return JSON.parse(raw) as AnalysisResult
  } catch {
    return {
      grammar: [],
      tone: { type: "unknown", score: 0, description: "Unable to load saved results" },
      readability: { score: 0, gradeLevel: "Unknown", tips: [] },
      suggestions: [],
    }
  }
}

export default async function HistoryPage() {
  const raw = await prisma.analysis.findMany({
    orderBy: { createdAt: "desc" },
    take: 50,
  })

  const analyses = raw.map((a) => ({
    id: a.id,
    content: a.content,
    results: parseStoredResults(a.results),
    mode: a.mode,
    provider: a.provider,
    model: a.model,
    createdAt: a.createdAt.toISOString(),
  }))

  return (
    <PageShell
      title="History"
      description="Your saved writing analyses and progress trends"
      maxWidth="max-w-5xl"
    >
      <HistoryClient analyses={analyses} />
    </PageShell>
  )
}