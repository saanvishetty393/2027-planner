"use client"

import { useCallback, useState, useRef, useEffect } from "react"
import { CheckCircle2, AlertCircle, X } from "lucide-react"

export type ToastType = "success" | "error"

export interface Toast {
  id: string
  type: ToastType
  title: string
  message?: string
}

const TOAST_LIMIT = 5
const TOAST_REMOVE_DELAY = 4000

export function useToast() {
  const [toasts, setToasts] = useState<Toast[]>([])

  const toast = useCallback((type: ToastType, title: string, message?: string) => {
    const id = Math.random().toString(36).slice(2, 10)
    setToasts((prev) => [
      ...prev,
      { id, type, title, message },
    ])
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id))
    }, TOAST_REMOVE_DELAY)
  }, [])

  const success = useCallback((title: string, message?: string) => {
    toast("success", title, message)
  }, [toast])

  const error = useCallback((title: string, message?: string) => {
    toast("error", title, message)
  }, [toast])

  const remove = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id))
  }, [])

  return { toasts, success, error, remove }
}

export function ToastContainer() {
  const { toasts, remove } = useToast()

  return (
    <div className="fixed top-4 right-4 z-50 flex flex-col gap-2 pointer-events-none">
      {toasts.map((t) => (
        <div
          key={t.id}
          className={`pointer-events-auto toast ${
            t.type === "success" ? "toast-success" : "toast-error"
          }`}
        >
          <div className="flex items-start gap-3">
            {t.type === "success" ? (
              <CheckCircle2 size={18} className="text-theme-accent shrink-0 mt-0.5" />
            ) : (
              <AlertCircle size={18} className="text-red-500 shrink-0 mt-0.5" />
            )}
            <div className="flex-1">
              <p className="font-medium text-theme-text">{t.title}</p>
              {t.message && (
                <p className="text-sm text-theme-text-muted mt-0.5">{t.message}</p>
              )}
            </div>
            <button
              onClick={() => remove(t.id)}
              className="p-1 hover:bg-theme-border rounded transition-colors"
            >
              <X size={14} className="text-theme-text-muted" />
            </button>
          </div>
        </div>
      ))}
    </div>
  )
}