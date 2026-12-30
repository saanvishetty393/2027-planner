"use client"

import { SessionProvider } from "next-auth/react"
import { useEffect, useState } from "react"
import { getCurrentMonthTheme, applyThemeToDOM } from "@/lib/theme"

export function Providers({ children, session }: { children: React.ReactNode; session: any }) {
  const [mounted, setMounted] = useState(false)

  useEffect(() => {
    setMounted(true)
    applyThemeToDOM(getCurrentMonthTheme())
  }, [])

  if (!mounted) return <>{children}</>
  return (
    <SessionProvider session={session}>
      {children}
    </SessionProvider>
  )
}
