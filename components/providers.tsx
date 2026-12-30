"use client"

import { SessionProvider } from "next-auth/react"
import { useEffect } from "react"
import { applyThemeToDOM, getCurrentMonthTheme } from "@/lib/theme"

export function Providers({ children, session }: { children: React.ReactNode; session: any }) {
  // Apply theme immediately on mount without delaying render
  useEffect(() => {
    applyThemeToDOM(getCurrentMonthTheme())
  }, [])

  return (
    <SessionProvider session={session}>
      {children}
    </SessionProvider>
  )
}