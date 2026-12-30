import { getAuthSession } from "@/lib/auth"
import { prisma } from "@/lib/prisma"
import { getCurrentMonthTheme } from "@/lib/theme"
import Link from "next/link"
import {
  CheckCircle,
  Calendar,
  Dumbbell,
  List,
  AlertCircle,
  GraduationCap,
  Bell,
} from "lucide-react"

interface StatCard {
  title: string
  value: string | number
  icon: React.ElementType
  color: string
  href: string
}

export default async function DashboardPage() {
  const session = await getAuthSession()
  const theme = getCurrentMonthTheme()

  const userId = session?.user?.id

  const [goals, events, tasks, attendance] = await Promise.all([
    userId ? prisma.goal.findMany({ where: { userId } }) : [],
    userId
      ? prisma.event.findMany({
          where: { userId, startDateTime: { gte: new Date() } },
          orderBy: { startDateTime: "asc" },
          take: 5,
        })
      : [],
    userId
      ? prisma.dailyTask.findMany({
          where: {
            userId,
            date: { gte: new Date(new Date().setHours(0, 0, 0, 0)) },
          },
          orderBy: { date: "asc" },
          take: 5,
        })
      : [],
    userId ? prisma.attendance.findMany({ where: { userId } }) : [],
  ])

  const completedGoals = goals.filter((g) => g.completed).length
  const totalGoals = goals.length
  const lowAttendance = attendance.filter((a) => a.flagged)

  const statCards: StatCard[] = [
    {
      title: "Goals",
      value: `${completedGoals}/${totalGoals}`,
      icon: CheckCircle,
      color: "text-theme-primary",
      href: "/goals",
    },
    {
      title: "Upcoming Events",
      value: events.length,
      icon: Calendar,
      color: "text-theme-accent",
      href: "/calendar",
    },
    {
      title: "Today's Tasks",
      value: tasks.length,
      icon: List,
      color: "text-theme-secondary",
      href: "/tasks",
    },
    {
      title: "Attendance Flags",
      value: lowAttendance.length,
      icon: AlertCircle,
      color: lowAttendance.length ? "text-red-500" : "text-theme-secondary",
      href: "/attendance",
    },
  ]

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-theme-text">
            Dashboard
          </h1>
          <p className="text-theme-text-muted">
            Welcome back. Here&apos;s your 2027 overview for{" "}
            <span className="font-semibold capitalize flex items-center gap-1">
              {theme.element} {theme.name}
            </span>.
          </p>
        </div>
        <div className="flex gap-2">
          <Link
            href="/goals"
            className="btn-primary px-4 py-2 text-sm"
          >
            Add Goal
          </Link>
          <Link
            href="/events"
            className="btn-ghost px-4 py-2 text-sm border"
          >
            Add Event
          </Link>
        </div>
      </div>

      {/* Stat cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {statCards.map((card) => {
          const Icon = card.icon
          return (
            <Link
              key={card.title}
              href={card.href}
              className="glass-card p-5 rounded-xl hover:shadow-lg transition-shadow group"
            >
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-theme-text-muted">{card.title}</p>
                  <p className="text-2xl font-bold text-theme-text">
                    {card.value}
                  </p>
                </div>
                <div className={`p-3 rounded-lg ${card.color}/10 ${card.color}`}>
                  <Icon size={20} />
                </div>
              </div>
            </Link>
          )
        })}
      </div>

      {/* Upcoming events */}
      <section className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="glass-card p-5 rounded-xl">
          <h2 className="text-lg font-bold text-theme-text mb-4 flex items-center gap-2">
            <Calendar size={20} className="text-theme-accent" />
            Upcoming Events
          </h2>
          <div className="space-y-3">
            {events.length > 0 ? (
              events.map((e) => {
                const typeColor =
                  e.type === "EXAM"
                    ? "bg-red-50 text-red-700 border-red-200"
                    : e.type === "BIRTHDAY"
                    ? "bg-pink-50 text-pink-700 border-pink-200"
                    : "bg-theme-primary/10 text-theme-primary border-theme-primary/20"
                return (
                  <div
                    key={e.id}
                    className="p-3 rounded-lg border border-theme-border bg-theme-bg-secondary flex items-center gap-3"
                  >
                    <span className={`text-xs font-bold px-2 py-0.5 rounded border ${typeColor}`}>
                      {e.type}
                    </span>
                    <div className="flex-1">
                      <p className="font-medium text-theme-text">{e.title}</p>
                      <p className="text-xs text-theme-text-muted">
                        {new Date(e.startDateTime).toLocaleDateString(undefined, {
                          weekday: "short",
                          month: "short",
                          day: "numeric",
                          hour: "2-digit",
                          minute: "2-digit",
                        })}
                      </p>
                    </div>
                  </div>
                )
              })
            ) : (
              <p className="text-theme-text-muted text-sm">No upcoming events.</p>
            )}
          </div>
        </div>

        {/* Today's tasks */}
        <div className="glass-card p-5 rounded-xl">
          <h2 className="text-lg font-bold text-theme-text mb-4 flex items-center gap-2">
            <List size={20} className="text-theme-accent" />
            Today&apos;s Tasks
          </h2>
          <div className="space-y-3">
            {tasks.length > 0 ? (
              tasks.map((t) => (
                <div key={t.id} className="flex items-center gap-3">
                  <input
                    type="checkbox"
                    defaultChecked={t.completed}
                    className="checkbox"
                  />
                  <span className={`text-sm ${t.completed ? "line-through text-theme-text-muted" : "text-theme-text"}`}>
                    {t.title}
                  </span>
                </div>
              ))
            ) : (
              <p className="text-theme-text-muted text-sm">No tasks for today.</p>
            )}
          </div>
        </div>
      </section>

      {/* Attendance flags */}
      {lowAttendance.length > 0 && (
        <div className="glass-card p-5 rounded-xl border-l-4 border-red-500 bg-red-50/50">
          <h2 className="text-lg font-bold text-red-800 mb-2 flex items-center gap-2">
            <AlertCircle size={20} className="text-red-600" />
            Attendance below 85%
          </h2>
          <p className="text-sm text-red-700 mb-3">
            The following subjects are flagged for low attendance:
          </p>
          <ul className="space-y-1 text-sm">
            {lowAttendance.map((a) => (
              <li key={a.id} className="flex justify-between">
                <span className="text-theme-text">{a.subject}</span>
                <span className="text-theme-text-muted">
                  {a.percentage.toFixed(0)}%
                </span>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  )
}
