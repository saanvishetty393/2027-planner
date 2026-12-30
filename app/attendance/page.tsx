"use client"

import { useEffect, useState, useCallback } from "react"
import { Plus, Trash2, AlertTriangle } from "lucide-react"
import { attendanceSchema } from "@/lib/validations"

interface AttendanceRecord {
  id: string
  subject: string
  totalClasses: number
  attendedClasses: number
  percentage: number
  flagged: boolean
}

export default function AttendancePage() {
  const [records, setRecords] = useState<AttendanceRecord[]>([])
  const [loading, setLoading] = useState(true)
  const [openForm, setOpenForm] = useState(false)
  const [form, setForm] = useState({
    subject: "",
    totalClasses: 0,
    attendedClasses: 0,
  })

  const fetchRecords = useCallback(async () => {
    try {
      const res = await fetch("/api/attendance", { cache: "no-store" })
      if (res.ok) {
        const data = await res.json()
        setRecords(data)
      }
    } catch {
      // silent
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    fetchRecords()
  }, [fetchRecords])

  const addRecord = async (e: React.FormEvent) => {
    e.preventDefault()
    try {
      const res = await fetch("/api/attendance", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      })
      if (res.ok) {
        setForm({ subject: "", totalClasses: 0, attendedClasses: 0 })
        setOpenForm(false)
        fetchRecords()
      }
    } catch {
      // silent
    }
  }

  const updateRecord = async (id: string, field: string, value: number) => {
    try {
      await fetch("/api/attendance", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id, [field]: value }),
      })
      fetchRecords()
    } catch {
      // silent
    }
  }

  const deleteRecord = async (id: string) => {
    if (!confirm("Remove this subject?")) return
    try {
      await fetch(`/api/attendance?id=${id}`, { method: "DELETE" })
    } catch {
      // silent
    }
    setRecords((prev) => prev.filter((r) => r.id !== id))
  }

  const totalAttended = records.reduce((s, r) => s + r.attendedClasses, 0)
  const totalClasses = records.reduce((s, r) => s + r.totalClasses, 0)
  const overallPercentage =
    totalClasses > 0 ? Math.round((totalAttended / totalClasses) * 100) : 0
  const flaggedCount = records.filter((r) => r.flagged).length
  const flaggedPlural = flaggedCount !== 1 ? "s" : ""

  const summaryCardClass = `glass-card p-5 rounded-xl border-l-4 ${
    flaggedCount > 0 ? "border-red-500 bg-red-50/50" : "border-theme-accent bg-theme-accent/10"
  }`
  const summaryLabelClass = flaggedCount > 0 ? "text-red-800" : "text-theme-primary"
  const summaryValueClass = flaggedCount > 0 ? "text-red-700" : "text-theme-accent"

  if (loading) return (
    <div className="flex h-full items-center justify-center text-theme-text-muted">
      Loading attendance…
    </div>
  )

  return (
    <div className="space-y-6 animate-slide-up">
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-theme-text">Attendance</h1>
          <p className="text-theme-text-muted">
            Track university attendance. Subjects below <span className="font-medium">85%</span> are flagged.
          </p>
        </div>
        <button
          onClick={() => setOpenForm(true)}
          className="btn-primary flex items-center gap-2 px-4 py-2 text-sm"
        >
          <Plus size={18} /> Add subject
        </button>
      </div>

      {/* Add subject form */}
      {openForm && (
        <div className="glass-card p-5 rounded-xl border border-theme-border space-y-4">
          <form onSubmit={addRecord} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-medium text-theme-text-muted mb-1 uppercase">
                  Subject
                </label>
                <input
                  value={form.subject}
                  onChange={(e) => setForm({ ...form, subject: e.target.value })}
                  placeholder="e.g. Calculus I"
                  className="input-field"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-theme-text-muted mb-1 uppercase">
                  Total classes
                </label>
                <input
                  type="number"
                  value={form.totalClasses}
                  onChange={(e) =>
                    setForm({ ...form, totalClasses: Number(e.target.value) || 0 })
                  }
                  className="input-field"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-theme-text-muted mb-1 uppercase">
                  Classes attended
                </label>
                <input
                  type="number"
                  value={form.attendedClasses}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      attendedClasses: Number(e.target.value) || 0,
                    })
                  }
                  className="input-field"
                />
              </div>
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
                Save subject
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Summary */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="glass-card p-5 rounded-xl">
          <p className="text-xs font-medium text-theme-text-muted uppercase">
            Overall attendance
          </p>
          <p className="text-3xl font-bold text-theme-text">{overallPercentage}%</p>
        </div>
        <div className="glass-card p-5 rounded-xl">
          <p className="text-xs font-medium text-theme-text-muted uppercase">
            Subjects tracked
          </p>
          <p className="text-3xl font-bold text-theme-text">{records.length}</p>
        </div>
        <div className={summaryCardClass}>
          <p className={`text-xs font-medium uppercase ${summaryLabelClass}`}>
            Flagged: below 85%
          </p>
          <p className={`text-3xl font-bold ${summaryValueClass}`}>
            {flaggedCount}
          </p>
        </div>
      </div>

      {/* Records table */}
      <div className="glass-card p-5 rounded-xl border border-theme-border overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="border-b border-theme-border">
              <th className="pb-3 text-xs font-semibold text-theme-text-muted uppercase">
                Subject
              </th>
              <th className="pb-3 text-xs font-semibold text-theme-text-muted uppercase">
                Attended / Total
              </th>
              <th className="pb-3 text-xs font-semibold text-theme-text-muted uppercase">
                Percentage
              </th>
              <th className="pb-3 text-xs font-semibold text-theme-text-muted uppercase">
                Status
              </th>
              <th className="pb-3 text-xs font-semibold text-theme-text-muted uppercase text-right">
                Actions
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-theme-border">
            {records.length === 0 ? (
              <tr>
                <td colSpan={5} className="py-8 text-center text-theme-text-muted">
                  No subjects yet. Add your first subject to begin tracking.
                </td>
              </tr>
            ) : (
              records.map((r) => {
                const isFlagged = r.percentage < 85
                return (
                  <tr key={r.id} className="group">
                    <td className="py-4">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-full bg-theme-primary/10 flex items-center justify-center text-theme-primary font-bold text-xs">
                          {r.subject.charAt(0).toUpperCase()}
                        </div>
                        <span className="font-medium text-theme-text">
                          {r.subject}
                        </span>
                      </div>
                    </td>
                    <td className="py-4">
                      <div className="flex items-center gap-2">
                        <input
                          type="number"
                          value={r.attendedClasses}
                          onChange={(e) =>
                            updateRecord(
                              r.id,
                              "attendedClasses",
                              Number(e.target.value) || 0
                            )
                          }
                          className="w-16 p-1 text-xs rounded border border-theme-border bg-theme-bg-secondary text-theme-text focus:outline-none focus:ring-1 focus:ring-theme-accent"
                        />
                        <span className="text-xs text-theme-text-muted">/</span>
                        <input
                          type="number"
                          value={r.totalClasses}
                          onChange={(e) =>
                            updateRecord(r.id, "totalClasses", Number(e.target.value) || 0)
                          }
                          className="w-16 p-1 text-xs rounded border border-theme-border bg-theme-bg-secondary text-theme-text focus:outline-none focus:ring-1 focus:ring-theme-accent"
                        />
                      </div>
                    </td>
                    <td className="py-4">
                      <div className="progress-bar">
                        <div
                          className="progress-fill"
                          style={{
                            width: `${Math.min(r.percentage, 100)}%`,
                            background: isFlagged
                              ? "linear-gradient(90deg, #f87171, #ef4444)"
                              : "var(--theme-gradient)",
                          }}
                        />
                      </div>
                      <p className="text-xs mt-1 font-medium text-theme-text">
                        {r.percentage.toFixed(0)}%
                      </p>
                    </td>
                    <td className="py-4">
                      <span
                        className={`px-2 py-1 rounded text-xs font-bold border ${
                          isFlagged
                            ? "bg-red-50 text-red-700 border-red-200"
                            : "bg-emerald-50 text-emerald-700 border-emerald-200"
                        }`}
                      >
                        {isFlagged ? "Low" : "OK"}
                      </span>
                    </td>
                    <td className="py-4 text-right">
                      <button
                        onClick={() => deleteRecord(r.id)}
                        className="p-1.5 rounded hover:bg-theme-border text-theme-text-muted hover:text-red-500 transition-colors"
                      >
                        <Trash2 size={16} />
                      </button>
                    </td>
                  </tr>
                )
              })
            )}
          </tbody>
        </table>
      </div>

      {flaggedCount > 0 && (
        <div className="glass-card p-4 rounded-xl border-l-4 border-red-500 bg-red-50/50">
          <div className="flex items-center gap-2">
            <AlertTriangle size={18} className="text-red-600" />
            <span className="text-sm font-medium text-red-800">
              {flaggedCount} subject{flaggedPlural} below 85% attendance.
            </span>
          </div>
          <p className="text-sm text-red-700 mt-1">
            Attend more classes in these subjects to bring your percentage back up.
          </p>
        </div>
      )}
    </div>
  )
}
