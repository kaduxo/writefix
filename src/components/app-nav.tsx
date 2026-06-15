"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { History, Settings, PenLine, Menu, X, Moon, Sun } from "lucide-react"
import { useTheme } from "next-themes"
import { Logo } from "./logo"
import { ThemeToggle } from "./theme-toggle"
import { Button } from "./ui/button"
import { cn } from "@/lib/utils"

const links = [
  { href: "/", label: "Analyze", icon: PenLine },
  { href: "/history", label: "History", icon: History },
  { href: "/settings", label: "Settings", icon: Settings },
]

export function AppNav({ providerLabel, modelName }: { providerLabel?: string; modelName?: string }) {
  const pathname = usePathname()
  const { theme, setTheme } = useTheme()
  const [menuOpen, setMenuOpen] = useState(false)
  const [mounted, setMounted] = useState(false)

  useEffect(() => setMounted(true), [])

  useEffect(() => {
    setMenuOpen(false)
  }, [pathname])

  useEffect(() => {
    document.body.style.overflow = menuOpen ? "hidden" : ""
    return () => {
      document.body.style.overflow = ""
    }
  }, [menuOpen])

  return (
    <>
      <nav className="border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60 sticky top-0 z-50">
        <div className="container mx-auto px-4 py-3 sm:py-4 flex justify-between items-center gap-3">
          <Logo />

          {/* Desktop navigation */}
          <div className="hidden md:flex items-center gap-2">
            {providerLabel && modelName && (
              <span className="text-xs text-muted-foreground border rounded-full px-3 py-1 max-w-[200px] truncate">
                {providerLabel} · {modelName}
              </span>
            )}
            {links.map(({ href, label, icon: Icon }) => (
              <Link key={href} href={href}>
                <Button
                  variant={pathname === href ? "default" : "ghost"}
                  size="sm"
                  className="gap-2"
                >
                  <Icon className="h-4 w-4" />
                  {label}
                </Button>
              </Link>
            ))}
            <ThemeToggle />
          </div>

          {/* Mobile: theme toggle + hamburger */}
          <div className="flex md:hidden items-center gap-1">
            <ThemeToggle />
            <Button
              variant="ghost"
              size="icon"
              className="h-10 w-10"
              onClick={() => setMenuOpen((open) => !open)}
              aria-label={menuOpen ? "Close menu" : "Open menu"}
              aria-expanded={menuOpen}
            >
              {menuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </Button>
          </div>
        </div>

        {/* Mobile provider badge below header */}
        {providerLabel && modelName && (
          <div className="md:hidden border-t px-4 py-2">
            <p className="text-xs text-muted-foreground truncate text-center">
              {providerLabel} · {modelName}
            </p>
          </div>
        )}
      </nav>

      {/* Mobile menu overlay */}
      {menuOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/50 md:hidden"
          onClick={() => setMenuOpen(false)}
          aria-hidden="true"
        />
      )}

      {/* Mobile slide-in drawer */}
      <div
        className={cn(
          "fixed top-0 right-0 z-50 h-full w-[min(100vw-3rem,280px)] bg-background border-l shadow-xl transition-transform duration-300 ease-in-out md:hidden",
          menuOpen ? "translate-x-0" : "translate-x-full pointer-events-none"
        )}
        role="dialog"
        aria-modal="true"
        aria-label="Navigation menu"
      >
        <div className="flex flex-col h-full">
          <div className="flex items-center justify-between px-4 py-4 border-b">
            <span className="font-semibold text-sm">Menu</span>
            <Button
              variant="ghost"
              size="icon"
              className="h-9 w-9"
              onClick={() => setMenuOpen(false)}
              aria-label="Close menu"
            >
              <X className="h-5 w-5" />
            </Button>
          </div>

          <nav className="flex-1 p-3 space-y-1">
            {links.map(({ href, label, icon: Icon }) => (
              <Link key={href} href={href} onClick={() => setMenuOpen(false)}>
                <Button
                  variant={pathname === href ? "default" : "ghost"}
                  className="w-full justify-start gap-3 h-12 text-base"
                >
                  <Icon className="h-5 w-5" />
                  {label}
                </Button>
              </Link>
            ))}
          </nav>

          <div className="p-4 border-t space-y-3">
            {providerLabel && modelName && (
              <div className="rounded-lg bg-muted/50 px-3 py-2">
                <p className="text-xs font-medium text-muted-foreground mb-0.5">Active provider</p>
                <p className="text-sm truncate">
                  {providerLabel} · {modelName}
                </p>
              </div>
            )}
            {mounted && (
              <Button
                variant="outline"
                className="w-full justify-start gap-3"
                onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
              >
                {theme === "dark" ? (
                  <>
                    <Sun className="h-4 w-4" />
                    Light mode
                  </>
                ) : (
                  <>
                    <Moon className="h-4 w-4" />
                    Dark mode
                  </>
                )}
              </Button>
            )}
          </div>
        </div>
      </div>
    </>
  )
}