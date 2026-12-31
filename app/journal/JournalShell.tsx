"use client"

import { useState } from "react"
import { useToast } from "@/components/ui/toast"
import { Dialog } from "@/components/ui/dialog"
import {
  Plus,
  Trash2,
  Save,
  X,
  Pencil,
  Calendar,
} from "lucide-react"

const MOODS = [
  { label: "Happy", emoji: "😊" },
  { label: "Calm", emoji: "🌿" },
  { label: "Reflective", emoji: "🤔" },
  { label: "Grateful", emoji: "🙏" },
  { label: "Tired", emoji: "😴" },
  { label: "Anxious", emoji: "😟" },
  { label: "Excited", emoji: "🎉" },
]

const moodEmoji = (mood: string | null) => {
  if (!mood) return ""
  const found = MOODS.find((m) => m.label === mood)
  return found ? found.emoji : mood
}

interface JournalEntry {
  id: string
  title: string
  content: string
  mood: string | null
  date: string // ISO
  createdAt: string
  updatedAt: string
}

interface JournalInput {
  title: string
  content: string
  mood: string
  date: string
}

interface JournalShellProps {
  initialEntries: JournalEntry[]
}

const todayISO = () => new Date().toISOString().slice(0, 10)

const formatDate = (iso: string) => {
  const d = new Date(iso)
  return d.toLocaleDateString(undefined, {
    weekday: "long",
    month: "long",
    day: "numeric",
    year: "numeric",
  })
}

const isToday = (iso: string) => {
  const d = new Date(iso)
  const today = new Date()
  return (
    d.getDate() === today.getDate() &&
    d.getMonth() === today.getMonth() &&
    d.getFullYear() === today.getFullYear()
  )
}

export function JournalShell({ initialEntries }: JournalShellProps) {
  const { success, error } = useToast()
  const [entries, setEntries] = useState<JournalEntry[]>(initialEntries)
  const [openForm, setOpenForm] = useState(false)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [deleteId, setDeleteId] = useState<string | null>(null)
  const [writingFor, setWritingFor] = useState<string>(todayISO())
  const [form, setForm] = useState<JournalInput>({
    title: "",
    content: "",
    mood: "",
    date: todayISO(),
  })
  const [creating, setCreating] = useState(false)

  const resetForm = () =>
    setForm({ title: "", content: "", mood: "", date: writingFor })

  const createEntry = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!form.title.trim()) {
      error("Missing title", "Please give your entry a title.")
      return
    }
    if (!form.content.trim()) {
      error("Missing entry", "Write something before saving the page.")
      return
    }

    setCreating(true)
    try {
      const res = await fetch("/api/journal", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...form,
          date: new Date(form.date).toISOString(),
        }),
      })

      const contentType = res.headers.get("content-type") ?? ""
      if (!res.ok || !contentType.includes("application/json")) {
        if (res.status === 401 || res.status === 302) {
          error("Not signed in", "Please sign in to write in your journal.")
        } else {
          error("Failed to save entry", `Server returned ${res.status}.`)
        }
        return
      }

      const data = await res.json()
      if (data.error) {
        error("Failed to save entry", String(data.error))
        return
      }

      setEntries((prev) => [data as JournalEntry, ...prev])
      resetForm()
      setOpenForm(false)
      setEditingId(null)
      success("Entry saved", "Your diary page is kept.")
    } catch {
      error("Connection error", "Could not reach the server.")
    } finally {
      setCreating(false)
    }
  }

  const updateEntry = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!editingId || !form.title.trim() || !form.content.trim()) return

    setCreating(true)
    try {
      const res = await fetch(`/api/journal/${editingId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...form,
          date: new Date(form.date).toISOString(),
        }),
      })
      if (!res.ok) {
        error("Failed to update entry", "Please try again.")
        return
      }

      const data = await res.json()
      setEntries((prev) =>
        prev.map((e) => (e.id === editingId ? { ...data, ...form } : e))
      )
      setEditingId(null)
      resetForm()
      setOpenForm(false)
      success("Entry updated", "Your diary page has been refreshed.")
    } catch {
      error("Connection error", "Could not reach the server.")
    } finally {
      setCreating(false)
    }
  }

  const deleteEntry = async () => {
    if (!deleteId) return
    setEntries((prev) => prev.filter((e) => e.id !== deleteId))
    try {
      await fetch(`/api/journal/${deleteId}`, { method: "DELETE" })
      success("Entry deleted", "The diary page was removed.")
    } catch {
      error("Failed to delete entry", "Please try again.")
      // Restore on failure is intentionally simple: page reload fixes it.
    } finally {
      setDeleteId(null)
    }
  }

  const startEdit = (entry: JournalEntry) => {
    setEditingId(entry.id)
    setForm({
      title: entry.title,
      content: entry.content,
      mood: entry.mood ?? "",
      date: new Date(entry.date).toISOString().slice(0, 10),
    })
    setOpenForm(true)
  }

  // Group entries by diary day, newest first.
  const byDate = new Map<string, JournalEntry[]>()
  for (const entry of entries.slice().sort((a, b) => {
    const d1 = new Date(a.date).getTime()
    const d2 = new Date(b.date).getTime()
    if (d2 !== d1) return d2 - d1
    return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
  })) {
    const key = new Date(entry.date).toISOString().slice(0, 10)
    const list = byDate.get(key) ?? []
    list.push(entry)
    byDate.set(key, list)
  }
  const days = Array.from(byDate.keys()).sort((a, b) => b.localeCompare(a))

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-theme-text">Journal</h1>
          <p className="text-theme-text-muted">
            Write your 2027 diary — one page at a time. Every entry is saved.
          </p>
        </div>
        <div className="flex items-center gap-3">
          <label className="input-label hidden sm:block">Write for</label>
          <input
            type="date"
            value={writingFor}
            onChange={(e) => setWritingFor(e.target.value)}
            className="input-field text-sm w-[160px]"
          />
          <button
            onClick={() => {
              resetForm()
              setEditingId(null)
              setOpenForm(true)
            }}
            className="btn-primary flex items-center gap-2 px-4 py-2 text-sm"
          >
            <Plus size={18} /> New page
          </button>
        </div>
      </div>

      {/* Write form */}
      {openForm && (
        <div className="glass-card p-5 rounded-xl border border-theme-border space-y-4">
          <form onSubmit={editingId ? updateEntry : createEntry} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="md:col-span-2">
                <label className="input-label">Title</label>
                <input
                  required
                  value={form.title}
                  onChange={(e) => setForm({ ...form, title: e.target.value })}
                  placeholder="What's on your mind today?"
                  className="input-field"
                />
              </div>
              <div>
                <label className="input-label">Date</label>
                <input
                  required
                  type="date"
                  value={form.date}
                  onChange={(e) => setForm({ ...form, date: e.target.value })}
                  className="input-field"
                />
              </div>
            </div>
            <div>
              <label className="input-label">Mood</label>
              <select
                value={form.mood}
                onChange={(e) => setForm({ ...form, mood: e.target.value })}
                className="input-field"
              >
                <option value="">— No mood —</option>
                {MOODS.map((m) => (
                  <option key={m.label} value={m.label}>
                    {m.emoji} {m.label}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="input-label">Entry</label>
              <textarea
                required
                value={form.content}
                onChange={(e) => setForm({ ...form, content: e.target.value })}
                rows={8}
                placeholder="Dear diary,"
                className="input-field font-serif text-theme-text"
              />
            </div>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => {
                  setOpenForm(false)
                  setEditingId(null)
                  resetForm()
                }}
                className="btn-ghost px-3 py-2 text-sm border"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={creating}
                className="btn-primary px-4 py-2 text-sm"
              >
                {creating ? "Saving…" : editingId ? "Update page" : "Save page"}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Entries grouped by day */}
      <div className="space-y-8">
        {days.length === 0 && (
          <div className="glass-card p-10 rounded-xl text-center">
            <p className="text-theme-text-muted">No diary pages yet.</p>
            <p className="text-theme-text-muted text-sm mt-2">
              Pick a date above and write your first entry.
            </p>
          </div>
        )}
        {days.map((dayKey) => {
          const dayEntries = byDate.get(dayKey) ?? []
          const first = dayEntries[0]
          const dayLabel = isToday(dayKey)
            ? `Today — ${formatDate(dayKey)}`
            : formatDate(dayKey)
          return (
            <section key={dayKey} className="space-y-4">
              <h2 className="flex items-center gap-2 text-sm font-bold uppercase tracking-wider text-theme-text-muted">
                <span className="w-px h-3 bg-theme-border mx-2"></span>
                {dayLabel}
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {dayEntries.map((entry) => (
                  <article
                    key={entry.id}
                    className="journal-page card p-0 rounded-xl overflow-hidden border border-journal-border relative"
                    style={{
                      backgroundColor: "var(--journal-paper)",
                      color: "var(--journal-ink)",
                      transform: "rotate(-0.6deg)",
                    }}
                  >
                    <div className="p-5 border-b border-journal-border flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <time
                          className="text-xs font-bold tracking-wider text-theme-accent uppercase"
                          dateTime={entry.date}
                        >
                          {isToday(entry.date) ? "Today" : formatDate(entry.date)}
                        </time>
                        {entry.mood && (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md border border-journal-border/60 bg-theme-bg-secondary/50 text-[var(--journal-mood)] text-xs font-medium">
                            {moodEmoji(entry.mood)} {entry.mood}
                          </span>
                        )}
                      </div>
                      <div className="flex gap-1">
                        <button
                          onClick={(ev) => {
                            ev.stopPropagation()
                            startEdit(entry)
                          }}
                          className="p-1.5 rounded hover:bg-theme-border text-theme-text-muted transition-colors"
                          title="Edit"
                        >
                          <Pencil size={14} />
                        </button>
                        <button
                          onClick={(ev) => {
                            ev.stopPropagation()
                            setDeleteId(entry.id)
                          }}
                          className="p-1.5 rounded hover:bg-theme-border text-theme-text-muted hover:text-red-500 transition-colors"
                          title="Delete"
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </div>
                    <div className="p-5">
                      {entry.title && (
                        <h3
                          className="font-serif font-bold text-xl text-theme-text mb-2 leading-tight"
                          style={{ fontFamily: '"Georgia", serif' }}
                        >
                          {entry.title}
                        </h3>
                      )}
                      <div
                        className="font-serif text-base text-theme-text leading-relaxed"
                        style={{ whiteSpace: "pre-line", fontFamily: '"Georgia", serif' }}
                      >
                        {entry.content}
                      </div>
                    </div>
                    <div className="px-5 pb-5 border-t border-journal-border flex items-center justify-between text-xs text-theme-text-muted">
                      <span className="font-medium">
                        {new Date(entry.createdAt).toLocaleTimeString(undefined, {
                          hour: "2-digit",
                          minute: "2-digit",
                        })}
                      </span>
                      {entry.updatedAt !== entry.createdAt && (
                        <span>edited</span>
                      )}
                    </div>
                  </article>
                ))}
              </div>
            </section>
          )
        })}
      </div>

      {/* Delete confirmation dialog */}
      <Dialog
        open={!!deleteId}
        onClose={() => setDeleteId(null)}
        title="Delete diary page?"
        description="This will permanently remove the entry. This cannot be undone."
        confirmLabel="Delete"
        cancelLabel="Cancel"
        destructive
        onConfirm={deleteEntry}
      />
    </div>
  )
}
