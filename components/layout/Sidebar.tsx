"use client"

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
} from "lucide-react"

const navItems = [
  { name: "Dashboard", href: "/", icon: LayoutDashboard },
  { name: "Goals", href: "/goals", icon: CheckCircle },
  { name: "Exercise", href: "/exercise", icon: Dumbbell },
  { name: "Tasks", href: "/tasks", icon: List },
  { name: "Calendar", href: "/calendar", icon: Calendar },
  { name: "Attendance", href: "/attendance", icon: GraduationCap },
  { name: "Notifications", href: "/notifications", icon: Bell },
  { name: "Settings", href: "/settings", icon: Settings },
]

export function Sidebar() {
  const [collapsed, setCollapsed] = useState(false)
  const pathname = usePathname()

  // Listen for toggle events from the Navbar hamburger
  useEffect(() => {
    const handleToggle = () => setCollapsed((c) => !c)
    const handleClose = () => setCollapsed(true)
    window.addEventListener("toggleSidebar", handleToggle)
    window.addEventListener("closeSidebar", handleClose)
    return () => {
      window.removeEventListener("toggleSidebar", handleToggle)
      window.removeEventListener("closeSidebar", handleClose)
    }
  }, [])

  const handleNavClick = () => {
    // Collapse sidebar on nav click (especially important on mobile)
    setCollapsed(true)
  }

  return (
    <>
      {/* Mobile overlay backdrop */}
      {!collapsed && (
        <div
          className="fixed inset-0 z-10 bg-black/20 md:hidden"
          onClick={() => setCollapsed(true)}
          aria-hidden="true"
        />
      )}

      <aside
        className={`fixed left-0 top-0 h-full border-r border-theme-border bg-theme-bg-secondary text-theme-text transition-all duration-300 z-20 ${
          collapsed ? "w-16 -translate-y-0" : "w-64"
        } md:translate-x-0`}
      >
        <div className="flex h-16 items-center justify-between px-4">
          {!collapsed && (
            <h1 className="text-lg font-bold tracking-tight">
              2027<span className="text-theme-accent">Planner</span>
            </h1>
          )}
          <button
            onClick={() => setCollapsed((c) => !c)}
            className="rounded-lg p-2 hover:bg-theme-border focus:outline-none"
            aria-label="Toggle sidebar"
          >
            {collapsed ? (
              <ChevronLeft size={20} />
            ) : (
              <Menu size={20} />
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
                onClick={handleNavClick}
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
            className="flex w-full items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium text-theme-text-muted hover:bg-theme-border transition-colors"
            onClick={() => {
              if (typeof window !== "undefined") {
                window.dispatchEvent(new CustomEvent("signout"))
              }
            }}
          >
            <LogOut size={18} className="shrink-0" />
            {!collapsed && "Sign out"}
          </button>
        </div>
      </aside>
    </>
  )
}