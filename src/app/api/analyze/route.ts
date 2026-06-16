import { NextRequest, NextResponse } from "next/server"
import { z } from "zod"
import { resolveProvider } from "@/lib/providers/registry"
import { prisma } from "@/lib/prisma"
import { getOrCreateSettings } from "@/lib/settings"
import { clientErrorMessage, redactSecrets } from "@/lib/safe-error"

const analyzeSchema = z.object({
  content: z
    .string()
    .min(10, "Content must be at least 10 characters")
    .max(5000, "Content must be less than 5000 characters"),
  industryMode: z.enum(["general", "legal", "marketing", "academic"]).optional().default("general"),
})

export async function POST(req: NextRequest) {
  try {
    const body = await req.json()
    const validatedData = analyzeSchema.parse(body)
    const settings = await getOrCreateSettings()
    const provider = resolveProvider(settings)

    const results = await provider.analyze(validatedData.content, validatedData.industryMode)

    if (!settings.privacyMode) {
      await prisma.analysis.create({
        data: {
          content: validatedData.content.substring(0, 1000),
          results: JSON.stringify(results),
          mode: validatedData.industryMode,
          provider: provider.id,
          model: provider.modelName,
        },
      })
    }

    return NextResponse.json({
      results,
      provider: provider.id,
      model: provider.modelName,
      privacyMode: settings.privacyMode,
    })
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json({ error: error.errors[0].message }, { status: 400 })
    }

    console.error("Analysis error:", error instanceof Error ? redactSecrets(error.message) : error)
    return NextResponse.json(
      { error: clientErrorMessage(error, "Failed to analyze writing") },
      { status: 500 }
    )
  }
}