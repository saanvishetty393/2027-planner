"use client"

import { useEffect, useState, useCallback, useMemo } from "react"
import { ChevronLeft, ChevronRight, Calendar as CalendarIcon, Plus } from "lucide-react"
import { Dialog } from "@/components/ui/dialog"
import { useToast } from "@/components/ui/toast"

const MONTHS = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December",
]
const WEEKDAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"]

interface CalendarEvent {
  id: string
  title: string
  type: string
  startDateTime: string
  endDateTime: string
  location?: string | null
  description?: string | null
}

type View = "month" | "week" | "day"

export default function CalendarPage() {
  const { success, error } = useToast()
  const [view, setView] = useState<View>("month")
  const [focusDate, setFocusDate] = useState(new Date())
  const [events, setEvents] = useState<CalendarEvent[]>([])
  const [loading, setLoading] = useState(true)
  const [openForm, setOpenForm] = useState(false)
  const [deleteId, setDeleteId] = useState<string | null>(null)
  const [form, setForm] = useState({
    title: "",
    type: "EVENT" as "EXAM" | "EVENT" | "BIRTHDAY",
    date: new Date().toISOString().split("T")[0],
    startTime: "09:00",
    endTime: "10:00",
    location: "",
    description: "",
    allDay: false,
  })
  const [creating, setCreating] = useState(false)

  const fetchEvents = useCallback(async () => {
    try {
      const start = new Date(focusDate)
      start.setDate(1)
      start.setMonth(start.getMonth() - 1)
      const end = new Date(focusDate)
      end.setMonth(end.getMonth() + 2)
      const res = await fetch(
        `/api/events?start=${start.toISOString()}&end=${end.toISOString()}`,
        { cache: "no-store" }
      )
      if (res.ok) {
        const data = await res.json()
        setEvents(data)
      } else {
        error("Failed to load events", "Please check your connection.")
      }
    } catch {
      error("Connection error", "Could not reach the server.")
    } finally {
      setLoading(false)
    }
  }, [focusDate, error])

  useEffect(() => {
    fetchEvents()
  }, [fetchEvents])

  const year = focusDate.getFullYear()
  const month = focusDate.getMonth()

  const firstDayOfMonth = new Date(year, month, 1).getDay()
  const daysInMonth = new Date(year, month + 1, 0).getDate()
  const prevMonthDays = new Date(year, month, 0).getDate()

  const days = useMemo(() => {
    const arr: { date: number; monthOffset: number; fullDate: Date }[] = []
    for (let i = 0; i < firstDayOfMonth; i++) {
      arr.push({ date: prevMonthDays - firstDayOfMonth + i + 1, monthOffset: -1, fullDate: new Date(year, month - 1, prevMonthDays - firstDayOfMonth + i + 1) })
    }
    for (let i = 1; i <= daysInMonth; i++) {
      arr.push({ date: i, monthOffset: 0, fullDate: new Date(year, month, i) })
    }
    const remaining = 42 - arr.length
    for (let i = 1; i <= remaining; i++) {
      arr.push({ date: i, monthOffset: 1, fullDate: new Date(year, month + 1, i) })
    }
    return arr
  }, [year, month, firstDayOfMonth, daysInMonth, prevMonthDays])

  const today = new Date()
  today.setHours(0, 0, 0, 0)

  const eventsByDay = useMemo(() => {
    const map: Record<string, CalendarEvent[]> = {}
    events.forEach((e) => {
      const d = new Date(e.startDateTime)
      d.setHours(0, 0, 0, 0)
      const key = d.toISOString()
      if (!map[key]) map[key] = []
      map[key].push(e)
    })
    return map
  }, [events])

  const typeColor = (type: string) => {
    if (type === "EXAM") return "bg-red-50 text-red-700 border-red-200"
    if (type === "BIRTHDAY") return "bg-pink-50 text-pink-700 border-pink-200"
    return "bg-theme-primary/10 text-theme-primary border-theme-primary/20"
  }

  const addEvent = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!form.title.trim()) {
      error("Missing title", "Please enter an event title.")
      return
    }
    const start = new Date(`${form.date}T${form.startTime}:00`)
    const end = new Date(`${form.date}T${form.endTime}:00`)
    if (isNaN(start.getTime()) || isNaN(end.getTime())) {
      error("Invalid date/time", "Please select a valid date and time.")
      return
    }
    if (end <= start) {
      error("Invalid time range", "End time must be after start time.")
      return
    }
    setCreating(true)
    try {
      const res = await fetch("/api/events", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...form,
          startDateTime: start.toISOString(),
          endDateTime: end.toISOString(),
        }),
      })
      const contentType = res.headers.get("content-type") ?? ""
      if (!res.ok || !contentType.includes("application/json")) {
        if (res.status === 401 || res.status === 302) {
          error("Not signed in", "Please sign in to add events.")
        } else {
          error("Failed to add event", `Server returned ${res.status}.`)
        }
        return
      }
      const data = await res.json()
      if (data.error) {
        error("Failed to add event", String(data.error))
        return
      }
      setForm({ title: "", type: "EVENT", date: new Date().toISOString().split("T")[0], startTime: "09:00", endTime: "10:00", location: "", description: "", allDay: false })
      setOpenForm(false)
      fetchEvents()
      success("Event added", "Your event has been saved.")
    } catch {
      error("Connection error", "Could not reach the server.")
    } finally {
      setCreating(false)
    }
  }

  const deleteEvent = async (id: string) => {
    setEvents((prev) => prev.filter((e) => e.id !== id))
    try {
      await fetch(`/api/events?id=${id}`, { method: "DELETE" })
      success("Event deleted", "The event has been removed.")
    } catch {
      fetchEvents()
      error("Failed to delete event", "Please try again.")
    }
    setDeleteId(null)
  }

  const prevMonth = () => setFocusDate((d) => new Date(d.getFullYear(), d.getMonth() - 1, 1))
  const nextMonth = () => setFocusDate((d) => new Date(d.getFullYear(), d.getMonth() + 1, 1))
  const goToday = () => setFocusDate(new Date())

  const isSameDay = (d1: Date, d2: Date) => d1.toDateString() === d2.toDateString()

  if (loading) {
    return (
      <div className="flex h-full items-center justify-center">
        <div className="flex flex-col items-center gap-4 text-theme-text-muted">
          <div className="skeleton w-24 h-24 rounded-full" />
          <p className="text-sm font-medium animate-pulse">Loading calendar…</p>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-theme-text">Calendar</h1>
          <p className="text-theme-text-muted">
            Track exams, events &amp; birthdays across 2027.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={() => setView("month")}
            className={`px-3 py-1.5 rounded text-xs font-medium border transition-colors ${
              view === "month"
                ? "bg-theme-accent text-white border-theme-accent"
                : "border-theme-border text-theme-text-muted hover:bg-theme-border"
            }`}
          >
            Month
          </button>
          <button
            onClick={() => setView("week")}
            className={`px-3 py-1.5 rounded text-xs font-medium border transition-colors ${
              view === "week"
                ? "bg-theme-accent text-white border-theme-accent"
                : "border-theme-border text-theme-text-muted hover:bg-theme-border"
            }`}
          >
            Week
          </button>
          <button
            onClick={() => setView("day")}
            className={`px-3 py-1.5 rounded text-xs font-medium border transition-colors ${
              view === "day"
                ? "bg-theme-accent text-white border-theme-accent"
                : "border-theme-border text-theme-text-muted hover:bg-theme-border"
            }`}
          >
            Day
          </button>
          <button
            onClick={() => setOpenForm(true)}
            className="btn-primary flex items-center gap-2 px-4 py-2 text-sm"
          >
            <Plus size={16} /> Add
          </button>
        </div>
      </div>

      {/* Add event form */}
      {openForm && (
        <div className="glass-card p-5 rounded-xl border border-theme-border space-y-4">
          <form onSubmit={addEvent} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <div>
                <label className="input-label">Title</label>
                <input
                  value={form.title}
                  onChange={(e) => setForm({ ...form, title: e.target.value })}
                  placeholder="e.g. Math final"
                  className="input-field"
                />
              </div>
              <div>
                <label className="input-label">Type</label>
                <select
                  value={form.type}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      type: e.target.value as "EXAM" | "EVENT" | "BIRTHDAY",
                    })
                  }
                  className="input-field"
                >
                  <option value="EVENT">Event</option>
                  <option value="EXAM">Exam</option>
                  <option value="BIRTHDAY">Birthday</option>
                </select>
              </div>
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
                    checked={form.allDay}
                    onChange={(e) => setForm({ ...form, allDay: e.target.checked })}
                    className="checkbox"
                  />
                  All day
                </label>
              </div>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="input-label">Start time</label>
                <input
                  type="time"
                  value={form.startTime}
                  onChange={(e) => setForm({ ...form, startTime: e.target.value })}
                  className="input-field"
                />
              </div>
              <div>
                <label className="input-label">End time</label>
                <input
                  type="time"
                  value={form.endTime}
                  onChange={(e) => setForm({ ...form, endTime: e.target.value })}
                  className="input-field"
                />
              </div>
            </div>
            <div>
              <label className="input-label">Location</label>
              <input
                value={form.location}
                onChange={(e) => setForm({ ...form, location: e.target.value })}
                placeholder="e.g. Lecture Hall A"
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
                {creating ? "Saving…" : "Save event"}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Month view */}
      {view === "month" && (
        <div className="glass-card p-5 rounded-xl border border-theme-border">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-xl font-bold text-theme-text">
                {MONTHS[month]} {year}
              </h2>
            </div>
            <div className="flex items-center gap-2">
              <button onClick={prevMonth} className="p-2 rounded hover:bg-theme-border text-theme-text-muted">
                <ChevronLeft size={18} />
              </button>
              <button onClick={goToday} className="text-xs font-medium text-theme-primary hover:underline">
                Today
              </button>
              <button onClick={nextMonth} className="p-2 rounded hover:bg-theme-border text-theme-text-muted">
                <ChevronRight size={18} />
              </button>
            </div>
          </div>

          <div className="grid grid-cols-7 gap-1">
            {WEEKDAYS.map((wd) => (
              <div key={wd} className="text-center text-xs font-semibold text-theme-text-muted py-2">
                {wd}
              </div>
            ))}
            {days.map((day) => {
              const fullDate = day.fullDate
              const isToday = isSameDay(fullDate, today)
              const isCurrentMonth = day.monthOffset === 0
              const dayEvents = eventsByDay[fullDate.toISOString()] || []

              return (
                <div
                  key={`${fullDate.toISOString()}-${day.date}`}
                  className={`calendar-day border-theme-border ${
                    !isCurrentMonth ? "opacity-40" : ""
                  } ${isToday ? "bg-theme-accent/10" : ""}`}
                >
                  <div className="flex flex-col items-center gap-1">
                    {!isCurrentMonth ? (
                      <span className="text-xs text-theme-text-muted">{day.date}</span>
                    ) : (
                      <span className={`text-sm font-medium ${
                        isToday ? "text-theme-accent font-bold" : "text-theme-text"
                      }`}>
                        {day.date}
                      </span>
                    )}
                    {isToday && <span className="today-ring" />}
                    <div className="flex gap-0.5 mt-1">
                      {dayEvents.slice(0, 3).map((e) => (
                        <span
                          key={e.id}
                          className={`px-1 py-0.5 rounded text-[10px] font-bold border ${typeColor(e.type)}`}
                          title={e.title}
                        >
                          {e.title.length > 6 ? e.title.slice(0, 6) + "…" : e.title}
                        </span>
                      ))}
                      {dayEvents.length > 3 && (
                        <span className="px-1 py-0.5 rounded text-[10px] font-bold border border-theme-border bg-theme-border text-theme-text-muted">
                          +{dayEvents.length - 3}
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              )
            })}
          </div>

          {/* Day detail list below month grid */}
          <div className="mt-6 space-y-3">
            <h3 className="text-lg font-bold text-theme-text">Events this month</h3>
            <div className="space-y-2">
              {Array.from({ length: daysInMonth }, (_, i) => {
                const d = new Date(year, month, i + 1)
                const dayEvents = eventsByDay[d.toISOString()] || []
                if (dayEvents.length === 0) return null
                return (
                  <div key={i} className="p-3 rounded-lg border border-theme-border bg-theme-bg-secondary">
                    <div className="flex items-center gap-2 mb-2">
                      <span className="text-xs font-bold text-theme-text-muted">
                        {MONTHS[month]} {i + 1}, {year}
                      </span>
                      {isSameDay(d, today) && (
                        <span className="text-[10px] font-bold text-theme-accent bg-theme-accent/10 px-1.5 py-0.5 rounded">
                          Today
                        </span>
                      )}
                    </div>
                    <div className="space-y-1">
                      {dayEvents.map((e) => (
                        <div
                          key={e.id}
                          className="flex items-center justify-between gap-2"
                        >
                          <div className="flex items-center gap-2">
                            <span className={`text-xs font-bold px-2 py-0.5 rounded border ${typeColor(e.type)}`}>
                              {e.type}
                            </span>
                            <span className="text-sm text-theme-text">{e.title}</span>
                          </div>
                          <button
                            onClick={() => setDeleteId(e.id)}
                            className="p-1 text-theme-text-muted hover:text-red-500"
                          >
                            <span className="sr-only">Delete</span>
                            <span aria-hidden="true">×</span>
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>
                )
              })}
              {events.length === 0 && (
                <p className="text-theme-text-muted text-sm text-center py-4">
                  No events this month. Add one to get started.
                </p>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Week view */}
      {view === "week" && (
        <div className="glass-card p-5 rounded-xl border border-theme-border">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-xl font-bold text-theme-text">
                Week of {MONTHS[focusDate.getMonth()]} {focusDate.getDate()}, {year}
              </h2>
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={() => setFocusDate((d) => new Date(d.getFullYear(), d.getMonth(), d.getDate() - 7))}
                className="p-2 rounded hover:bg-theme-border text-theme-text-muted"
              >
                <ChevronLeft size={18} />
              </button>
              <button onClick={goToday} className="text-xs font-medium text-theme-primary hover:underline">
                Today
              </button>
              <button
                onClick={() => setFocusDate((d) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + 7))}
                className="p-2 rounded hover:bg-theme-border text-theme-text-muted"
              >
                <ChevronRight size={18} />
              </button>
            </div>
          </div>

          <div className="grid grid-cols-7 gap-1 h-[600px]">
            {WEEKDAYS.map((wd) => (
              <div key={wd} className="text-center text-xs font-semibold text-theme-text-muted border-b border-theme-border pb-2">
                {wd}
              </div>
            ))}
            {(() => {
              const startOfWeek = new Date(focusDate)
              startOfWeek.setDate(focusDate.getDate() - focusDate.getDay())
              const weekDays = Array.from({ length: 7 }, (_, i) => {
                const d = new Date(startOfWeek)
                d.setDate(startOfWeek.getDate() + i)
                return d
              })
              return weekDays.map((d) => {
                const isToday = isSameDay(d, today)
                const dayEvents = eventsByDay[d.toISOString()] || []
                return (
                  <div
                    key={d.toISOString()}
                    className={`border-r border-theme-border flex flex-col ${
                      isToday ? "bg-theme-accent/20" : ""
                    }`}
                  >
                    <div className="p-2 text-xs font-bold text-theme-text-muted border-b border-theme-border/50">
                      {d.getDate()}
                      {isToday && <span className="ml-1 text-[10px] text-theme-accent">Today</span>}
                    </div>
                    <div className="flex-1 overflow-y-auto p-2 space-y-2">
                      {dayEvents.length === 0 && (
                        <div className="h-full flex items-center justify-center text-xs text-theme-text-muted italic">
                          No events
                        </div>
                      )}
                      {dayEvents.map((e) => (
                        <div
                          key={e.id}
                          className="p-2 rounded-lg border border-theme-border bg-theme-bg-secondary hover:bg-theme-accent/20 transition-colors group"
                        >
                          <div className="flex items-center justify-between mb-1">
                            <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded border ${typeColor(e.type)}`}>
                              {e.type}
                            </span>
                            <button
                              onClick={(ev) => {
                                ev.stopPropagation()
                                setDeleteId(e.id)
                              }}
                              className="p-1 text-theme-text-muted hover:text-red-500"
                              title="Delete"
                            >
                              <span className="sr-only">Delete</span>
                              <span aria-hidden="true">×</span>
                            </button>
                          </div>
                          <p className="text-sm font-medium text-theme-text line-clamp-1 truncate">
                            {e.title}
                          </p>
                          {e.location && (
                            <p className="text-xs text-theme-text-muted truncate">{e.location}</p>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                )
              })
            })()}
          </div>
        </div>
      )}

      {/* Day view */}
      {view === "day" && (
        <div className="glass-card p-5 rounded-xl border border-theme-border">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-xl font-bold text-theme-text">
                {MONTHS[focusDate.getMonth()]} {focusDate.getDate()}, {year}
              </h2>
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={() => setFocusDate((d) => new Date(d.getFullYear(), d.getMonth(), d.getDate() - 1))}
                className="p-2 rounded hover:bg-theme-border text-theme-text-muted"
              >
                <ChevronLeft size={18} />
              </button>
              <button onClick={goToday} className="text-xs font-medium text-theme-primary hover:underline">
                Today
              </button>
              <button
                onClick={() => setFocusDate((d) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + 1))}
                className="p-2 rounded hover:bg-theme-border text-theme-text-muted"
              >
                <ChevronRight size={18} />
              </button>
            </div>
          </div>
          <div className="border-t border-theme-border pt-4">
            <p className="text-theme-text-muted text-sm">
              Events on {focusDate.toLocaleDateString(undefined, { weekday: "long", month: "long", day: "numeric" })}:
            </p>
            <div className="mt-3 space-y-2">
              {(() => {
                const dayEvents = events.filter((e) => isSameDay(new Date(e.startDateTime), focusDate))
                if (dayEvents.length === 0) {
                  return (
                    <div className="text-center py-8 text-theme-text-muted">
                      <CalendarIcon size={32} className="mx-auto mb-2 opacity-40" />
                      <p>No events on this day.</p>
                    </div>
                  )
                }
                return dayEvents.map((e) => (
                  <div key={e.id} className="p-3 rounded-lg border border-theme-border bg-theme-bg-secondary flex items-center justify-between group">
                    <div>
                      <span className={`text-xs font-bold px-2 py-0.5 rounded border ${typeColor(e.type)}`}>
                        {e.type}
                      </span>
                      <p className="mt-1 font-medium text-theme-text">{e.title}</p>
                      {e.location && <p className="text-xs text-theme-text-muted">{e.location}</p>}
                    </div>
                    <button
                      onClick={(ev) => {
                        ev.stopPropagation()
                        setDeleteId(e.id)
                      }}
                      className="p-1 text-theme-text-muted hover:text-red-500"
                      title="Delete"
                    >
                      <span className="sr-only">Delete</span>
                      ×
                    </button>
                  </div>
                ))
              })()}
            </div>
          </div>
        </div>
      )}

      {/* Delete confirmation dialog */}
      <Dialog
        open={!!deleteId}
        onClose={() => setDeleteId(null)}
        title="Delete event?"
        description="This event will be permanently removed from your calendar."
        confirmLabel="Delete"
        cancelLabel="Cancel"
        destructive
        onConfirm={() => deleteEvent(deleteId!)}
      />
    </div>
  )
}