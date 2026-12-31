import type { Metadata } from "next"
import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import "@/app/globals.css"
import { Providers } from "@/components/providers"
import { MobileLayout } from "@/components/layout/MobileLayout"
import { ToastContainer } from "@/components/ui/toast"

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

  return (
    <html lang="en" className="h-full">
      <body className="h-full antialiased">
        <Providers session={session}>
          <MobileLayout session={session}>
            <div className="flex-1 flex flex-col">
              <main className="flex-1 overflow-y-auto bg-theme-bg p-4 md:p-6 min-h-0">
                {children}
              </main>
            </div>
          </MobileLayout>
        </Providers>
        <ToastContainer />
      </body>
    </html>
  )
}
