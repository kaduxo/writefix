"use client"

import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts"
import { format } from "date-fns"
import type { AnalysisResult } from "@/lib/analysis/types"

interface Analysis {
  id: string
  createdAt: Date | string
  results: AnalysisResult
}

export function AnalysisChart({ analyses }: { analyses: Analysis[] }) {
  const chartData = analyses
    .slice()
    .reverse()
    .map((analysis) => ({
      date: format(new Date(analysis.createdAt), "MMM d"),
      readability: analysis.results?.readability?.score || 0,
      tone: analysis.results?.tone?.score || 0,
    }))

  if (chartData.length === 0) {
    return <p className="text-center text-muted-foreground py-8">No data to display</p>
  }

  return (
    <ResponsiveContainer width="100%" height={260} minWidth={280}>
      <LineChart data={chartData}>
        <CartesianGrid strokeDasharray="3 3" />
        <XAxis dataKey="date" />
        <YAxis domain={[0, 10]} />
        <Tooltip />
        <Line type="monotone" dataKey="readability" stroke="hsl(var(--primary))" strokeWidth={2} name="Readability" />
        <Line type="monotone" dataKey="tone" stroke="hsl(var(--chart-2))" strokeWidth={2} name="Tone" />
      </LineChart>
    </ResponsiveContainer>
  )
}