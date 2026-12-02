// Last-known rows per query (stale-while-revalidate): revisiting a tab paints this instantly while the
// page refetches as before. Keys include the user id, and sign-out clears everything.
// ponytail: in-memory per tab only; reach for TanStack Query if pages start sharing mutations/invalidation.
const store = new Map<string, unknown>()

export function peekCached<T>(key: string): T | undefined {
  return store.get(key) as T | undefined
}

export function remember<T>(key: string, value: T): T {
  store.set(key, value)
  return value
}

export function forgetCachedData() {
  store.clear()
}
