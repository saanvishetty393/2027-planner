"use client"

import { signOut } from "next-auth/react"
import { useEffect, useState } from "react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import {
  LayoutDashboard,
  CheckCircle,
  Calendar,
  Dumbbell,
  List,
  GraduationCap,
  Bell,
  Settings,
  LogOut,
  Menu,
  ChevronLeft,
  BookOpen,
  Sun,
  Moon,
} from "lucide-react"

const navItems = [
  { name: "Dashboard", href: "/", icon: LayoutDashboard },
  { name: "Goals", href: "/goals", icon: CheckCircle },
  { name: "Journal", href: "/journal", icon: BookOpen },
  { name: "Exercise", href: "/exercise", icon: Dumbbell },
  { name: "Tasks", href: "/tasks", icon: List },
  { name: "Calendar", href: "/calendar", icon: Calendar },
  { name: "Attendance", href: "/attendance", icon: GraduationCap },
  { name: "Notifications", href: "/notifications", icon: Bell },
  { name: "Settings", href: "/settings", icon: Settings },
]

export function Sidebar() {
  const [collapsed, setCollapsed] = useState(false)
  const [dark, setDark] = useState(false)
  const pathname = usePathname()

  // Keep the main content's left padding in sync with the sidebar width so
  // no space is wasted whether the sidebar is open or collapsed.
  useEffect(() => {
    document.documentElement.style.setProperty(
      '--sidebar-width',
      collapsed ? '64px' : '256px'
    )
  }, [collapsed])

  // Apply saved theme preference (or system preference) on mount.
  useEffect(() => {
    const saved = localStorage.getItem("theme")
    const prefersDark = window.matchMedia("(prefers-color-scheme: dark)").matches
    const shouldBeDark = saved === "dark" || (!saved && prefersDark)
    setDark(shouldBeDark)
    if (shouldBeDark) {
      document.documentElement.classList.add("dark")
    } else {
      document.documentElement.classList.remove("dark")
    }
  }, [])

  const toggleTheme = () => {
    const next = !dark
    setDark(next)
    if (next) {
      document.documentElement.classList.add("dark")
      localStorage.setItem("theme", "dark")
    } else {
      document.documentElement.classList.remove("dark")
      localStorage.setItem("theme", "light")
    }
  }

  return (
    <aside
      className={`fixed left-0 top-0 h-full border-r border-theme-border bg-theme-bg-secondary text-theme-text z-20 transition-all duration-300 ${
        collapsed ? "w-16" : "w-64"
      }`}
    >
      <div className="flex h-16 items-center justify-between px-4">
        <div className="flex items-center gap-3">
          {!collapsed && (
            <h1 className="text-lg font-bold tracking-tight">
              2027<span className="text-theme-accent">Planner</span>
            </h1>
          )}
          <button
            onClick={toggleTheme}
            className="rounded-lg p-2 hover:bg-theme-border focus:outline-none transition-colors text-theme-text"
            aria-label={dark ? "Switch to light mode" : "Switch to dark mode"}
          >
            {dark ? <Sun size={20} /> : <Moon size={20} />}
          </button>
        </div>
        <button
          onClick={() => setCollapsed((c) => !c)}
          className={`rounded-lg p-2 hover:bg-theme-border focus:outline-none transition-colors text-theme-text ${collapsed ? "ml-2" : ""}`}
          aria-label={collapsed ? "Open sidebar" : "Close sidebar"}
        >
          {collapsed ? (
            <ChevronLeft size={20} />
          ) : (
            <>
              <span className="sr-only">Close sidebar</span>
              <Menu size={22} />
            </>
          )}
        </button>
      </div>

      <nav className="flex-1 py-4 space-y-1 px-2 overflow-y-auto">
        {navItems.map((item) => {
          const Icon = item.icon
          const isActive = pathname === item.href
          return (
            <Link
              key={item.name}
              href={item.href}
              className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all ${
                isActive
                  ? "bg-theme-accent/10 text-theme-primary border-r-2 border-theme-accent"
                  : "text-theme-text-muted hover:bg-theme-border hover:text-theme-text"
              }`}
            >
              <Icon size={18} className="shrink-0" />
              {!collapsed && item.name}
            </Link>
          )
        })}
      </nav>

      <div className="p-4 border-t border-theme-border">
        <button
          onClick={() => void signOut({ callbackUrl: "/auth/signin" })}
          className={`flex w-full items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium text-theme-text-muted hover:bg-theme-border transition-colors ${collapsed ? "justify-center" : ""}`}
        >
          <LogOut size={18} className="shrink-0" />
          {!collapsed && "Sign out"}
        </button>
      </div>
    </aside>
  )
}
