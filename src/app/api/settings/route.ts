import { NextRequest, NextResponse } from "next/server"
import { z } from "zod"
import { prisma } from "@/lib/prisma"
import { getOrCreateSettings, sanitizeSettings } from "@/lib/settings"

const MASKED_KEY = "••••••••"

function isMaskedKey(value: string | null | undefined): boolean {
  return value === MASKED_KEY
}

function normalizeApiKey(value: string | null | undefined): string | null | undefined {
  if (value === undefined) return undefined
  if (value === null) return null
  const trimmed = value.trim()
  if (!trimmed || isMaskedKey(trimmed)) return undefined
  return trimmed
}

const settingsSchema = z.object({
  activeProvider: z.enum(["ollama", "openai", "gemini", "anthropic"]).optional(),
  ollamaBaseUrl: z.string().min(1).optional(),
  ollamaModel: z.string().min(1).optional(),
  openaiBaseUrl: z.string().optional().nullable(),
  openaiModel: z.string().optional().nullable(),
  openaiApiKey: z.string().optional().nullable(),
  geminiApiKey: z.string().optional().nullable(),
  geminiModel: z.string().optional(),
  anthropicApiKey: z.string().optional().nullable(),
  anthropicModel: z.string().optional(),
  privacyMode: z.boolean().optional(),
  defaultIndustryMode: z.enum(["general", "legal", "marketing", "academic"]).optional(),
})

export async function GET() {
  const settings = await getOrCreateSettings()
  return NextResponse.json(sanitizeSettings(settings))
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json()
    const validated = settingsSchema.parse(body)
    await getOrCreateSettings()

    const updateData: Record<string, unknown> = { ...validated }

    const openaiApiKey = normalizeApiKey(validated.openaiApiKey)
    const geminiApiKey = normalizeApiKey(validated.geminiApiKey)
    const anthropicApiKey = normalizeApiKey(validated.anthropicApiKey)

    delete updateData.openaiApiKey
    delete updateData.geminiApiKey
    delete updateData.anthropicApiKey

    if (openaiApiKey !== undefined) updateData.openaiApiKey = openaiApiKey
    if (geminiApiKey !== undefined) updateData.geminiApiKey = geminiApiKey
    if (anthropicApiKey !== undefined) updateData.anthropicApiKey = anthropicApiKey

    const settings = await prisma.appSettings.update({
      where: { id: "default" },
      data: updateData,
    })

    return NextResponse.json(sanitizeSettings(settings))
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json({ error: error.errors[0].message }, { status: 400 })
    }
    console.error("Settings update error:", error)
    return NextResponse.json({ error: "Failed to update settings" }, { status: 500 })
  }
}