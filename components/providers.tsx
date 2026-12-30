"use client"

import { SessionProvider } from "next-auth/react"
import { useEffect } from "react"

export function Providers({ children, session }: { children: React.ReactNode; session: any }) {
  // Persist dark mode preference on the <html> element. Colors are fixed
  // white + teal (see app/globals.css), so there is no monthly theme to apply.
  useEffect(() => {
    const stored = localStorage.getItem("planner-dark-mode")
    const prefersDark = window.matchMedia("(prefers-color-scheme: dark)").matches
    const dark = stored !== null ? stored === "true" : prefersDark
    const root = document.documentElement
    if (dark) root.classList.add("dark")
    else root.classList.remove("dark")
    localStorage.setItem("planner-dark-mode", String(dark))
  }, [])

  return (
    <SessionProvider session={session}>
      {children}
    </SessionProvider>
  )
}
