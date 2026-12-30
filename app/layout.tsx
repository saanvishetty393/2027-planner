import type { Metadata } from "next"
import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import "@/app/globals.css"
import { Providers } from "@/components/providers"
import { Sidebar } from "@/components/layout/Sidebar"
import { Navbar } from "@/components/layout/Navbar"
import { ToastContainer } from "@/components/ui/toast"

export const metadata: Metadata = {
  title: "2027 Planner",
  description: "Your interactive 2027 life planner — goals, exercise, tasks, calendar, attendance.",
}

export default async function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const session = await getServerSession(authOptions)

  return (
    <html lang="en" className="h-full">
      <body className="h-full antialiased">
        <Providers session={session}>
          <div className="flex h-screen h-full">
            <Sidebar />
            <div className="flex-1 flex flex-col lg:pl-[var(--sidebar-width)]">
              <Navbar session={session} />
              <main className="flex-1 overflow-y-auto bg-theme-bg p-6 md:p-8 min-h-0">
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
