import { createStore } from './storage'

/** A short message shown at the bottom of the screen, optionally with Undo. */
export interface Notice {
  message: string
  undo?: () => void
}

const store = createStore<{ notice: Notice | null }>({ notice: null })

export const useNotice = () => store.use().notice
export const notify = (notice: Notice | null) => store.set({ notice })
