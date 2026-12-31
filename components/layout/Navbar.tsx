"use client"

import { signOut } from "next-auth/react"
import { usePathname } from "next/navigation"
import { LogOut as LogOutIcon } from "lucide-react"
import Link from "next/link"
import { Menu } from "lucide-react"

const PAGE_LABELS: Record<string, string> = {
  "/": "Dashboard",
  "/goals": "Goals",
  "/journal": "Journal",
  "/exercise": "Exercise",
  "/tasks": "Tasks",
  "/calendar": "Calendar",
  "/attendance": "Attendance",
  "/notifications": "Notifications",
  "/settings": "Settings",
}

function pageLabel(pathname: string): string {
  if (PAGE_LABELS[pathname]) return PAGE_LABELS[pathname]
  const segment = pathname.split("/").filter(Boolean).pop() ?? "Dashboard"
  return segment
    .split("-")
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(" ")
}

interface NavbarProps {
  session: any
  toggleMobile: () => void
}

export function Navbar({ session, toggleMobile }: NavbarProps) {
  const pathname = usePathname()
  const user = session?.user

  const month = new Date().toLocaleDateString(undefined, { month: "long" })

  return (
    <header className="h-16 border-b border-theme-border bg-theme-bg-secondary/80 backdrop-blur-sm flex items-center justify-between px-4 z-20">
      <div className="flex items-center gap-4">
        <button
          onClick={toggleMobile}
          className="lg:hidden rounded-lg p-2 hover:bg-theme-border focus:outline-none transition-colors text-theme-text"
          aria-label="Open menu"
        >
          <Menu size={20} />
        </button>
        <span className="text-xs font-medium text-theme-text-muted capitalize">
          {month}
        </span>
        <span className="w-px h-3 bg-theme-border mx-1"></span>
        <span className="text-sm font-medium text-theme-text capitalize">
          {pageLabel(pathname)}
        </span>
      </div>

      <div className="flex items-center gap-3">
        {user && (
          <>
            <button
              onClick={() => void signOut({ callbackUrl: "/auth/signin" })}
              className="flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-medium text-theme-text-muted hover:bg-theme-border transition-colors border border-theme-border"
            >
              <LogOutIcon size={14} />
              <span>Sign out</span>
            </button>
            <Link
              href="/settings"
              className="flex items-center gap-2 ml-2"
            >
              <span className="text-sm font-medium text-theme-text hover:underline">
                {user?.name ?? user?.email ?? "Guest"}
              </span>
              {user?.image ? (
                <img
                  src={user.image}
                  alt="Avatar"
                  className="h-8 w-8 rounded-full object-cover border border-theme-border"
                />
              ) : (
                <div className="h-8 w-8 rounded-full bg-theme-primary flex items-center justify-center text-[10px] font-bold text-white shadow-sm">
                  {(user?.name ?? user?.email ?? "U").charAt(0).toUpperCase()}
                </div>
              )}
            </Link>
          </>
        )}
      </div>
    </header>
  )
}
