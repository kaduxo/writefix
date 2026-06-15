import { NextResponse } from "next/server"
import { resolveProvider } from "@/lib/providers/registry"
import { getOrCreateSettings } from "@/lib/settings"

export async function POST() {
  try {
    const settings = await getOrCreateSettings()
    const provider = resolveProvider(settings)
    const result = await provider.testConnection()
    return NextResponse.json({
      ...result,
      provider: provider.id,
      model: provider.modelName,
    })
  } catch (error) {
    return NextResponse.json(
      {
        ok: false,
        message: error instanceof Error ? error.message : "Connection test failed",
      },
      { status: 500 }
    )
  }
}