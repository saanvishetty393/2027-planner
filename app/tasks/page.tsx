"use client"

import { useEffect, useState, useCallback } from "react"
import { Plus, Trash2, Clock, Calendar as CalendarIcon, Save, X } from "lucide-react"
import { Dialog } from "@/components/ui/dialog"
import { useToast } from "@/components/ui/toast"

interface DailyTask {
  id: string
  title: string
  description?: string | null
  date: string
  isAllDay: boolean
  time?: string | null
  completed: boolean
}

export default function TasksPage() {
  const { success, error } = useToast()
  const [tasks, setTasks] = useState<DailyTask[]>([])
  const [loading, setLoading] = useState(true)
  const [openForm, setOpenForm] = useState(false)
  const [deleteId, setDeleteId] = useState<string | null>(null)
  const [filterDate, setFilterDate] = useState("")
  const [form, setForm] = useState({
    title: "",
    description: "",
    date: new Date().toISOString().split("T")[0],
    isAllDay: true,
    time: "",
  })
  const [creating, setCreating] = useState(false)

  const fetchTasks = useCallback(async () => {
    try {
      const url = new URL("/api/tasks", window.location.origin)
      if (filterDate) url.searchParams.set("date", filterDate)
      const res = await fetch(url.toString(), { cache: "no-store" })
      if (res.ok) {
        const data = await res.json()
        setTasks(data)
      }
    } catch {
      error("Failed to load tasks", "Please check your connection.")
    } finally {
      setLoading(false)
    }
  }, [filterDate, error])

  useEffect(() => {
    fetchTasks()
  }, [fetchTasks])

  const addTask = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!form.title.trim()) {
      error("Missing title", "Please enter a task title.")
      return
    }
    const dateTime = form.isAllDay
      ? new Date(form.date + "T00:00:00").toISOString()
      : new Date(`${form.date}T${form.time || "09:00"}`).toISOString()
    setCreating(true)
    try {
      const res = await fetch("/api/tasks", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...form, date: dateTime, isAllDay: form.isAllDay }),
      })
      const contentType = res.headers.get("content-type") ?? ""
      if (!res.ok || !contentType.includes("application/json")) {
        if (res.status === 401 || res.status === 302) {
          error("Not signed in", "Please sign in to add tasks.")
        } else {
          error("Failed to add task", `Server returned ${res.status}.`)
        }
        return
      }
      const data = await res.json()
      if (data.error) {
        error("Failed to add task", String(data.error))
        return
      }
      setForm({ title: "", description: "", date: new Date().toISOString().split("T")[0], isAllDay: true, time: "" })
      setOpenForm(false)
      fetchTasks()
      success("Task added", "Your task has been created.")
    } catch {
      error("Connection error", "Could not reach the server.")
    } finally {
      setCreating(false)
    }
  }

  const toggleTask = async (id: string, completed: boolean) => {
    setTasks((prev) => prev.map((t) => (t.id === id ? { ...t, completed } : t)))
    try {
      const res = await fetch("/api/tasks", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id, completed }),
      })
      if (!res.ok) {
        fetchTasks()
        error("Failed to update task", "Please try again.")
      } else {
        success("Task updated", completed ? "Marked as complete" : "Marked as incomplete")
      }
    } catch {
      fetchTasks()
      error("Connection error", "Could not reach the server.")
    }
  }

  const deleteTask = async (id: string) => {
    setTasks((prev) => prev.filter((t) => t.id !== id))
    try {
      await fetch(`/api/tasks?id=${id}`, { method: "DELETE" })
      success("Task deleted", "The task has been removed.")
    } catch {
      fetchTasks()
      error("Failed to delete task", "Please try again.")
    }
    setDeleteId(null)
  }

  const completedCount = tasks.filter((t) => t.completed).length

  if (loading) {
    return (
      <div className="flex h-full items-center justify-center">
        <div className="flex flex-col items-center gap-4 text-theme-text-muted">
          <div className="skeleton w-24 h-24 rounded-full" />
          <p className="text-sm font-medium animate-pulse">Loading your tasks…</p>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-theme-text">Daily Tasks</h1>
          <p className="text-theme-text-muted">
            All-day tasks by date. Check them off as you complete them.
          </p>
        </div>
        <button
          onClick={() => setOpenForm(true)}
          className="btn-primary flex items-center gap-2 px-4 py-2 text-sm"
        >
          <Plus size={18} /> Add task
        </button>
      </div>

      {/* Add task form */}
      {openForm && (
        <div className="glass-card p-5 rounded-xl border border-theme-border space-y-4">
          <form onSubmit={addTask} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="input-label">Date</label>
                <input
                  type="date"
                  value={form.date}
                  onChange={(e) => setForm({ ...form, date: e.target.value })}
                  className="input-field"
                />
              </div>
              <div className="flex items-end">
                <label className="flex items-center gap-2 text-xs font-medium text-theme-text-muted mb-0 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={form.isAllDay}
                    onChange={(e) =>
                      setForm({ ...form, isAllDay: e.target.checked })
                    }
                    className="checkbox"
                  />
                  All day
                </label>
              </div>
              <div className={!form.isAllDay ? "block" : "hidden"}>
                <label className="input-label">Time</label>
                <input
                  type="time"
                  value={form.time}
                  onChange={(e) => setForm({ ...form, time: e.target.value })}
                  className="input-field"
                />
              </div>
            </div>
            <div>
              <label className="input-label">Title</label>
              <input
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
                placeholder="e.g. Submit assignment"
                className="input-field"
              />
            </div>
            <div>
              <label className="input-label">Description</label>
              <textarea
                value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
                rows={2}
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
                {creating ? "Adding…" : "Add task"}
              </button>
            </div>
          </form>
        </div>
      )}

      <div className="flex items-center gap-4 mb-2">
        <label className="text-xs font-medium text-theme-text-muted">
          Filter by date:{' '}
          <input
            type="date"
            value={filterDate}
            onChange={(e) => setFilterDate(e.target.value)}
            className="ml-2 input-field text-sm"
          />
        </label>
        <span className="ml-auto text-sm text-theme-text-muted">
          {completedCount}/{tasks.length} completed
        </span>
      </div>

      <div className="space-y-2">
        {tasks.length === 0 ? (
          <div className="glass-card p-6 rounded-xl text-center text-theme-text-muted">
            <CalendarIcon size={32} className="mx-auto mb-2 opacity-50" />
            <p>No tasks yet</p>
          </div>
        ) : (
          tasks.map((task) => (
            <div
              key={task.id}
              className="card p-4 rounded-xl border border-theme-border flex items-center justify-between group"
            >
              <div className="flex items-center gap-3 flex-1">
                <input
                  type="checkbox"
                  checked={task.completed}
                  onChange={() => toggleTask(task.id, !task.completed)}
                  className="checkbox shrink-0"
                />
                <div>
                  <p className={`font-medium text-theme-text ${task.completed ? "line-through text-theme-text-muted" : ""}`}>
                    {task.title}
                  </p>
                  <div className="flex items-center gap-2 text-xs text-theme-text-muted">
                    <CalendarIcon size={14} />
                    <span>
                      {new Date(task.date).toLocaleDateString(undefined, {
                        weekday: "short",
                        month: "short",
                        day: "numeric",
                      })}
                    </span>
                    {!task.isAllDay && task.time && (
                      <>
                        <Clock size={14} />
                        <span>{task.time}</span>
                      </>
                    )}
                  </div>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => setDeleteId(task.id)}
                  className="p-1.5 rounded hover:bg-theme-border text-theme-text-muted hover:text-red-500 transition-colors"
                >
                  <Trash2 size={16} />
                </button>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Delete confirmation dialog */}
      <Dialog
        open={!!deleteId}
        onClose={() => setDeleteId(null)}
        title="Delete task?"
        description="This task will be permanently removed."
        confirmLabel="Delete"
        cancelLabel="Cancel"
        destructive
        onConfirm={() => deleteTask(deleteId!)}
      />
    </div>
  )
}