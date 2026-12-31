"use client"

import { useState, useCallback } from "react"
import { Bell, Mail, CheckCircle2, Clock, X, Trash2 } from "lucide-react"
import { notificationSchema } from "@/lib/validations"
import { useToast } from "@/components/ui/toast"
import { Dialog } from "@/components/ui/dialog"

interface Notification {
  id: string
  title: string
  message?: string | null
  type: string
  channel: string
  scheduledFor: string
  sent: boolean
  read: boolean
}

const TYPE_ICONS: Record<string, React.ElementType> = {
  EVENT: Bell,
  EXAM: Clock,
  BIRTHDAY: Bell,
  GOAL: CheckCircle2,
  REMINDER: Clock,
  SYSTEM: Mail,
}

interface NotificationsShellProps {
  initialNotifications: Notification[]
}

export function NotificationsShell({ initialNotifications }: NotificationsShellProps) {
  const { success, error } = useToast()
  const [notifications, setNotifications] = useState<Notification[]>(initialNotifications)
  const [openForm, setOpenForm] = useState(false)
  const [form, setForm] = useState({
    title: "",
    message: "",
    type: "REMINDER" as string,
    channel: "IN_APP" as "IN_APP" | "EMAIL",
    scheduledFor: new Date().toISOString(),
  })
  const [creating, setCreating] = useState(false)
  const [deleteId, setDeleteId] = useState<string | null>(null)

  const deleteNotification = async (id: string) => {
    setNotifications((prev) => prev.filter((n) => n.id !== id))
    try {
      await fetch(`/api/notifications?id=${id}`, { method: "DELETE" })
      success("Reminder deleted", "The reminder has been removed.")
    } catch {
      error("Failed to delete reminder", "Please try again.")
    }
    setDeleteId(null)
  }

  const markRead = async (id: string, read: boolean) => {
    try {
      const res = await fetch("/api/notifications", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id, read }),
      })
      if (res.ok) {
        setNotifications((prev) =>
          prev.map((n) => (n.id === id ? { ...n, read } : n))
        )
      } else {
        error("Failed to update notification", "Please try again.")
      }
    } catch {
      error("Connection error", "Could not reach the server.")
    }
  }

  const addNotification = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!form.title.trim()) {
      error("Missing title", "Please enter a reminder title.")
      return
    }
    if (!form.scheduledFor) {
      error("Missing date", "Please select a scheduled date and time.")
      return
    }
    setCreating(true)
    try {
      const res = await fetch("/api/notifications", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...form,
          scheduledFor: new Date(form.scheduledFor).toISOString(),
        }),
      })
      const contentType = res.headers.get("content-type") ?? ""
      if (!res.ok || !contentType.includes("application/json")) {
        if (res.status === 401 || res.status === 302) {
          error("Not signed in", "Please sign in to add reminders.")
        } else {
          error("Failed to add reminder", `Server returned ${res.status}.`)
        }
        return
      }
      const data = await res.json()
      if (data.error) {
        error("Failed to add reminder", String(data.error))
        return
      }
      setNotifications((prev) => [data, ...prev])
      setForm({
        title: "",
        message: "",
        type: "REMINDER",
        channel: "IN_APP",
        scheduledFor: new Date().toISOString(),
      })
      setOpenForm(false)
      success("Reminder scheduled", "Your reminder has been created.")
    } catch {
      error("Connection error", "Could not reach the server.")
    } finally {
      setCreating(false)
    }
  }

  const unread = notifications.filter((n) => !n.read)
  const read = notifications.filter((n) => n.read)
  const unreadCount = unread.length

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-theme-text">Notifications</h1>
          <p className="text-theme-text-muted">
            Reminders before and on the day of your events, exams &amp; birthdays.
          </p>
        </div>
        <button
          onClick={() => setOpenForm(true)}
          className="btn-primary flex items-center gap-2 px-4 py-2 text-sm"
        >
          <Bell size={18} /> Add reminder
        </button>
      </div>

      {/* Add reminder form */}
      {openForm && (
        <div className="glass-card p-5 rounded-xl border border-theme-border space-y-4">
          <form onSubmit={addNotification} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <div>
                <label className="block text-xs font-medium text-theme-text-muted mb-1 uppercase">
                  Title
                </label>
                <input
                  value={form.title}
                  onChange={(e) => setForm({ ...form, title: e.target.value })}
                  placeholder="e.g. Math exam reminder"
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
                  <option value="REMINDER">Reminder</option>
                  <option value="EXAM">Exam</option>
                  <option value="EVENT">Event</option>
                  <option value="BIRTHDAY">Birthday</option>
                  <option value="GOAL">Goal</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium text-theme-text-muted mb-1 uppercase">
                  Channel
                </label>
                <select
                  value={form.channel}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      channel: e.target.value as "IN_APP" | "EMAIL",
                    })
                  }
                  className="input-field"
                >
                  <option value="IN_APP">In-app</option>
                  <option value="EMAIL">Email</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium text-theme-text-muted mb-1 uppercase">
                  Scheduled for
                </label>
                <input
                  type="datetime-local"
                  value={form.scheduledFor}
                  onChange={(e) => setForm({ ...form, scheduledFor: e.target.value })}
                  className="input-field"
                />
              </div>
            </div>
            <div>
              <label className="block text-xs font-medium text-theme-text-muted mb-1 uppercase">
                Message
              </label>
              <textarea
                value={form.message}
                onChange={(e) => setForm({ ...form, message: e.target.value })}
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
                {creating ? "Scheduling…" : "Schedule"}
              </button>
            </div>
          </form>
        </div>
      )}

      <section>
        <div className="flex items-center gap-2 mb-2">
          <span className="text-xs font-medium text-theme-text-muted uppercase">
            Unread: {unreadCount}
          </span>
        </div>

        <div className="glass-card p-5 rounded-xl border border-theme-border space-y-3">
          {unread.length === 0 ? (
            <div className="text-center py-8 text-theme-text-muted">
              <Bell size={32} className="mx-auto mb-2 opacity-40" />
              <p>No unread notifications.</p>
            </div>
          ) : (
            unread.map((n) => {
              const Icon = TYPE_ICONS[n.type] || Bell
              return (
                <div
                  key={n.id}
                  className="p-4 rounded-xl border border-theme-accent/50 bg-theme-accent/10 flex items-center justify-between group animate-slide-up"
                >
                  <div className="flex items-center gap-3 flex-1">
                    <div className="p-2 rounded bg-theme-primary/10 text-theme-primary shrink-0">
                      <Icon size={18} />
                    </div>
                    <div>
                      <p className="font-medium text-theme-text">{n.title}</p>
                      <p className="text-xs text-theme-text-muted">
                        {n.type} • {n.channel} •{" "}
                        {new Date(n.scheduledFor).toLocaleString(undefined, {
                          month: "short",
                          day: "numeric",
                          hour: "2-digit",
                          minute: "2-digit",
                        })}
                      </p>
                      {n.message && (
                        <p className="text-xs text-theme-text-muted mt-1 line-clamp-1">
                          {n.message}
                        </p>
                      )}
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => markRead(n.id, true)}
                      className="p-1.5 rounded hover:bg-theme-border text-theme-text-muted"
                      title="Mark as read"
                    >
                      <CheckCircle2 size={16} className="opacity-0 group-hover:opacity-100" />
                    </button>
                    <button
                      onClick={(ev) => {
                        ev.stopPropagation()
                        setDeleteId(n.id)
                      }}
                      className="p-1.5 rounded hover:bg-theme-border text-theme-text-muted hover:text-red-500 transition-colors"
                      title="Delete"
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                </div>
              )
            })
          )}
        </div>
      </section>

      {read.length > 0 && (
        <section className="mt-6">
          <div className="flex items-center gap-2 mb-2">
            <span className="text-xs font-medium text-theme-text-muted uppercase">
              Read ({read.length})
            </span>
          </div>
          <div className="glass-card p-5 rounded-xl border border-theme-border space-y-3 opacity-60">
            {read.map((n) => {
              const Icon = TYPE_ICONS[n.type] || Bell
              return (
                <div
                  key={n.id}
                  className="p-4 rounded-xl border border-theme-border bg-theme-bg-secondary flex items-center justify-between group animate-slide-up"
                >
                  <div className="flex items-center gap-3 flex-1">
                    <div className="p-2 rounded bg-theme-primary/10 text-theme-primary shrink-0 opacity-50">
                      <Icon size={18} />
                    </div>
                    <div>
                      <p className="font-medium text-theme-text text-theme-text-muted">
                        {n.title}
                      </p>
                      <p className="text-xs text-theme-text-muted">
                        {n.type} • {n.channel} •{" "}
                        {new Date(n.scheduledFor).toLocaleString(undefined, {
                          month: "short",
                          day: "numeric",
                          hour: "2-digit",
                          minute: "2-digit",
                        })}
                      </p>
                      {n.message && (
                        <p className="text-xs text-theme-text-muted mt-1 line-clamp-1 opacity-80">
                          {n.message}
                        </p>
                      )}
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => markRead(n.id, false)}
                      className="p-1.5 rounded hover:bg-theme-border text-theme-text-muted"
                      title="Mark as unread"
                    >
                      <X size={16} className="opacity-0 group-hover:opacity-100" />
                    </button>
                    <button
                      onClick={(ev) => {
                        ev.stopPropagation()
                        setDeleteId(n.id)
                      }}
                      className="p-1.5 rounded hover:bg-theme-border text-theme-text-muted hover:text-red-500 transition-colors"
                      title="Delete"
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                </div>
              )
            })}
          </div>
        </section>
      )}

      <div className="text-xs text-theme-text-muted text-center mt-4">
        Email reminders require{" "}
        <a
          href="https://resend.com"
          target="_blank"
          rel="noopener noreferrer"
          className="text-theme-primary hover:underline"
        >
          Resend
        </a>
        {" configured in your environment."}
      </div>

      {/* Delete confirmation dialog */}
      <Dialog
        open={!!deleteId}
        onClose={() => setDeleteId(null)}
        title="Delete reminder?"
        description="This reminder will be permanently removed."
        confirmLabel="Delete"
        cancelLabel="Cancel"
        destructive
        onConfirm={() => deleteNotification(deleteId!)}
      />
    </div>
  )
}
