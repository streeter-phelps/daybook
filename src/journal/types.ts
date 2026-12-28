export const MOODS = ['rough', 'low', 'okay', 'good', 'great'] as const
export type Mood = (typeof MOODS)[number]

export const ENERGY = ['low', 'medium', 'high'] as const
export type Energy = (typeof ENERGY)[number]

export const label = (value: string) => value[0].toUpperCase() + value.slice(1)

/** The parts of an entry the user fills in. */
export interface EntryFields {
  date: string
  title: string
  body: string
  mood: Mood | null
  energy: Energy | null
  sleepHours: number | null
  goodThing: string
  tags: string[]
}

export interface Entry extends EntryFields {
  id: string
  createdAt: number
  updatedAt: number
}

export const blankFields = (date: string): EntryFields => ({
  date,
  title: '',
  body: '',
  mood: null,
  energy: null,
  sleepHours: null,
  goodThing: '',
  tags: [],
})

export const hasContent = (f: EntryFields) =>
  Boolean(
    f.title.trim() ||
      f.body.trim() ||
      f.goodThing.trim() ||
      f.mood ||
      f.energy ||
      f.sleepHours !== null ||
      f.tags.length,
  )

/** A display title for entries that were saved without one. */
export function entryTitle(f: EntryFields): string {
  const firstLine = f.body.trim().split('\n')[0]
  if (f.title.trim()) return f.title.trim()
  if (firstLine) return firstLine.length > 70 ? `${firstLine.slice(0, 70).trimEnd()}…` : firstLine
  return f.mood ? `Feeling ${f.mood}` : 'Untitled entry'
}
