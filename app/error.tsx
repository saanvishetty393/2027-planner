"use client"

export default function Error({
  error,
  reset,
}: {
  error: Error
  reset: () => void
}) {
  return (
    <div className="flex h-full flex-col items-center justify-center text-center p-6">
      <h2 className="text-xl font-bold text-theme-text">Something went wrong</h2>
      <p className="text-theme-text-muted mt-2">{error.message}</p>
      <button
        onClick={() => reset()}
        className="mt-4 btn-primary px-4 py-2 text-sm"
      >
        Try again
      </button>
    </div>
  )
}
