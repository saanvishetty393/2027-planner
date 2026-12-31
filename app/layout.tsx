"use client"

import type { Metadata } from "next"
import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import "@/app/globals.css"
import { Providers } from "@/components/providers"
import { Sidebar } from "@/components/layout/Sidebar"
import { Navbar } from "@/components/layout/Navbar"
import { ToastContainer } from "@/components/ui/toast"
import { useState } from "react"

export const metadata: Metadata = {
  title: "SASH's PA",
  description: "Your interactive life planner — goals, exercise, tasks, calendar, attendance.",
}

export default async function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const session = await getServerSession(authOptions)
  const [mobileOpen, setMobileOpen] = useState(false)

  return (
    <html lang="en" className="h-full">
      <body className="h-full antialiased">
        <Providers session={session}>
          <div className="flex h-screen h-full relative">
            <Sidebar mobileOpen={mobileOpen} setMobileOpen={setMobileOpen} />
            <div className="flex-1 flex flex-col lg:pl-[var(--sidebar-width)] pl-4 md:pl-8">
              <Navbar session={session} toggleMobile={() => setMobileOpen((o) => !o)} />
              <main className="flex-1 overflow-y-auto bg-theme-bg p-4 md:p-6 min-h-0">
                {children}
              </main>
            </div>
          </div>
        </Providers>
        <ToastContainer />
      </body>
    </html>
  )
}
