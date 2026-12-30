"use client"

import { useEffect, useState, useCallback } from "react"
import { useRouter } from "next/navigation"
import {
  Plus,
  Trash2,
  CheckCircle2,
  ChevronRight,
  Edit2,
  Target,
} from "lucide-react"
import { goalSchema, type GoalInput } from "@/lib/validations"
import { getLocal, setLocal, markSynced } from "@/lib/sync"

const CATEGORIES = [
  "Skills",
  "DSA",
  "Contributions",
  "Books Read",
  "Projects",
]

interface GoalWithMilestones {
  id: string
  category: string
  title: string
  description?: string | null
  targetDate: string
  progressPercentage: number
  completed: boolean
  milestones: Array<{ id: string; title: string; completed: boolean }>
}

export default function GoalsPage() {
  const router = useRouter()
  const [goals, setGoals] = useState<GoalWithMilestones[]>([])
  const [loading, setLoading] = useState(true)
  const [openForm, setOpenForm] = useState(false)
  const [form, setForm] = useState<GoalInput>({
    category: "Health",
    title: "",
    description: "",
    targetDate: "",
    progressPercentage: 0,
  })
  const [editingId, setEditingId] = useState<string | null>(null)

  const fetchGoals = useCallback(async () => {
    try {
      const res = await fetch("/api/goals", { cache: "no-store" })
      if (res.ok) {
        const data = await res.json()
        setGoals(data)
        setLocal("goals", data)
        markSynced("goals")
      } else {
        const local = getLocal<GoalWithMilestones[]>("goals", [])
        setGoals(local)
      }
    } catch {
      const local = getLocal<GoalWithMilestones[]>("goals", [])
      setGoals(local)
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    fetchGoals()
  }, [fetchGoals])

  const createGoal = async (e: React.FormEvent) => {
    e.preventDefault()
    const target = new Date(form.targetDate)
    if (isNaN(target.getTime())) return
    try {
      const res = await fetch("/api/goals", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...form, targetDate: target.toISOString() }),
      })
      if (res.ok) {
        setForm({ category: "Health", title: "", description: "", targetDate: "", progressPercentage: 0 })
        setOpenForm(false)
        fetchGoals()
      }
    } catch {
      // optimistic local fallback
      const newGoal: GoalWithMilestones = {
        id: "local_" + Date.now(),
        ...form,
        targetDate: form.targetDate,
        progressPercentage: 0,
        completed: false,
        milestones: [],
      }
      setGoals((prev) => [newGoal, ...prev])
      setLocal("goals", [newGoal, ...goals])
      setOpenForm(false)
    }
  }

  const toggleGoal = async (id: string, completed: boolean) => {
    try {
      await fetch(`/api/goals/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ completed }),
      })
    } catch {
      // optimistic
    }
    setGoals((prev) =>
      prev.map((g) => (g.id === id ? { ...g, completed } : g))
    )
    fetchGoals()
  }

  const deleteGoal = async (id: string) => {
    if (!confirm("Delete this goal and its milestones?")) return
    try {
      await fetch(`/api/goals/${id}`, { method: "DELETE" })
    } catch {
      // optimistic
    }
    setGoals((prev) => prev.filter((g) => g.id !== id))
    fetchGoals()
  }

  const toggleMilestone = async (goalId: string, milestoneId: string, completed: boolean) => {
    try {
      await fetch("/api/milestones", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: milestoneId, completed }),
      })
    } catch {
      // optimistic
    }
    fetchGoals()
  }

  const addMilestone = async (goalId: string, title: string) => {
    try {
      await fetch("/api/milestones", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ goalId, title }),
      })
    } catch {
      // optimistic handled by refetch
    }
    fetchGoals()
  }

  const categoryColor = (cat: string) => {
    const map: Record<string, string> = {
      Skills: "bg-indigo-50 text-indigo-700 border-indigo-100",
      DSA: "bg-blue-50 text-blue-700 border-blue-100",
      Contributions: "bg-green-50 text-green-700 border-green-100",
      "Books Read": "bg-purple-50 text-purple-700 border-purple-100",
      Projects: "bg-orange-50 text-orange-700 border-orange-100",
    }
    return map[cat] || "bg-theme-border text-theme-text-muted"
  }

  if (loading) return (
    <div className="flex h-full items-center justify-center text-theme-text-muted">
      Loading your goals…
    </div>
  )

  const goalsByCategory = CATEGORIES.map((cat) => ({
    cat,
    items: goals.filter((g) => g.category === cat),
  }))

  return (
    <div className="space-y-6 animate-slide-up">
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-theme-text">Goals</h1>
          <p className="text-theme-text-muted">
            Set your 2027 goals by category, add milestones, and track progress.
          </p>
        </div>
        <button
          onClick={() => setOpenForm(true)}
          className="btn-primary flex items-center gap-2 px-4 py-2 text-sm"
        >
          <Plus size={18} /> Add goal
        </button>
      </div>

      {/* Add goal form */}
      {openForm && (
        <div className="glass-card p-5 rounded-xl space-y-4 border border-theme-border">
          <form onSubmit={createGoal} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium text-theme-text-muted mb-1 uppercase">
                  Category
                </label>
                <select
                  value={form.category}
                  onChange={(e) => setForm({ ...form, category: e.target.value })}
                  className="input-field"
                >
                  {CATEGORIES.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium text-theme-text-muted mb-1 uppercase">
                  Target date (3-month deadline)
                </label>
                <input
                  type="date"
                  value={form.targetDate}
                  onChange={(e) => setForm({ ...form, targetDate: e.target.value })}
                  className="input-field"
                />
              </div>
            </div>
            <div>
              <label className="block text-xs font-medium text-theme-text-muted mb-1 uppercase">
                Goal title
              </label>
              <input
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
                placeholder="e.g. Run a half marathon"
                className="input-field"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-theme-text-muted mb-1 uppercase">
                Description
              </label>
              <textarea
                value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
                rows={3}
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
                Create goal
              </button>
            </div>
          </form>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {goalsByCategory.map(({ cat, items }) => (
          <section key={cat} className="col-span-1">
            <div className="flex items-center gap-2 mb-4">
              <span
                className={`px-2 py-1 rounded text-xs font-bold ${categoryColor(cat)}`}
              >
                {cat}
              </span>
              {items.length > 0 && (
                <span className="ml-auto text-xs text-theme-text-muted">
                  {items.filter((g) => g.completed).length}/{items.length} done
                </span>
              )}
            </div>
            <div className="space-y-3">
              {items.length === 0 && (
                <p className="text-xs text-theme-text-muted italic px-2 py-2 rounded bg-theme-border/50">
                  No {cat} goals yet
                </p>
              )}
              {items.map((goal) => (
                <div
                  key={goal.id}
                  className="glass-card p-4 rounded-xl border border-theme-border hover:border-theme-accent/50 transition-colors group"
                >
                  <div className="flex items-center justify-between mb-3">
                    <div className="flex items-center gap-2">
                      <input
                        type="checkbox"
                        checked={goal.completed}
                        onChange={() => toggleGoal(goal.id, !goal.completed)}
                        className="checkbox"
                      />
                      <h3 className={`font-bold text-lg ${goal.completed ? "line-through text-theme-text-muted" : "text-theme-text"}`}>
                        {goal.title}
                      </h3>
                    </div>
                    <button
                      onClick={() => deleteGoal(goal.id)}
                      className="opacity-0 group-hover:opacity-100 p-1.5 rounded hover:bg-theme-border text-theme-text-muted transition-opacity"
                      title="Delete"
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                  {goal.description && (
                    <p className="text-sm text-theme-text-muted mb-3 line-clamp-2">
                      {goal.description}
                    </p>
                  )}
                  <div className="mb-3">
                    <div className="flex justify-between text-xs mb-1">
                      <span className="text-theme-text-muted">Progress</span>
                      <span className="font-medium text-theme-text">
                        {goal.progressPercentage}%
                      </span>
                    </div>
                    <div className="progress-bar">
                      <div
                        className="progress-fill"
                        style={{ width: `${goal.progressPercentage}%` }}
                      />
                    </div>
                  </div>
                  <p className="text-xs text-theme-text-muted mb-3">
                    <Target size={14} className="mr-1" />
                    Target:{" "}
                    {new Date(goal.targetDate).toLocaleDateString(undefined, {
                      month: "short",
                      day: "numeric",
                      year: "numeric",
                    })}
                  </p>

                  {/* Milestones */}
                  <div className="space-y-2">
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-xs font-medium text-theme-text-muted uppercase">
                        Milestones
                      </span>
                      <button
                        onClick={() => {
                          const title = prompt("Milestone title?")
                          if (title) addMilestone(goal.id, title)
                        }}
                        className="text-xs text-theme-primary hover:underline"
                      >
                        + Add milestone
                      </button>
                    </div>
                    <div className="space-y-1">
                      {goal.milestones.map((m) => (
                        <div
                          key={m.id}
                          className="flex items-center gap-2"
                        >
                          <input
                            type="checkbox"
                            checked={m.completed}
                            onChange={() =>
                              toggleMilestone(goal.id, m.id, !m.completed)
                            }
                            className="checkbox"
                          />
                          <span className={`text-sm ${m.completed ? "line-through text-theme-text-muted" : "text-theme-text-muted"}`}>
                            {m.title}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </section>
        ))}
      </div>

      <div className="text-xs text-theme-text-muted text-center mt-4">
        Tip: Milestones auto-update your goal&apos;s progress percentage. Aim for a
        3-month deadline per goal.
      </div>
    </div>
  )
}
