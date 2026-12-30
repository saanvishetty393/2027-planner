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
        : error === "OAuthCallback"
          ? "Google sign-in failed. Please try again."
          : error === "OAuthSignIn"
            ? "Google sign-in failed. Please try again."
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
              2027<span className="text-theme-accent">Planner</span>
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
            2027<span className="text-theme-accent">Planner</span>
          </h1>
          <p className="mt-2 text-theme-text-muted">
            Sign in to organize your goals, exercise, tasks, calendar &
            attendance.
          </p>
          {errorMessage && (
            <p className="mt-2 text-xs text-red-500">{errorMessage}</p>
          )}
        </div>

        {/* Primary proceed button — Google sign in */}
        <Link
          href="/api/auth/signin/google?callbackUrl=/"
          className="w-full flex items-center justify-center gap-3 rounded-xl border border-theme-border bg-theme-gradient px-4 py-4 text-sm font-bold text-theme-text transition-all hover:shadow-lg hover:scale-[1.02] focus:outline-none focus:ring-2 focus:ring-theme-accent"
        >
          Continue with Google
        </Link>

        <div className="relative">
          <div className="absolute inset-0 flex items-center">
            <span className="w-full border-t border-theme-border"></span>
          </div>
          <div className="relative flex justify-center text-xs uppercase tracking-wider">
            <span className="px-2 bg-theme-bg-secondary text-theme-text-muted">
              Or continue with email
            </span>
          </div>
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
          Don't have an account?{" "}
          <Link
            href="/api/auth/signin/google?callbackUrl=/"
            className="text-theme-primary hover:underline font-medium"
          >
            Create one
          </Link>
        </p>
      </div>
    </div>
  )
}
