import { AppNav } from "@/components/app-nav"
import { getActiveModelName, getOrCreateSettings, getProviderLabel } from "@/lib/settings"

export async function PageShell({
  children,
  title,
  description,
  maxWidth = "max-w-4xl",
}: {
  children: React.ReactNode
  title: string
  description?: string
  maxWidth?: string
}) {
  const settings = await getOrCreateSettings()

  return (
    <div className="min-h-screen bg-gradient-to-br from-zinc-50 to-zinc-100 dark:from-zinc-950 dark:to-zinc-900">
      <AppNav
        providerLabel={getProviderLabel(settings.activeProvider)}
        modelName={getActiveModelName(settings)}
      />
      <main className={`container mx-auto px-4 sm:px-6 py-6 sm:py-8 ${maxWidth}`}>
        <header className="mb-6 sm:mb-8">
          <h1 className="text-2xl sm:text-3xl font-bold mb-1 sm:mb-2">{title}</h1>
          {description && (
            <p className="text-sm sm:text-base text-muted-foreground">{description}</p>
          )}
        </header>
        {children}
      </main>
      <footer className="border-t mt-12 sm:mt-20 py-6 sm:py-8 pb-safe">
        <div className="container mx-auto px-4 text-center text-xs sm:text-sm text-muted-foreground">
          <p>WriteFix — open source. AI-assisted analysis. Always verify important content.</p>
        </div>
      </footer>
    </div>
  )
}