"use client"

import Link from "next/link"
import { useEffect, useState } from "react"

export default function SignInPage({
  searchParams,
}: {
  searchParams?: { error?: string }
}) {
  const [csrfToken, setCsrfToken] = useState<string | null>(null)
  const error = searchParams?.error
  const errorMessage =
    error === "Credentials"
      ? "Invalid email or password"
      : error === "Callback"
        ? "Authentication failed. Please try again."
        : error
          ? "Sign in failed. Please try again."
          : null

  useEffect(() => {
    fetch("/api/auth/csrf")
      .then((res) => res.json())
      .then((data) => {
        if (data.csrfToken) setCsrfToken(data.csrfToken)
      })
      .catch(() => {})
  }, [])

  if (!csrfToken) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-theme-bg px-4">
        <div className="w-full max-w-md space-y-8 animate-fade-in">
          <div className="text-center">
            <h1 className="text-3xl font-bold text-theme-text tracking-tight">
              SASH's<span className="text-theme-accent"> PA</span>
            </h1>
            <p className="mt-2 text-theme-text-muted">Loading...</p>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-theme-bg px-4">
      <div className="w-full max-w-md space-y-8 animate-fade-in">
        <div className="text-center">
          <h1 className="text-3xl font-bold text-theme-text tracking-tight">
            SASH's<span className="text-theme-accent"> PA</span>
          </h1>
          <p className="mt-2 text-theme-text-muted">
            Sign in to organize your goals, exercise, tasks, calendar &
            attendance.
          </p>
          {errorMessage && (
            <p className="mt-2 text-xs text-red-500">{errorMessage}</p>
          )}
        </div>

        <form
          action="/api/auth/callback/credentials"
          method="POST"
          className="space-y-4"
        >
          <input type="hidden" name="csrfToken" value={csrfToken} />
          <input type="hidden" name="callbackUrl" value="/" />
          <div>
            <label className="block text-sm font-medium text-theme-text mb-2">
              Email address
            </label>
            <input
              name="email"
              type="email"
              placeholder="you@example.com"
              className="w-full pl-9 pr-3 py-2.5 rounded-lg border border-theme-border bg-theme-bg-secondary text-theme-text placeholder-theme-text-muted focus:outline-none focus:ring-2 focus:ring-theme-accent"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-theme-text mb-2">
              Password
            </label>
            <input
              name="password"
              type="password"
              placeholder="••••••••"
              className="w-full pl-9 pr-3 py-2.5 rounded-lg border border-theme-border bg-theme-bg-secondary text-theme-text placeholder-theme-text-muted focus:outline-none focus:ring-2 focus:ring-theme-accent"
              required
            />
          </div>

          <button type="submit" className="btn-primary w-full py-3 text-base">
            Proceed
          </button>
        </form>

        <p className="text-center text-xs text-theme-text-muted">
          Don't have an account? Signing up with a new email automatically
          creates your account.
        </p>
      </div>
    </div>
  )
}
