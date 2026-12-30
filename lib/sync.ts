/**
 * localStorage sync layer.
 *
 * The backend (PostgreSQL via Prisma) is the source of truth, but every write
 * is also mirrored to localStorage so the app works offline and loads instantly.
 * On read, we try the backend first and fall back to localStorage; on write we
 * write locally first (optimistic) then push to the API.
 */

const PREFIX = "planner_v1_"

export function storageKey(entity: string) {
  return `${PREFIX}${entity}`
}

export function getLocal<T>(entity: string, fallback: T): T {
  if (typeof window === "undefined") return fallback
  try {
    const raw = window.localStorage.getItem(storageKey(entity))
    if (!raw) return fallback
    return JSON.parse(raw) as T
  } catch {
    return fallback
  }
}

export function setLocal<T>(entity: string, value: T): void {
  if (typeof window === "undefined") return
  try {
    window.localStorage.setItem(storageKey(entity), JSON.stringify(value))
  } catch {
    // quota exceeded or private mode — ignore
  }
}

export function removeLocal(entity: string): void {
  if (typeof window === "undefined") return
  window.localStorage.removeItem(storageKey(entity))
}

export function isOnline(): boolean {
  return typeof navigator !== "undefined" ? navigator.onLine : true
}

export type SyncStatus = "synced" | "pending" | "offline"

export function getSyncStatus(entity: string): SyncStatus {
  if (!isOnline()) return "offline"
  const last = getLocal<{ lastSyncedAt: number }>(`${entity}_meta`, {
    lastSyncedAt: 0,
  })
  const now = Date.now()
  // consider stale if older than 5 minutes
  return now - last.lastSyncedAt > 5 * 60 * 1000 ? "pending" : "synced"
}

export function markSynced(entity: string): void {
  setLocal(`${entity}_meta`, { lastSyncedAt: Date.now() })
}
