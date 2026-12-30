"use client"

import { useEffect, useState, useCallback } from "react"
import { Plus, Trash2, Clock, Calendar as CalendarIcon } from "lucide-react"
import { taskSchema } from "@/lib/validations"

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
  const [tasks, setTasks] = useState<DailyTask[]>([])
  const [loading, setLoading] = useState(true)
  const [openForm, setOpenForm] = useState(false)
  const [filterDate, setFilterDate] = useState("")
  const [form, setForm] = useState({
    title: "",
    description: "",
    date: new Date().toISOString().split("T")[0],
    isAllDay: true,
    time: "",
  })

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
      // silent
    } finally {
      setLoading(false)
    }
  }, [filterDate])

  useEffect(() => {
    fetchTasks()
  }, [fetchTasks])

  const addTask = async (e: React.FormEvent) => {
    e.preventDefault()
    const dateTime = form.isAllDay
      ? new Date(form.date + "T00:00:00").toISOString()
      : new Date(`${form.date}T${form.time || "09:00"}`).toISOString()
    try {
      const res = await fetch("/api/tasks", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...form, date: dateTime, isAllDay: form.isAllDay }),
      })
      if (res.ok) {
        setForm({ title: "", description: "", date: new Date().toISOString().split("T")[0], isAllDay: true, time: "" })
        setOpenForm(false)
        fetchTasks()
      }
    } catch {
      // silent
    }
  }

  const toggleTask = async (id: string, completed: boolean) => {
    try {
      await fetch("/api/tasks", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id, completed }),
      })
    } catch {
      // silent
    }
    setTasks((prev) => prev.map((t) => (t.id === id ? { ...t, completed } : t)))
  }

  const deleteTask = async (id: string) => {
    if (!confirm("Delete this task?")) return
    try {
      await fetch(`/api/tasks?id=${id}`, { method: "DELETE" })
    } catch {
      // silent
    }
    setTasks((prev) => prev.filter((t) => t.id !== id))
  }

  const completedCount = tasks.filter((t) => t.completed).length

  if (loading) return (
    <div className="flex h-full items-center justify-center text-theme-text-muted">
      Loading your tasks…
    </div>
  )

  return (
    <div className="space-y-6 animate-slide-up">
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
                <label className="block text-xs font-medium text-theme-text-muted mb-1 uppercase">
                  Date
                </label>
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
            </div>
            <div>
              <label className="block text-xs font-medium text-theme-text-muted mb-1 uppercase">
                Title
              </label>
              <input
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
                placeholder="e.g. Submit assignment"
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
              <button type="submit" className="btn-primary px-4 py-2 text-sm">
                Add task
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
              className="glass-card p-4 rounded-xl border border-theme-border flex items-center justify-between group"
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
                  onClick={() => deleteTask(task.id)}
                  className="p-1.5 rounded hover:bg-theme-border text-theme-text-muted hover:text-red-500 transition-colors"
                >
                  <Trash2 size={16} />
                </button>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  )
}
