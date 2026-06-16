import { NextResponse } from "next/server"
import { resolveProvider } from "@/lib/providers/registry"
import { getOrCreateSettings } from "@/lib/settings"
import { clientErrorMessage, redactSecrets } from "@/lib/safe-error"

export async function POST() {
  try {
    const settings = await getOrCreateSettings()
    const provider = resolveProvider(settings)
    const result = await provider.testConnection()
    return NextResponse.json({
      ok: result.ok,
      message: clientErrorMessage(new Error(result.message), "Connection test failed"),
      provider: provider.id,
      model: provider.modelName,
    })
  } catch (error) {
    console.error("Provider test error:", error instanceof Error ? redactSecrets(error.message) : error)
    return NextResponse.json(
      {
        ok: false,
        message: clientErrorMessage(error, "Connection test failed"),
      },
      { status: 500 }
    )
  }
}