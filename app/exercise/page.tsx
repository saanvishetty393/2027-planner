"use client"

import { useEffect, useState, useCallback } from "react"
import {
  Plus,
  Trash2,
  Clock,
  RefreshCw,
  Dumbbell as DumbbellIcon,
  Activity,
  Award,
} from "lucide-react"
import { exerciseSchema } from "@/lib/validations"

const DAYS = [
  { key: 0, name: "Sun" },
  { key: 1, name: "Mon" },
  { key: 2, name: "Tue" },
  { key: 3, name: "Wed" },
  { key: 4, name: "Thu" },
  { key: 5, name: "Fri" },
  { key: 6, name: "Sat" },
]

interface ExercisePlan {
  id: string
  dayOfWeek: number
  title: string
  time: string
  duration: number
  type: string
  isCompleted: boolean
}

type IconMap = Record<string, React.ElementType>
const TYPE_ICONS: IconMap = {
  Gym: DumbbellIcon,
  Run: Activity,
  Yoga: Award,
  Walk: Award,
  Swim: Award,
}

export default function ExercisePage() {
  const [plans, setPlans] = useState<ExercisePlan[]>([])
  const [loading, setLoading] = useState(true)
  const [openForm, setOpenForm] = useState(false)
  const [form, setForm] = useState({
    dayOfWeek: 1,
    title: "",
    time: "07:00",
    duration: 45,
    type: "Gym",
  })

  const fetchPlans = useCallback(async () => {
    try {
      const res = await fetch("/api/exercise", { cache: "no-store" })
      if (res.ok) {
        const data = await res.json()
        setPlans(data)
      }
    } catch {
      // silent
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    fetchPlans()
  }, [fetchPlans])

  const addPlan = async (e: React.FormEvent) => {
    e.preventDefault()
    try {
      const res = await fetch("/api/exercise", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      })
      if (res.ok) {
        setForm({ dayOfWeek: 1, title: "", time: "07:00", duration: 45, type: "Gym" })
        setOpenForm(false)
        fetchPlans()
      }
    } catch {
      // silent
    }
  }

  const togglePlan = async (id: string, completed: boolean) => {
    try {
      await fetch("/api/exercise", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id, isCompleted: completed }),
      })
    } catch {
      // silent
    }
    setPlans((prev) =>
      prev.map((p) => (p.id === id ? { ...p, isCompleted: completed } : p))
    )
    fetchPlans()
  }

  const deletePlan = async (id: string) => {
    if (!confirm("Remove this exercise?")) return
    try {
      await fetch(`/api/exercise?id=${id}`, { method: "DELETE" })
    } catch {
      // silent
    }
    setPlans((prev) => prev.filter((p) => p.id !== id))
  }

  const plansByDay = DAYS.map((d) => ({
    ...d,
    items: plans.filter((p) => p.dayOfWeek === d.key).sort((a, b) => a.time.localeCompare(b.time)),
  }))

  const totalThisWeek = plans.length
  const completedThisWeek = plans.filter((p) => p.isCompleted).length

  if (loading) return (
    <div className="flex h-full items-center justify-center text-theme-text-muted">
      Loading your exercise plan…
    </div>
  )

  return (
    <div className="space-y-6 animate-slide-up">
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-theme-text">Exercise Plan</h1>
          <p className="text-theme-text-muted">
            Schedule your weekly workouts. Mark them complete as you go.
          </p>
        </div>
        <button
          onClick={() => setOpenForm(true)}
          className="btn-primary flex items-center gap-2 px-4 py-2 text-sm"
        >
          <Plus size={18} /> Add session
        </button>
      </div>

      {/* Add session form */}
      {openForm && (
        <div className="glass-card p-5 rounded-xl border border-theme-border space-y-4">
          <form onSubmit={addPlan} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <div>
                <label className="block text-xs font-medium text-theme-text-muted mb-1 uppercase">
                  Day
                </label>
                <select
                  value={String(form.dayOfWeek)}
                  onChange={(e) => setForm({ ...form, dayOfWeek: Number(e.target.value) })}
                  className="input-field"
                >
                  {DAYS.map((d) => (
                    <option key={d.key} value={d.key}>
                      {d.name}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium text-theme-text-muted mb-1 uppercase">
                  Time
                </label>
                <input
                  type="time"
                  value={form.time}
                  onChange={(e) => setForm({ ...form, time: e.target.value })}
                  className="input-field"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-theme-text-muted mb-1 uppercase">
                  Duration (min)
                </label>
                <input
                  type="number"
                  value={form.duration}
                  onChange={(e) => setForm({ ...form, duration: Number(e.target.value) || 30 })}
                  className="input-field"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-theme-text-muted mb-1 uppercase">
                  Type
                </label>
                <select
                  value={form.type}
                  onChange={(e) => setForm({ ...form, type: e.target.value })}
                  className="input-field"
                >
                  <option value="Gym">Gym</option>
                  <option value="Run">Run</option>
                  <option value="Yoga">Yoga</option>
                  <option value="Walk">Walk</option>
                  <option value="Swim">Swim</option>
                  <option value="Other">Other</option>
                </select>
              </div>
            </div>
            <div>
              <label className="block text-xs font-medium text-theme-text-muted mb-1 uppercase">
                Title
              </label>
              <input
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
                placeholder="e.g. Leg day"
                className="input-field"
              />
            </div>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setOpenForm(false)}
                className="btn-ghost px-3 py-2 text-sm border"
              >
                Cancel
              </button>
              <button type="submit" className="btn-primary px-4 py-2 text-sm">
                Save session
              </button>
            </div>
          </form>
        </div>
      )}

      <div className="flex items-end justify-between gap-4 mb-2">
        <div className="flex-1">
          <p className="text-xs font-semibold text-theme-text-muted uppercase tracking-wider">
            Weekly schedule
          </p>
        </div>
        <div className="text-sm text-theme-text-muted">
          {completedThisWeek}/{totalThisWeek} completed this week
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-7 gap-3">
        {plansByDay.map((day) => (
          <div key={day.key} className="glass-card p-3 rounded-xl h-full flex flex-col">
            <div className="flex items-center justify-between mb-3 pb-2 border-b border-theme-border/50">
              <span className="font-bold text-theme-text capitalize">{day.name}</span>
              <span className="text-xs text-theme-text-muted">
                {day.items.filter((p) => p.isCompleted).length}/{day.items.length}
              </span>
            </div>
            <div className="flex-1 space-y-2 overflow-y-auto">
              {day.items.length === 0 && (
                <p className="text-xs text-theme-text-muted italic text-center py-2">
                  No sessions
                </p>
              )}
              {day.items.map((p) => {
                const Icon = TYPE_ICONS[p.type] || DumbbellIcon
                return (
                  <div
                    key={p.id}
                    className="flex items-center gap-2 p-2 rounded-lg border border-theme-border bg-theme-bg-secondary hover:border-theme-accent/50 transition-colors cursor-pointer group"
                    onClick={() => togglePlan(p.id, !p.isCompleted)}
                  >
                    <div className={`p-1.5 rounded bg-theme-primary/10 text-theme-primary shrink-0`}>
                      <Icon size={14} />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex justify-between text-xs">
                        <span className="font-medium text-theme-text truncate">
                          {p.title}
                        </span>
                        <span className="text-theme-text-muted">{p.time}</span>
                      </div>
                      <div className="flex items-center gap-1 text-[10px] text-theme-text-muted">
                        <Clock size={10} />
                        <span>{p.duration} min</span>
                      </div>
                    </div>
                    <input
                      type="checkbox"
                      checked={p.isCompleted}
                      onChange={(e) => togglePlan(p.id, e.target.checked)}
                      className="checkbox shrink-0"
                    />
                    <button
                      onClick={(e) => {
                        e.stopPropagation()
                        deletePlan(p.id)
                      }}
                      className="opacity-0 group-hover:opacity-100 p-1 text-theme-text-muted hover:text-red-500"
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                )
              })}
            </div>
          </div>
        ))}
      </div>

      <div className="text-xs text-theme-text-muted text-center mt-4">
        Sessions repeat weekly by day. Use the date field for one-off workouts.
      </div>
    </div>
  )
}
