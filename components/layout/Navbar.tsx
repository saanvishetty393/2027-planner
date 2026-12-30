"use client"

import { signOut } from "next-auth/react"
import { usePathname } from "next/navigation"
import {
  Image as ImageIcon,
  LogOut as LogOutIcon,
} from "lucide-react"
import Link from "next/link"

export function Navbar({ session }: { session: any }) {
  const pathname = usePathname()
  const user = session?.user

  const monthNames = [
    "Jan", "Feb", "Mar", "Apr", "May", "Jun",
    "Jul", "Aug", "Sep", "Oct", "Nov", "Dec",
  ]
  const currentMonth = monthNames[new Date().getMonth()]

  return (
    <header className="h-16 border-b border-theme-border bg-theme-bg-secondary/80 backdrop-blur-sm flex items-center justify-between px-6 z-20">
      <div className="flex items-center gap-4">
        <button
          className="md:hidden rounded-lg p-2 hover:bg-theme-border focus:outline-none"
          aria-label="Open menu"
          onClick={() => window.dispatchEvent(new CustomEvent("toggleSidebar"))}
        >
          <span className="w-5 h-0.5 bg-theme-text mb-1.5 block"></span>
          <span className="w-5 h-0.5 bg-theme-text mb-1.5 block"></span>
          <span className="w-5 h-0.5 bg-theme-text block"></span>
        </button>
        <div className="hidden md:flex items-center gap-2 text-xs text-theme-text-muted">
          <span className="flex items-center gap-1">
            <ImageIcon size={14} />
            <span className="font-medium capitalize">{currentMonth}</span>
          </span>
          <span className="w-px h-3 bg-theme-border mx-1"></span>
          <span className="text-sm font-medium text-theme-text capitalize">
            {pathname.replace("/", "").replace(/-/g, " ") || "Dashboard"}
          </span>
        </div>
      </div>

      <div className="flex items-center gap-3">
        <button
          onClick={() => void signOut({ callbackUrl: "/auth/signin" })}
          className="hidden md:flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-medium text-theme-text-muted hover:bg-theme-border transition-colors border border-theme-border"
        >
          <LogOutIcon size={14} />
          <span>Sign out</span>
        </button>
        <div className="flex items-center gap-2 ml-2">
          <span className="hidden sm:block text-sm font-medium text-theme-text">
            {user?.name ?? user?.email ?? "Guest"}
          </span>
          <div className="h-8 w-8 rounded-full bg-theme-primary flex items-center justify-center text-[10px] font-bold text-white shadow-sm">
            {(user?.name ?? user?.email ?? "U").charAt(0).toUpperCase()}
          </div>
        </div>
      </div>
    </header>
  )
}