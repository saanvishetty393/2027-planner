"use client"

import { useState } from "react"
import { Sidebar } from "@/components/layout/Sidebar"
import { Navbar } from "@/components/layout/Navbar"

interface MobileLayoutProps {
  children: React.ReactNode
  session: any
}

export function MobileLayout({ children, session }: MobileLayoutProps) {
  const [mobileOpen, setMobileOpen] = useState(false)

  return (
    <div className="flex h-screen h-full relative">
      <Sidebar mobileOpen={mobileOpen} setMobileOpen={setMobileOpen} />
      <div className="flex-1 flex flex-col lg:pl-[var(--sidebar-width)] pl-4 md:pl-8">
        <Navbar session={session} toggleMobile={() => setMobileOpen((o) => !o)} />
        <main className="flex-1 overflow-y-auto bg-theme-bg p-4 md:p-6 min-h-0">
          {children}
        </main>
      </div>
    </div>
  )
}
