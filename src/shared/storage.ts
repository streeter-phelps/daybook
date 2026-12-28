import { useSyncExternalStore } from 'react'

/** A small observable value that components can subscribe to. */
export function createStore<T extends object>(initial: T) {
  let state = initial
  const listeners = new Set<() => void>()
  const get = () => state
  const subscribe = (listener: () => void) => {
    listeners.add(listener)
    return () => {
      listeners.delete(listener)
    }
  }
  return {
    get,
    set(patch: Partial<T>) {
      state = { ...state, ...patch }
      listeners.forEach((listener) => listener())
    },
    use: () => useSyncExternalStore(subscribe, get),
  }
}

/** Runs when another tab changes `key`, or clears storage. */
export function onStorageChange(key: string, listener: () => void) {
  window.addEventListener('storage', (event) => {
    if (event.key === key || event.key === null) listener()
  })
}

export const newId = () =>
  `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`

// Helpers for checking stored data, which may be old or damaged.

export const isObject = (v: unknown): v is Record<string, unknown> =>
  typeof v === 'object' && v !== null && !Array.isArray(v)
export const text = (v: unknown) => (typeof v === 'string' ? v : '')
export const textList = (v: unknown): string[] =>
  Array.isArray(v) ? v.filter((item) => typeof item === 'string') : []

export function read<T>(key: string, fallback: T, parse: (value: unknown) => { value: T; clean: boolean }): T {
  let raw: string | null = null
  try {
    raw = localStorage.getItem(key)
    if (raw === null) return fallback
    const { value, clean } = parse(JSON.parse(raw))
    if (!clean) keepUnreadable(key, raw)
    return value
  } catch {
    if (raw !== null) keepUnreadable(key, raw)
    return fallback
  }
}

/** Keep a copy of data we could not fully read, so the next save can't destroy it. */
function keepUnreadable(key: string, raw: string) {
  try {
    localStorage.setItem(`${key}.unreadable`, raw)
  } catch {
    // Storage is full or blocked; there is nowhere to keep a copy.
  }
}

/** Returns false if the browser refused the write. */
export function write(key: string, value: unknown): boolean {
  try {
    localStorage.setItem(key, JSON.stringify(value))
    return true
  } catch {
    return false
  }
}
