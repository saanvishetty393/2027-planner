"use client"

import { SessionProvider } from "next-auth/react"
import { useEffect } from "react"
import { applyThemeToDOM, getCurrentMonthTheme } from "@/lib/theme"

export function Providers({ children, session }: { children: React.ReactNode; session: any }) {
  // Apply theme immediately on mount, respecting saved dark mode preference
  useEffect(() => {
    const stored = localStorage.getItem("planner-dark-mode")
    const darkMode = stored !== null ? stored === "true" : undefined
    applyThemeToDOM(getCurrentMonthTheme(), darkMode)
  }, [])

  return (
    <SessionProvider session={session}>
      {children}
    </SessionProvider>
  )
}