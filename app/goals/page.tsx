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
  Save,
  X,
} from "lucide-react"
import { Dialog } from "@/components/ui/dialog"
import { useToast } from "@/components/ui/toast"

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

interface GoalInput {
  category: string
  title: string
  description: string
  targetDate: string
  progressPercentage: number
}

export default function GoalsPage() {
  const router = useRouter()
  const { success, error } = useToast()
  const [goals, setGoals] = useState<GoalWithMilestones[]>([])
  const [loading, setLoading] = useState(true)
  const [openForm, setOpenForm] = useState(false)
  const [deleteId, setDeleteId] = useState<string | null>(null)
  const [milestoneGoalId, setMilestoneGoalId] = useState<string | null>(null)
  const [milestoneTitle, setMilestoneTitle] = useState("")
  const [form, setForm] = useState<GoalInput>({
    category: "Skills",
    title: "",
    description: "",
    targetDate: "",
    progressPercentage: 0,
  })
  const [creating, setCreating] = useState(false)

  const fetchGoals = useCallback(async () => {
    try {
      const res = await fetch("/api/goals", { cache: "no-store" })
      if (res.ok) {
        const data = await res.json()
        setGoals(data)
      }
    } catch {
      error("Failed to load goals", "Please check your connection.")
    } finally {
      setLoading(false)
    }
  }, [error])

  useEffect(() => {
    fetchGoals()
  }, [fetchGoals])

  const createGoal = async (e: React.FormEvent) => {
    e.preventDefault()

    // Client-side validation
    if (!form.title.trim()) {
      error("Missing title", "Please enter a goal title.")
      return
    }
    if (!form.targetDate) {
      error("Missing date", "Please select a target date.")
      return
    }
    const target = new Date(form.targetDate)
    if (isNaN(target.getTime())) {
      error("Invalid date", "Please select a valid target date.")
      return
    }

    setCreating(true)
    try {
      const res = await fetch("/api/goals", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...form, targetDate: target.toISOString() }),
      })

      // Handle non-JSON responses (e.g. middleware redirect to sign-in)
      const contentType = res.headers.get("content-type") ?? ""
      if (!res.ok || !contentType.includes("application/json")) {
        if (res.status === 401 || res.status === 302) {
          error("Not signed in", "Please sign in to create goals.")
        } else {
          error("Failed to create goal", `Server returned ${res.status}.`)
        }
        return
      }

      const data = await res.json()
      if (data.error) {
        error("Failed to create goal", String(data.error))
        return
      }

      setForm({ category: "Skills", title: "", description: "", targetDate: "", progressPercentage: 0 })
      setOpenForm(false)
      fetchGoals()
      success("Goal created", "Your goal has been added.")
    } catch {
      error("Connection error", "Could not reach the server.")
    } finally {
      setCreating(false)
    }
  }

  const toggleGoal = async (id: string, completed: boolean) => {
    // Optimistic update
    setGoals((prev) =>
      prev.map((g) => (g.id === id ? { ...g, completed } : g))
    )
    try {
      const res = await fetch(`/api/goals/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ completed }),
      })
      if (!res.ok) {
        fetchGoals() // Revert on failure
        error("Failed to update goal", "Please try again.")
      } else {
        success("Goal updated", completed ? "Marked as complete" : "Marked as incomplete")
      }
    } catch {
      fetchGoals()
      error("Connection error", "Could not reach the server.")
    }
  }

  const deleteGoal = async (id: string) => {
    setGoals((prev) => prev.filter((g) => g.id !== id))
    try {
      await fetch(`/api/goals/${id}`, { method: "DELETE" })
      success("Goal deleted", "The goal and its milestones were removed.")
    } catch {
      fetchGoals()
      error("Failed to delete goal", "Please try again.")
    }
    setDeleteId(null)
  }

  const toggleMilestone = async (goalId: string, milestoneId: string, completed: boolean) => {
    setGoals((prev) =>
      prev.map((g) =>
        g.id === goalId
          ? {
              ...g,
              milestones: g.milestones.map((m) =>
                m.id === milestoneId ? { ...m, completed } : m
              ),
            }
          : g
      )
    )
    try {
      const res = await fetch("/api/milestones", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: milestoneId, completed }),
      })
      if (!res.ok) {
        fetchGoals()
        error("Failed to update milestone", "Please try again.")
      } else {
        success("Milestone updated", completed ? "Completed!" : "Reopened")
      }
    } catch {
      fetchGoals()
      error("Connection error", "Could not reach the server.")
    }
  }

  const addMilestone = async () => {
    if (!milestoneGoalId || !milestoneTitle.trim()) return
    try {
      const res = await fetch("/api/milestones", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ goalId: milestoneGoalId, title: milestoneTitle }),
      })
      if (res.ok) {
        fetchGoals()
        setMilestoneGoalId(null)
        setMilestoneTitle("")
        success("Milestone added", "New milestone created.")
      } else {
        error("Failed to add milestone", "Please try again.")
      }
    } catch {
      error("Connection error", "Could not reach the server.")
    }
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

  if (loading) {
    return (
      <div className="flex h-full items-center justify-center">
        <div className="flex flex-col items-center gap-4 text-theme-text-muted">
          <div className="skeleton w-24 h-24 rounded-full" />
          <p className="text-sm font-medium animate-pulse">Loading your goals…</p>
        </div>
      </div>
    )
  }

  const goalsByCategory = CATEGORIES.map((cat) => ({
    cat,
    items: goals.filter((g) => g.category === cat),
  }))

  return (
    <div className="space-y-6 animate-fade-in">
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
        <div className="glass-card p-5 rounded-xl border border-theme-border space-y-4">
          <form onSubmit={createGoal} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="input-label">Category</label>
                <select
                  value={form.category}
                  onChange={(e) => setForm({ ...form, category: e.target.value })}
                  className="input-field"
                >
                  {CATEGORIES.map((c) => (
                    <option key={c} value={c}>{c}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="input-label">Target date (3-month deadline)</label>
                <input
                  type="date"
                  required
                  value={form.targetDate}
                  onChange={(e) => setForm({ ...form, targetDate: e.target.value })}
                  className="input-field"
                />
              </div>
            </div>
            <div>
              <label className="input-label">Goal title</label>
              <input
                required
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
                placeholder="e.g. Run a half marathon"
                className="input-field"
              />
            </div>
            <div>
              <label className="input-label">Description</label>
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
              <button
                type="submit"
                disabled={creating}
                className="btn-primary px-4 py-2 text-sm"
              >
                {creating ? "Creating…" : "Create goal"}
              </button>
            </div>
          </form>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {goalsByCategory.map(({ cat, items }) => (
          <section key={cat} className="col-span-1">
            <div className="flex items-center gap-2 mb-4">
              <span className={`px-2 py-1 rounded text-xs font-bold ${categoryColor(cat)}`}>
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
                <div key={goal.id} className="card p-4 rounded-xl hover:border-theme-accent/50 transition-colors group">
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
                      onClick={() => setDeleteId(goal.id)}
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
                  <p className="text-xs text-theme-text-muted mb-3 flex items-center gap-1">
                    <Target size={14} />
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
                          setMilestoneGoalId(goal.id)
                          setMilestoneTitle("")
                        }}
                        className="text-xs text-theme-primary hover:underline font-medium"
                      >
                        + Add milestone
                      </button>
                    </div>
                    <div className="space-y-1">
                      {goal.milestones.map((m) => (
                        <div key={m.id} className="flex items-center gap-2">
                          <input
                            type="checkbox"
                            checked={m.completed}
                            onChange={() => toggleMilestone(goal.id, m.id, !m.completed)}
                            className="checkbox"
                          />
                          <span className={`text-sm ${m.completed ? "line-through text-theme-text-muted" : "text-theme-text-muted"}`}>
                            {m.title}
                          </span>
                        </div>
                      ))}
                      {milestoneGoalId === goal.id && (
                        <div className="flex items-center gap-2 pt-2">
                          <input
                            value={milestoneTitle}
                            onChange={(e) => setMilestoneTitle(e.target.value)}
                            placeholder="Milestone title"
                            className="input-field text-sm flex-1"
                          />
                          <button
                            onClick={addMilestone}
                            disabled={!milestoneTitle.trim()}
                            className="btn-primary px-3 py-2 text-xs"
                          >
                            <Save size={14} />
                          </button>
                          <button
                            onClick={() => setMilestoneGoalId(null)}
                            className="btn-ghost px-3 py-2 text-xs text-theme-text-muted"
                          >
                            <X size={14} />
                          </button>
                        </div>
                      )}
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

      {/* Delete confirmation dialog */}
      <Dialog
        open={!!deleteId}
        onClose={() => setDeleteId(null)}
        title="Delete goal?"
        description="This will permanently remove the goal and all its milestones. This cannot be undone."
        confirmLabel="Delete"
        cancelLabel="Cancel"
        destructive
        onConfirm={() => deleteGoal(deleteId!)}
      />
    </div>
  )
}