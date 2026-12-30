"use client"

import { useEffect, useState, useCallback } from "react"
import {
  Plus,
  Trash2,
  Clock,
  Dumbbell as DumbbellIcon,
  Activity,
  Award,
  Save,
  X,
} from "lucide-react"
import { Dialog } from "@/components/ui/dialog"
import { useToast } from "@/components/ui/toast"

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
  const { success, error } = useToast()
  const [plans, setPlans] = useState<ExercisePlan[]>([])
  const [loading, setLoading] = useState(true)
  const [openForm, setOpenForm] = useState(false)
  const [deleteId, setDeleteId] = useState<string | null>(null)
  const [form, setForm] = useState({
    dayOfWeek: 1,
    title: "",
    time: "07:00",
    duration: 45,
    type: "Gym",
  })
  const [creating, setCreating] = useState(false)

  const fetchPlans = useCallback(async () => {
    try {
      const res = await fetch("/api/exercise", { cache: "no-store" })
      if (res.ok) {
        const data = await res.json()
        setPlans(data)
      }
    } catch {
      error("Failed to load exercise plan", "Please check your connection.")
    } finally {
      setLoading(false)
    }
  }, [error])

  useEffect(() => {
    fetchPlans()
  }, [fetchPlans])

  const addPlan = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!form.title.trim()) {
      error("Missing title", "Please enter a session title.")
      return
    }
    if (!form.time) {
      error("Missing time", "Please select a time.")
      return
    }
    if (!form.duration || form.duration <= 0) {
      error("Invalid duration", "Duration must be greater than 0.")
      return
    }
    setCreating(true)
    try {
      const res = await fetch("/api/exercise", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      })
      const contentType = res.headers.get("content-type") ?? ""
      if (!res.ok || !contentType.includes("application/json")) {
        if (res.status === 401 || res.status === 302) {
          error("Not signed in", "Please sign in to add exercise sessions.")
        } else {
          error("Failed to add session", `Server returned ${res.status}.`)
        }
        return
      }
      const data = await res.json()
      if (data.error) {
        error("Failed to add session", String(data.error))
        return
      }
      setForm({ dayOfWeek: 1, title: "", time: "07:00", duration: 45, type: "Gym" })
      setOpenForm(false)
      fetchPlans()
      success("Session added", "Exercise plan saved.")
    } catch {
      error("Connection error", "Could not reach the server.")
    } finally {
      setCreating(false)
    }
  }

  const togglePlan = async (id: string, completed: boolean) => {
    setPlans((prev) =>
      prev.map((p) => (p.id === id ? { ...p, isCompleted: completed } : p))
    )
    try {
      const res = await fetch("/api/exercise", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id, isCompleted: completed }),
      })
      if (!res.ok) {
        fetchPlans()
        error("Failed to update session", "Please try again.")
      } else {
        success("Session updated", completed ? "Marked as complete" : "Marked as incomplete")
      }
    } catch {
      fetchPlans()
      error("Connection error", "Could not reach the server.")
    }
  }

  const deletePlan = async (id: string) => {
    setPlans((prev) => prev.filter((p) => p.id !== id))
    try {
      await fetch(`/api/exercise?id=${id}`, { method: "DELETE" })
      success("Session removed", "Exercise plan deleted.")
    } catch {
      fetchPlans()
      error("Failed to delete session", "Please try again.")
    }
    setDeleteId(null)
  }

  const plansByDay = DAYS.map((d) => ({
    ...d,
    items: plans.filter((p) => p.dayOfWeek === d.key).sort((a, b) => a.time.localeCompare(b.time)),
  }))

  const totalThisWeek = plans.length
  const completedThisWeek = plans.filter((p) => p.isCompleted).length

  if (loading) {
    return (
      <div className="flex h-full items-center justify-center">
        <div className="flex flex-col items-center gap-4 text-theme-text-muted">
          <div className="skeleton w-24 h-24 rounded-full" />
          <p className="text-sm font-medium animate-pulse">Loading your exercise plan…</p>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-6 animate-fade-in">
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
                <label className="input-label">Day</label>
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
                <label className="input-label">Time</label>
                <input
                  type="time"
                  value={form.time}
                  onChange={(e) => setForm({ ...form, time: e.target.value })}
                  className="input-field"
                />
              </div>
              <div>
                <label className="input-label">Duration (min)</label>
                <input
                  type="number"
                  value={form.duration}
                  onChange={(e) => setForm({ ...form, duration: Number(e.target.value) || 30 })}
                  className="input-field"
                />
              </div>
              <div>
                <label className="input-label">Type</label>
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
              <label className="input-label">Title</label>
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
              <button
                type="submit"
                disabled={creating}
                className="btn-primary px-4 py-2 text-sm"
              >
                {creating ? "Saving…" : "Save session"}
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
                        setDeleteId(p.id)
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

      {/* Delete confirmation dialog */}
      <Dialog
        open={!!deleteId}
        onClose={() => setDeleteId(null)}
        title="Remove exercise?"
        description="This session will be removed from your weekly plan."
        confirmLabel="Remove"
        cancelLabel="Cancel"
        destructive
        onConfirm={() => deletePlan(deleteId!)}
      />
    </div>
  )
}