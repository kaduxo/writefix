"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { format } from "date-fns"
import { Trash2, Loader2 } from "lucide-react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { AnalysisChart } from "@/components/analysis-chart"
import type { AnalysisResult } from "@/lib/analysis/types"

interface HistoryItem {
  id: string
  content: string
  results: AnalysisResult
  mode: string
  provider: string
  model: string
  createdAt: string
}

export function HistoryClient({ analyses }: { analyses: HistoryItem[] }) {
  const router = useRouter()
  const [deleting, setDeleting] = useState<string | null>(null)
  const [clearing, setClearing] = useState(false)

  const handleDelete = async (id: string) => {
    setDeleting(id)
    await fetch(`/api/history?id=${id}`, { method: "DELETE" })
    router.refresh()
    setDeleting(null)
  }

  const handleClearAll = async () => {
    if (!confirm("Clear all analysis history?")) return
    setClearing(true)
    await fetch("/api/history", { method: "DELETE" })
    router.refresh()
    setClearing(false)
  }

  return (
    <>
      {analyses.length > 0 && (
        <div className="mb-6 sm:mb-8">
          <Card>
            <CardHeader>
              <CardTitle className="text-lg sm:text-2xl">Trends</CardTitle>
              <CardDescription>Your writing quality over time</CardDescription>
            </CardHeader>
            <CardContent className="overflow-x-auto -mx-1 px-1">
              <AnalysisChart analyses={analyses} />
            </CardContent>
          </Card>
        </div>
      )}

      <Card>
        <CardHeader className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <CardTitle className="text-lg sm:text-2xl">Recent Analyses</CardTitle>
            <CardDescription>
              {analyses.length === 0 ? "No analyses yet" : `${analyses.length} saved analyses`}
            </CardDescription>
          </div>
          {analyses.length > 0 && (
            <Button
              variant="destructive"
              size="sm"
              onClick={handleClearAll}
              disabled={clearing}
              className="w-full sm:w-auto touch-manipulation"
            >
              {clearing ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <>
                  <Trash2 className="h-4 w-4 mr-2" />
                  Clear All
                </>
              )}
            </Button>
          )}
        </CardHeader>
        <CardContent>
          {analyses.length === 0 ? (
            <p className="text-center text-muted-foreground py-8 text-sm sm:text-base">
              Run an analysis on the home page to start building history.
            </p>
          ) : (
            <>
              {/* Mobile: card list */}
              <div className="md:hidden space-y-3">
                {analyses.map((analysis) => (
                  <div
                    key={analysis.id}
                    className="rounded-lg border bg-card p-4 space-y-3"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <p className="text-xs text-muted-foreground">
                        {format(new Date(analysis.createdAt), "MMM d, yyyy · HH:mm")}
                      </p>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-8 w-8 shrink-0 -mt-1 -mr-1"
                        onClick={() => handleDelete(analysis.id)}
                        disabled={deleting === analysis.id}
                        aria-label="Delete analysis"
                      >
                        {deleting === analysis.id ? (
                          <Loader2 className="h-4 w-4 animate-spin" />
                        ) : (
                          <Trash2 className="h-4 w-4 text-destructive" />
                        )}
                      </Button>
                    </div>
                    <p className="text-sm line-clamp-3 break-words">{analysis.content}</p>
                    <div className="flex flex-wrap gap-2 items-center">
                      {analysis.results?.tone && (
                        <Badge variant="outline" className="text-xs">
                          {analysis.results.tone.type}
                        </Badge>
                      )}
                      {analysis.results?.readability && (
                        <span className="text-xs text-muted-foreground">
                          Readability {analysis.results.readability.score}/10
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-muted-foreground truncate">
                      {analysis.provider} / {analysis.model}
                    </p>
                  </div>
                ))}
              </div>

              {/* Desktop: table */}
              <div className="hidden md:block overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Date</TableHead>
                      <TableHead>Preview</TableHead>
                      <TableHead>Provider</TableHead>
                      <TableHead>Tone</TableHead>
                      <TableHead>Readability</TableHead>
                      <TableHead className="w-12"></TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {analyses.map((analysis) => (
                      <TableRow key={analysis.id}>
                        <TableCell className="whitespace-nowrap">
                          {format(new Date(analysis.createdAt), "MMM d, yyyy HH:mm")}
                        </TableCell>
                        <TableCell className="max-w-xs">
                          <p className="truncate text-sm">{analysis.content}</p>
                        </TableCell>
                        <TableCell>
                          <span className="text-xs text-muted-foreground">
                            {analysis.provider} / {analysis.model}
                          </span>
                        </TableCell>
                        <TableCell>
                          {analysis.results?.tone ? (
                            <Badge variant="outline">{analysis.results.tone.type}</Badge>
                          ) : (
                            "-"
                          )}
                        </TableCell>
                        <TableCell>
                          {analysis.results?.readability
                            ? `${analysis.results.readability.score}/10`
                            : "-"}
                        </TableCell>
                        <TableCell>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => handleDelete(analysis.id)}
                            disabled={deleting === analysis.id}
                          >
                            {deleting === analysis.id ? (
                              <Loader2 className="h-4 w-4 animate-spin" />
                            ) : (
                              <Trash2 className="h-4 w-4" />
                            )}
                          </Button>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            </>
          )}
        </CardContent>
      </Card>
    </>
  )
}