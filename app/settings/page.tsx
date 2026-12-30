"use client"

import { useSession } from "next-auth/react"
import { useEffect, useState } from "react"
import { Moon, Sun, Palette, ShieldCheck, Link2, RotateCcw } from "lucide-react"
import { getCurrentMonthTheme, applyThemeToDOM } from "@/lib/theme"
import { useToast } from "@/components/ui/toast"

const COLOR_KEY = "planner-custom-colors"

interface CustomColors {
  primary?: string
  accent?: string
  bg?: string
}

export default function SettingsPage() {
  const { data: session } = useSession()
  const [darkMode, setDarkMode] = useState(false)
  const [customColors, setCustomColors] = useState<CustomColors>({})
  const { success } = useToast()

  useEffect(() => {
    const stored = localStorage.getItem("planner-dark-mode")
    if (stored !== null) {
      const next = stored === "true"
      setDarkMode(next)
      updateDarkMode(next)
    } else {
      const prefersDark = window.matchMedia(
        "(prefers-color-scheme: dark)"
      ).matches
      setDarkMode(prefersDark)
      updateDarkMode(prefersDark)
    }
  }, [])

  // Apply saved custom colors on mount (after monthly theme is applied by Providers)
  useEffect(() => {
    const saved = localStorage.getItem(COLOR_KEY)
    if (saved) {
      try {
        const colors = JSON.parse(saved) as CustomColors
        setCustomColors(colors)
        applyCustomColors(colors)
      } catch {
        // ignore bad saved data
      }
    }
  }, [])

  const toggleDarkMode = () => {
    const next = !darkMode
    setDarkMode(next)
    updateDarkMode(next)
    localStorage.setItem("planner-dark-mode", String(next))
    success(
      next ? "Dark mode enabled" : "Light mode enabled",
      "Appearance preference saved"
    )
  }

  const updateDarkMode = (on: boolean) => {
    const root = document.documentElement
    if (on) {
      root.classList.add("dark")
    } else {
      root.classList.remove("dark")
    }
    // Re-apply theme colors so dark mode actually changes surface colors
    // (inline theme colors override the .dark CSS class, so we must re-apply)
    applyThemeToDOM(getCurrentMonthTheme(), on)
  }

  const applyCustomColors = (colors: CustomColors) => {
    const root = document.documentElement
    if (colors.primary) root.style.setProperty("--theme-primary", colors.primary)
    if (colors.accent) root.style.setProperty("--theme-accent", colors.accent)
    if (colors.bg) root.style.setProperty("--theme-bg", colors.bg)
  }

  const handleColorChange = (key: keyof CustomColors, value: string) => {
    const next = { ...customColors, [key]: value }
    setCustomColors(next)
    localStorage.setItem(COLOR_KEY, JSON.stringify(next))
    applyCustomColors(next)
    success("Color updated", `${key} changed to ${value}`)
  }

  const resetColors = () => {
    setCustomColors({})
    localStorage.removeItem(COLOR_KEY)
    const root = document.documentElement
    root.style.removeProperty("--theme-primary")
    root.style.removeProperty("--theme-accent")
    root.style.removeProperty("--theme-bg")
    // Re-apply monthly theme defaults
    applyThemeToDOM(getCurrentMonthTheme())
    success("Colors reset", "Back to monthly theme defaults")
  }

  const theme = getCurrentMonthTheme()

  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <h1 className="text-3xl font-bold text-theme-text">Settings</h1>
        <p className="text-theme-text-muted">
          Manage your 2027 Planner preferences and account.
        </p>
      </div>

      <div className="glass-card p-5 rounded-xl border border-theme-border">
        <h2 className="text-lg font-bold text-theme-text mb-4">Appearance</h2>
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-theme-primary/10 flex items-center justify-center text-theme-primary">
              {darkMode ? <Moon size={20} /> : <Sun size={20} />}
            </div>
            <div>
              <p className="font-medium text-theme-text">Dark mode</p>
              <p className="text-xs text-theme-text-muted">
                Switch between light and dark themes
              </p>
            </div>
          </div>
          <button
            onClick={toggleDarkMode}
            className="relative w-14 h-7 rounded-full bg-theme-border transition-colors focus:outline-none focus:ring-2 focus:ring-theme-accent"
          >
            <span
              className={`absolute top-1 left-1 w-5 h-5 rounded-full bg-white transition-transform ${
                darkMode ? "translate-x-7" : "translate-x-1"
              }`}
            />
          </button>
        </div>

        {/* Custom color picker */}
        <div className="mb-6">
          <div className="flex items-center gap-3 mb-2">
            <Palette size={20} className="text-theme-text-muted" />
            <span className="font-medium text-theme-text">Custom colors</span>
          </div>
          <p className="text-sm text-theme-text-muted mb-4">
            Override the monthly theme colors with your own. These override the
            current month's palette.
          </p>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div>
              <label className="input-label">Primary</label>
              <input
                type="color"
                value={customColors.primary || theme.colors.primary}
                onChange={(e) => handleColorChange("primary", e.target.value)}
                className="w-full h-10 rounded-lg border-none bg-transparent cursor-pointer"
              />
            </div>
            <div>
              <label className="input-label">Accent</label>
              <input
                type="color"
                value={customColors.accent || theme.colors.accent}
                onChange={(e) => handleColorChange("accent", e.target.value)}
                className="w-full h-10 rounded-lg border-none bg-transparent cursor-pointer"
              />
            </div>
            <div>
              <label className="input-label">Background</label>
              <input
                type="color"
                value={customColors.bg || theme.colors.bg}
                onChange={(e) => handleColorChange("bg", e.target.value)}
                className="w-full h-10 rounded-lg border-none bg-transparent cursor-pointer"
              />
            </div>
            <div className="flex items-end">
              <button
                onClick={resetColors}
                className="btn-ghost px-3 py-2 text-sm border text-theme-text-muted"
              >
                Reset
              </button>
            </div>
          </div>
        </div>

        <div className="mb-6">
          <div className="flex items-center gap-3 mb-2">
            <Palette size={20} className="text-theme-text-muted" />
            <span className="font-medium text-theme-text">Monthly theme</span>
          </div>
          <p className="text-sm text-theme-text-muted mb-3">
            The app changes its aesthetic each month based on your sitcom/movie
            list.
          </p>
          <div className="flex items-center gap-3">
            <div className="text-2xl">{theme.element}</div>
            <div
              className="w-10 h-10 rounded-lg border border-theme-border"
              style={{ background: theme.colors.primary }}
            />
            <div>
              <p className="text-sm font-medium text-theme-text">
                {theme.name} — {theme.title}
              </p>
              <p className="text-xs text-theme-text-muted">
                {theme.aesthetic}
              </p>
            </div>
          </div>
          <p className="text-xs text-theme-text-muted mt-2 italic">
            To customize theme titles and colors: edit lib/theme.ts
            (MONTHLY_THEMES) with your 12 titles and colors.
          </p>
        </div>
      </div>

      <div className="glass-card p-5 rounded-xl border border-theme-border">
        <h2 className="text-lg font-bold text-theme-text mb-4">Account</h2>
        {session?.user ? (
          <div className="space-y-4">
            <div className="flex items-center gap-4">
              <div className="h-12 w-12 rounded-full bg-theme-primary flex items-center justify-center text-white font-bold text-xl">
                {(session.user.name ?? session.user.email ?? "U")
                  .charAt(0)
                  .toUpperCase()}
              </div>
              <div>
                <p className="font-medium text-theme-text">
                  {session.user.name}
                </p>
                <p className="text-sm text-theme-text-muted">
                  {session.user.email}
                </p>
              </div>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm text-theme-text-muted">
                Signed in with Google
              </span>
              <ShieldCheck size={18} className="text-theme-primary" />
            </div>
          </div>
        ) : (
          <p className="text-theme-text-muted">Not signed in.</p>
        )}
      </div>

      <div className="glass-card p-5 rounded-xl border border-theme-border">
        <h2 className="text-lg font-bold text-theme-text mb-4">Data &amp; Sync</h2>
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <RotateCcw size={20} className="text-theme-text-muted" />
              <div>
                <p className="font-medium text-theme-text">Backend sync</p>
                <p className="text-xs text-theme-text-muted">
                  Data stored in PostgreSQL + localStorage mirror
                </p>
              </div>
            </div>
            <span className="text-xs font-medium text-theme-primary">
              Online
            </span>
          </div>
          <div className="border-t border-theme-border pt-4">
            <p className="text-xs text-theme-text-muted">
              Export feature coming soon. For now, your data lives in the
              backend database and syncs to localStorage for offline use.
            </p>
          </div>
        </div>
      </div>

      <div className="text-xs text-theme-text-muted text-center mt-6">
        2027 Planner • Built with Next.js, Tailwind CSS, Prisma &amp; NextAuth
      </div>
    </div>
  )
}