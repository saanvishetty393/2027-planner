"use client"

import { signOut } from "next-auth/react"
import { usePathname, useRouter } from "next/navigation"
import {
  ChevronRight,
  Image as ImageIcon,
} from "lucide-react"
import Link from "next/link"
import { useEffect } from "react"
import { applyThemeToDOM, getCurrentMonthTheme } from "@/lib/theme"

export function Navbar({ session }: { session: any }) {
  const pathname = usePathname()
  const router = useRouter()
  const user = session?.user

  const monthNames = [
    "Jan", "Feb", "Mar", "Apr", "May", "Jun",
    "Jul", "Aug", "Sep", "Oct", "Nov", "Dec",
  ]
  const currentMonth = monthNames[new Date().getMonth()]
  const currentTheme = getCurrentMonthTheme()

  // Apply current month's theme automatically on mount
  useEffect(() => {
    applyThemeToDOM(currentTheme)
  }, [])

  return (
    <header className="h-16 border-b border-theme-border bg-theme-bg-secondary/80 backdrop-blur flex items-center justify-between px-6 z-10">
      <div className="flex items-center gap-4">
        <button
          className="md:hidden rounded-lg p-2 hover:bg-theme-border focus:outline-none"
          aria-label="Open menu"
        >
          <span className="w-5 h-0.5 bg-theme-text mb-1.5 block"></span>
          <span className="w-5 h-0.5 bg-theme-text mb-1.5 block"></span>
          <span className="w-5 h-0.5 bg-theme-text block"></span>
        </button>
        <div className="hidden md:flex items-center gap-2 text-xs text-theme-text-muted">
          <span className="flex items-center gap-1">
            <ImageIcon size={14} />
            <span>{currentMonth}</span>
          </span>
          <span className="text-lg">{currentTheme.element}</span>
          <ChevronRight size={14} />
          <span className="capitalize">{pathname.replace("/", "").replace(/-/g, " ") || "Dashboard"}</span>
        </div>
      </div>

      <div className="flex items-center gap-3">
        <button
          onClick={() => void signOut({ callbackUrl: "/auth/signin" })}
          className="hidden md:flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-medium text-theme-text-muted hover:bg-theme-border transition-colors border border-theme-border"
        >
          <LogOutIcon size={16} /> Sign out
        </button>
        <div className="flex items-center gap-2 ml-2">
          <span className="hidden sm:block text-sm text-theme-text-muted">
            {user?.name ?? user?.email ?? "Guest"}
          </span>
          <div className="h-8 w-8 rounded-full bg-theme-primary flex items-center justify-center text-[10px] font-bold text-white shadow-md">
            {(user?.name ?? user?.email ?? "U").charAt(0).toUpperCase()}
          </div>
        </div>
      </div>
    </header>
  )
}

function LogOutIcon({ size }: { size: number }) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
      <polyline points="16 17 21 12 16 7" />
      <line x1="21" y1="12" x2="9" y2="12" />
    </svg>
  )
}
