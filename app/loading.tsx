export default function Loading() {
  return (
    <div className="flex h-full items-center justify-center">
      <div className="flex flex-col items-center gap-3 animate-pulse-soft">
        <div className="w-12 h-12 rounded-full border-4 border-theme-accent border-t-transparent rounded-full animate-[spin_1s_linear_infinite]" />
        <p className="text-sm text-theme-text-muted">Loading...</p>
      </div>
    </div>
  )
}
