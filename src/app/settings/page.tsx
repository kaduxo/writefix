import { ProviderSettingsForm } from "@/components/provider-settings-form"
import { PageShell } from "@/components/page-shell"

export default function SettingsPage() {
  return (
    <PageShell
      title="Settings"
      description="Configure your AI provider and privacy preferences"
      maxWidth="max-w-3xl"
    >
      <ProviderSettingsForm />
    </PageShell>
  )
}