"use client"

import { useEffect, useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Loader2, AlertCircle, CheckCircle2, Server, Cloud, Cpu } from "lucide-react"
import type { IndustryMode } from "@/lib/analysis/types"

interface SettingsData {
  activeProvider: string
  ollamaBaseUrl: string
  ollamaModel: string
  openaiBaseUrl: string | null
  openaiModel: string | null
  openaiApiKey: string | null
  hasOpenaiApiKey: boolean
  geminiApiKey: string | null
  hasGeminiApiKey: boolean
  geminiModel: string
  anthropicApiKey: string | null
  hasAnthropicApiKey: boolean
  anthropicModel: string
  privacyMode: boolean
  defaultIndustryMode: string
}

const providers = [
  { id: "ollama", label: "Ollama", icon: Cpu, description: "Fully local — text stays on your machine" },
  { id: "openai", label: "OpenAI-compatible", icon: Server, description: "LM Studio, vLLM, LocalAI, OpenRouter" },
  { id: "gemini", label: "Google Gemini", icon: Cloud, description: "Your own Gemini API key" },
  { id: "anthropic", label: "Anthropic", icon: Cloud, description: "Your own Claude API key" },
]

export function ProviderSettingsForm() {
  const [settings, setSettings] = useState<SettingsData | null>(null)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [testing, setTesting] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [success, setSuccess] = useState<string | null>(null)
  const [testResult, setTestResult] = useState<{ ok: boolean; message: string } | null>(null)

  useEffect(() => {
    fetch("/api/settings")
      .then((r) => r.json())
      .then(setSettings)
      .catch(() => setError("Failed to load settings"))
      .finally(() => setLoading(false))
  }, [])

  const update = (patch: Partial<SettingsData>) => {
    if (!settings) return
    setSettings({ ...settings, ...patch })
  }

  const handleSave = async () => {
    if (!settings) return
    setSaving(true)
    setError(null)
    setSuccess(null)

    try {
      const response = await fetch("/api/settings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(settings),
      })
      const data = await response.json()
      if (!response.ok) throw new Error(data.error || "Failed to save")
      setSettings(data)
      setSuccess("Settings saved successfully")
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to save settings")
    } finally {
      setSaving(false)
    }
  }

  const handleTest = async () => {
    if (!settings) return
    setTesting(true)
    setTestResult(null)
    try {
      // Save current settings first so the test uses latest values
      const saveRes = await fetch("/api/settings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(settings),
      })
      const saved = await saveRes.json()
      if (!saveRes.ok) throw new Error(saved.error || "Failed to save settings before test")
      setSettings(saved)

      const response = await fetch("/api/providers/test", { method: "POST" })
      const data = await response.json()
      setTestResult({ ok: data.ok, message: data.message })
    } catch (err) {
      setTestResult({
        ok: false,
        message: err instanceof Error ? err.message : "Connection test failed",
      })
    } finally {
      setTesting(false)
    }
  }

  if (loading || !settings) {
    return (
      <div className="flex items-center justify-center py-12">
        <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>AI Provider</CardTitle>
          <CardDescription>Choose where WriteFix sends your text for analysis</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid sm:grid-cols-2 gap-3">
            {providers.map(({ id, label, icon: Icon, description }) => (
              <button
                key={id}
                type="button"
                onClick={() => update({ activeProvider: id })}
                className={`text-left p-4 rounded-lg border-2 transition-colors ${
                  settings.activeProvider === id
                    ? "border-primary bg-primary/5"
                    : "border-border hover:border-primary/50"
                }`}
              >
                <div className="flex items-center gap-2 mb-1">
                  <Icon className="h-4 w-4" />
                  <span className="font-medium">{label}</span>
                </div>
                <p className="text-xs text-muted-foreground">{description}</p>
              </button>
            ))}
          </div>

          {settings.activeProvider === "ollama" && (
            <div className="space-y-3 pt-2">
              <div className="space-y-2">
                <Label>Ollama Base URL</Label>
                <Input
                  value={settings.ollamaBaseUrl}
                  onChange={(e) => update({ ollamaBaseUrl: e.target.value })}
                  placeholder="http://localhost:11434"
                />
              </div>
              <div className="space-y-2">
                <Label>Model Name</Label>
                <Input
                  value={settings.ollamaModel}
                  onChange={(e) => update({ ollamaModel: e.target.value })}
                  placeholder="llama3.2"
                />
                <p className="text-xs text-muted-foreground">Run: ollama pull {settings.ollamaModel}</p>
              </div>
            </div>
          )}

          {settings.activeProvider === "openai" && (
            <div className="space-y-3 pt-2">
              <div className="space-y-2">
                <Label>API Base URL</Label>
                <Input
                  value={settings.openaiBaseUrl || ""}
                  onChange={(e) => update({ openaiBaseUrl: e.target.value })}
                  placeholder="http://localhost:1234/v1"
                />
              </div>
              <div className="space-y-2">
                <Label>Model Name</Label>
                <Input
                  value={settings.openaiModel || ""}
                  onChange={(e) => update({ openaiModel: e.target.value })}
                  placeholder="local-model"
                />
              </div>
              <div className="space-y-2">
                <Label>API Key (optional for local servers)</Label>
                <Input
                  type="password"
                  value={settings.openaiApiKey || ""}
                  onChange={(e) => update({ openaiApiKey: e.target.value })}
                  placeholder={settings.hasOpenaiApiKey ? "••••••••" : "not-needed"}
                />
              </div>
            </div>
          )}

          {settings.activeProvider === "gemini" && (
            <div className="space-y-3 pt-2">
              <div className="space-y-2">
                <Label>Gemini API Key</Label>
                <Input
                  type="password"
                  value={settings.geminiApiKey || ""}
                  onChange={(e) => update({ geminiApiKey: e.target.value })}
                  placeholder={settings.hasGeminiApiKey ? "••••••••" : "AIza..."}
                />
              </div>
              <div className="space-y-2">
                <Label>Model</Label>
                <Input
                  value={settings.geminiModel}
                  onChange={(e) => update({ geminiModel: e.target.value })}
                  placeholder="gemini-2.0-flash"
                />
              </div>
            </div>
          )}

          {settings.activeProvider === "anthropic" && (
            <div className="space-y-3 pt-2">
              <div className="space-y-2">
                <Label>Anthropic API Key</Label>
                <Input
                  type="password"
                  value={settings.anthropicApiKey || ""}
                  onChange={(e) => update({ anthropicApiKey: e.target.value })}
                  placeholder={settings.hasAnthropicApiKey ? "••••••••" : "sk-ant-..."}
                />
              </div>
              <div className="space-y-2">
                <Label>Model</Label>
                <Input
                  value={settings.anthropicModel}
                  onChange={(e) => update({ anthropicModel: e.target.value })}
                  placeholder="claude-3-5-haiku-20241022"
                />
              </div>
            </div>
          )}

          <div className="flex flex-col sm:flex-row gap-2 pt-2">
            <Button onClick={handleSave} disabled={saving} className="w-full sm:w-auto touch-manipulation">
              {saving ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
              Save Settings
            </Button>
            <Button onClick={handleTest} variant="outline" disabled={testing} className="w-full sm:w-auto touch-manipulation">
              {testing ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
              Test Connection
            </Button>
          </div>

          {testResult && (
            <Alert variant={testResult.ok ? "default" : "destructive"}>
              {testResult.ok ? <CheckCircle2 className="h-4 w-4" /> : <AlertCircle className="h-4 w-4" />}
              <AlertDescription>{testResult.message}</AlertDescription>
            </Alert>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Privacy & Defaults</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <label className="flex items-center gap-3 cursor-pointer">
            <input
              type="checkbox"
              checked={settings.privacyMode}
              onChange={(e) => update({ privacyMode: e.target.checked })}
              className="h-4 w-4"
            />
            <div>
              <p className="font-medium text-sm">Privacy mode</p>
              <p className="text-xs text-muted-foreground">Do not save analyses to local history</p>
            </div>
          </label>

          <div className="space-y-2">
            <Label>Default industry mode</Label>
            <div className="grid grid-cols-2 sm:flex sm:flex-wrap gap-2">
              {(["general", "legal", "marketing", "academic"] as IndustryMode[]).map((mode) => (
                <Button
                  key={mode}
                  type="button"
                  variant={settings.defaultIndustryMode === mode ? "default" : "outline"}
                  size="sm"
                  className="w-full sm:w-auto touch-manipulation"
                  onClick={() => update({ defaultIndustryMode: mode })}
                >
                  {mode.charAt(0).toUpperCase() + mode.slice(1)}
                </Button>
              ))}
            </div>
          </div>

          <Button onClick={handleSave} disabled={saving} className="mt-2 w-full sm:w-auto touch-manipulation">
            {saving ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
            Save Privacy Settings
          </Button>
        </CardContent>
      </Card>

      {error && (
        <Alert variant="destructive">
          <AlertCircle className="h-4 w-4" />
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      )}
      {success && (
        <Alert className="border-green-500">
          <CheckCircle2 className="h-4 w-4 text-green-600" />
          <AlertDescription>{success}</AlertDescription>
        </Alert>
      )}
    </div>
  )
}