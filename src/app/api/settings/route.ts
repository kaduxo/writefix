import { NextRequest, NextResponse } from "next/server"
import { z } from "zod"
import { prisma } from "@/lib/prisma"
import { getOrCreateSettings, sanitizeSettings } from "@/lib/settings"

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

    // Don't overwrite API keys when masked placeholder is sent
    if (validated.openaiApiKey === "••••••••") delete updateData.openaiApiKey
    if (validated.geminiApiKey === "••••••••") delete updateData.geminiApiKey
    if (validated.anthropicApiKey === "••••••••") delete updateData.anthropicApiKey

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