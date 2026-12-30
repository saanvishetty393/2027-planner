"use client"

import { useCallback, useState } from "react"
import { AlertTriangle } from "lucide-react"

export interface DialogProps {
  open: boolean
  onClose: () => void
  title: string
  description?: string
  confirmLabel?: string
  cancelLabel?: string
  onConfirm?: () => void
  destructive?: boolean
  children?: React.ReactNode
}

export function Dialog({
  open,
  onClose,
  title,
  description,
  confirmLabel = "Confirm",
  cancelLabel = "Cancel",
  onConfirm,
  destructive = false,
  children,
}: DialogProps) {
  if (!open) return null

  const handleConfirm = useCallback(() => {
    onConfirm?.()
    onClose()
  }, [onConfirm, onClose])

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center"
      onClick={onClose}
    >
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-black/40 backdrop-blur-sm"
        onClick={onClose}
      />
      {/* Dialog panel */}
      <div
        className="relative bg-theme-bg border border-theme-border rounded-xl shadow-lg p-6 w-full max-w-md mx-4 animate-slide-up"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start gap-3 mb-4">
          <AlertTriangle size={20} className="text-red-500 shrink-0 mt-0.5" />
          <div>
            <h2 className="text-lg font-bold text-theme-text">{title}</h2>
            {description && (
              <p className="text-sm text-theme-text-muted mt-1">{description}</p>
            )}
          </div>
        </div>

        {children && <div className="mb-6">{children}</div>}

        <div className="flex justify-end gap-3">
          <button
            onClick={onClose}
            className="btn-ghost px-4 py-2 text-sm border"
          >
            {cancelLabel}
          </button>
          <button
            onClick={handleConfirm}
            className={`px-4 py-2 text-sm font-medium rounded-lg transition-all ${
              destructive
                ? "bg-red-500 text-white hover:bg-red-600 shadow-sm"
                : "btn-primary"
            }`}
          >
            {confirmLabel}
          </button>
        </div>
      </div>
    </div>
  )
}