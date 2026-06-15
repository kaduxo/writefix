import { AnalyzeForm } from "@/components/analyze-form"
import { PageShell } from "@/components/page-shell"
import { getOrCreateSettings } from "@/lib/settings"

export default async function HomePage() {
  const settings = await getOrCreateSettings()

  return (
    <PageShell
      title="WriteFix"
      description="Self-hosted AI writing analyzer. Your text, your model, your machine."
    >
      <AnalyzeForm
        defaultIndustryMode={settings.defaultIndustryMode as "general" | "legal" | "marketing" | "academic"}
        privacyMode={settings.privacyMode}
      />
    </PageShell>
  )
}