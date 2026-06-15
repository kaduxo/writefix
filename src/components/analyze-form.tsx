"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Textarea } from "@/components/ui/textarea"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Progress } from "@/components/ui/progress"
import { Label } from "@/components/ui/label"
import type { AnalysisResult, IndustryMode } from "@/lib/analysis/types"
import { Loader2, CheckCircle2, AlertCircle, Copy, Download, Sparkles, Shield } from "lucide-react"

export function AnalyzeForm({
  defaultIndustryMode = "general",
  privacyMode = false,
}: {
  defaultIndustryMode?: IndustryMode
  privacyMode?: boolean
}) {
  const [content, setContent] = useState("")
  const [originalContent, setOriginalContent] = useState("")
  const [loading, setLoading] = useState(false)
  const [results, setResults] = useState<AnalysisResult | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [industryMode, setIndustryMode] = useState<IndustryMode>(defaultIndustryMode)
  const [showComparison, setShowComparison] = useState(false)
  const [lastProvider, setLastProvider] = useState<string | null>(null)
  const [lastModel, setLastModel] = useState<string | null>(null)

  const handleAnalyze = async () => {
    if (content.length < 10 || content.length > 5000) {
      setError("Content must be between 10 and 5000 characters")
      return
    }

    setLoading(true)
    setError(null)
    setResults(null)
    setOriginalContent(content)

    try {
      const response = await fetch("/api/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ content, industryMode }),
      })

      const data = await response.json()
      if (!response.ok) throw new Error(data.error || "Failed to analyze")

      setResults(data.results)
      setLastProvider(data.provider)
      setLastModel(data.model)
    } catch (err) {
      setError(err instanceof Error ? err.message : "An error occurred")
    } finally {
      setLoading(false)
    }
  }

  const applyFix = (issueIndex: number) => {
    if (!results?.grammar[issueIndex]) return
    const issue = results.grammar[issueIndex]
    setContent(content.replace(issue.issue, issue.fix))
    const updatedResults = { ...results }
    updatedResults.grammar = results.grammar.filter((_, idx) => idx !== issueIndex)
    setResults(updatedResults)
  }

  const applyAllFixes = () => {
    if (!results?.correctedText) return
    setContent(results.correctedText)
    setShowComparison(false)
  }

  const copyToClipboard = async () => {
    const textToCopy = results?.correctedText || content
    try {
      await navigator.clipboard.writeText(textToCopy)
    } catch {
      setError("Failed to copy to clipboard")
    }
  }

  const downloadPDF = () => {
    if (!results) return
    const printWindow = window.open("", "_blank")
    if (!printWindow) return

    const html = `
      <html><head><title>WriteFix Analysis Report</title>
      <style>body{font-family:Arial,sans-serif;padding:20px}h1{color:#1e40af}.section{margin:20px 0}</style>
      </head><body>
      <h1>WriteFix Analysis Report</h1>
      <div class="section"><h2>Original</h2><p>${originalContent}</p></div>
      ${results.correctedText ? `<div class="section"><h2>Corrected</h2><p>${results.correctedText}</p></div>` : ""}
      <div class="section"><h2>Tone</h2><p>${results.tone.type} (${results.tone.score}/10)</p></div>
      </body></html>`
    printWindow.document.write(html)
    printWindow.document.close()
    printWindow.print()
  }

  return (
    <div className="space-y-6">
      {privacyMode && (
        <Alert>
          <Shield className="h-4 w-4" />
          <AlertDescription>Privacy mode is on — analyses are not saved to history.</AlertDescription>
        </Alert>
      )}

      <Card>
        <CardHeader>
          <CardTitle className="text-lg sm:text-2xl">Analyze Your Writing</CardTitle>
          <CardDescription>
            Paste your text below (10–5000 characters). Analysis runs through your configured local or API provider.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label>Analysis Mode</Label>
            <div className="grid grid-cols-2 sm:flex sm:flex-wrap gap-2">
              {(["general", "legal", "marketing", "academic"] as IndustryMode[]).map((mode) => (
                <Button
                  key={mode}
                  type="button"
                  variant={industryMode === mode ? "default" : "outline"}
                  size="sm"
                  className="w-full sm:w-auto touch-manipulation"
                  onClick={() => setIndustryMode(mode)}
                >
                  {mode.charAt(0).toUpperCase() + mode.slice(1)}
                </Button>
              ))}
            </div>
          </div>

          <div className="space-y-2">
            <Textarea
              placeholder="Enter your text here..."
              value={content}
              onChange={(e) => setContent(e.target.value)}
              className="min-h-[180px] sm:min-h-[220px] text-base sm:text-sm"
              disabled={loading}
            />
            <div className="flex flex-col gap-1 sm:flex-row sm:justify-between text-sm text-muted-foreground">
              <span>{content.length} / 5000 characters</span>
              {lastProvider && lastModel && (
                <span className="truncate">
                  Last: {lastProvider} · {lastModel}
                </span>
              )}
            </div>
          </div>

          <Button
            onClick={handleAnalyze}
            disabled={loading || content.length < 10 || content.length > 5000}
            className="w-full h-11 sm:h-10 touch-manipulation"
            size="lg"
          >
            {loading ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Analyzing with your model...
              </>
            ) : (
              "Analyze Writing"
            )}
          </Button>

          {error && (
            <Alert variant="destructive">
              <AlertCircle className="h-4 w-4" />
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          )}
        </CardContent>
      </Card>

      {results && (
        <div className="space-y-4">
          {results.correctedText && (
            <Card>
              <CardHeader>
                <CardTitle className="text-lg flex items-center gap-2">
                  <Sparkles className="h-5 w-5 text-primary" />
                  Export Options
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex flex-col sm:flex-row sm:flex-wrap gap-2">
                  <Button onClick={copyToClipboard} variant="outline" size="sm" className="w-full sm:w-auto justify-center">
                    <Copy className="mr-2 h-4 w-4" />
                    Copy Corrected Text
                  </Button>
                  <Button onClick={downloadPDF} variant="outline" size="sm" className="w-full sm:w-auto justify-center">
                    <Download className="mr-2 h-4 w-4" />
                    Download as PDF
                  </Button>
                  <Button
                    onClick={() => setShowComparison(!showComparison)}
                    variant="outline"
                    size="sm"
                    className="w-full sm:w-auto justify-center"
                  >
                    {showComparison ? "Hide" : "Show"} Before/After
                  </Button>
                </div>
              </CardContent>
            </Card>
          )}

          {showComparison && results.correctedText && (
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Before / After Comparison</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid md:grid-cols-2 gap-4">
                  <div>
                    <h3 className="font-semibold mb-2 text-muted-foreground">Original</h3>
                    <div className="p-4 border rounded-md bg-muted/50 min-h-[200px]">
                      <p className="text-sm whitespace-pre-wrap">{originalContent}</p>
                    </div>
                  </div>
                  <div>
                    <h3 className="font-semibold mb-2 text-primary">Improved</h3>
                    <div className="p-4 border rounded-md bg-primary/5 min-h-[200px]">
                      <p className="text-sm whitespace-pre-wrap">{results.correctedText}</p>
                    </div>
                  </div>
                </div>
                <Button onClick={applyAllFixes} className="mt-4 w-full">
                  Apply All Fixes to Text
                </Button>
              </CardContent>
            </Card>
          )}

          {results.grammar.length > 0 && (
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Grammar & Spelling Issues</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {results.grammar.map((issue, idx) => (
                    <div
                      key={idx}
                      className={`border-l-4 pl-4 py-2 rounded-r-md ${
                        issue.severity === "critical"
                          ? "border-red-600 bg-red-50 dark:bg-red-950/20"
                          : "border-yellow-500 bg-yellow-50 dark:bg-yellow-950/20"
                      }`}
                    >
                      <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-3">
                        <div className="flex-1 min-w-0">
                          <Badge variant={issue.severity === "critical" ? "destructive" : "outline"} className="text-xs mb-1">
                            {issue.severity === "critical" ? "Critical" : "Style"}
                          </Badge>
                          <p className="text-sm text-muted-foreground break-words">
                            <strong>Issue:</strong> {issue.issue}
                          </p>
                          <p className="text-sm mt-1 break-words">
                            <strong>Fix:</strong> {issue.fix}
                          </p>
                        </div>
                        <Button
                          onClick={() => applyFix(idx)}
                          size="sm"
                          variant="outline"
                          className="w-full sm:w-auto shrink-0 touch-manipulation"
                        >
                          Apply Fix
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}

          {results.tone && (
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Tone Analysis</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="flex items-center gap-3">
                  <Badge variant="outline">{results.tone.type}</Badge>
                  <span className="text-sm text-muted-foreground">Score: {results.tone.score}/10</span>
                </div>
                <p className="text-sm">{results.tone.description}</p>
              </CardContent>
            </Card>
          )}

          {results.readability && (
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Readability Score</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="space-y-2">
                  <div className="flex justify-between text-sm">
                    <span>Score: {results.readability.score}/10</span>
                    <span className="text-muted-foreground">{results.readability.gradeLevel}</span>
                  </div>
                  <Progress value={results.readability.score * 10} />
                </div>
                {results.readability.tips?.length > 0 && (
                  <ul className="list-disc list-inside space-y-1 text-sm text-muted-foreground">
                    {results.readability.tips.map((tip, idx) => (
                      <li key={idx}>{tip}</li>
                    ))}
                  </ul>
                )}
              </CardContent>
            </Card>
          )}

          {results.suggestions?.length > 0 && (
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Writing Suggestions</CardTitle>
              </CardHeader>
              <CardContent>
                <ul className="space-y-2">
                  {results.suggestions.map((suggestion, idx) => (
                    <li key={idx} className="flex items-start gap-2">
                      <CheckCircle2 className="h-5 w-5 text-primary mt-0.5 flex-shrink-0" />
                      <span className="text-sm">{suggestion}</span>
                    </li>
                  ))}
                </ul>
              </CardContent>
            </Card>
          )}
        </div>
      )}
    </div>
  )
}