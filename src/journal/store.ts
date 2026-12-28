import { isDay } from '../shared/dates'
import { notify } from '../shared/notices'
import {
  createStore,
  isObject,
  newId,
  onStorageChange,
  read,
  text,
  textList,
  write,
} from '../shared/storage'
import { ENERGY, MOODS, type Entry, type EntryFields } from './types'

// Everything lives in localStorage. Drafts have their own key so autosaving a
// keystroke never rewrites the saved entries.
const ENTRIES_KEY = 'daybook.entries.v1'
const DRAFTS_KEY = 'daybook.drafts.v1'

/** Drafts are keyed `new:<date>` for new entries, or by id for edits. */
type Drafts = Record<string, EntryFields>

interface State {
  entries: Entry[]
  drafts: Drafts
}

function parseFields(v: unknown): EntryFields | null {
  if (!isObject(v) || !isDay(v.date)) return null
  return {
    date: v.date,
    title: text(v.title),
    body: text(v.body),
    mood: MOODS.find((m) => m === v.mood) ?? null,
    energy: ENERGY.find((e) => e === v.energy) ?? null,
    sleepHours: typeof v.sleepHours === 'number' ? v.sleepHours : null,
    goodThing: text(v.goodThing),
    tags: textList(v.tags),
  }
}

function parseEntry(v: unknown): Entry | null {
  const fields = parseFields(v)
  if (!fields || !isObject(v) || typeof v.id !== 'string') return null
  const createdAt = typeof v.createdAt === 'number' ? v.createdAt : 0
  const updatedAt = typeof v.updatedAt === 'number' ? v.updatedAt : createdAt
  return { ...fields, id: v.id, createdAt, updatedAt }
}

const readEntries = () =>
  read<Entry[]>(ENTRIES_KEY, [], (v) => {
    if (!Array.isArray(v)) return { value: [], clean: false }
    const value = v.map(parseEntry).filter((e) => e !== null)
    return { value: sort(value), clean: value.length === v.length }
  })

const readDrafts = () =>
  read<Drafts>(DRAFTS_KEY, {}, (v) => {
    if (!isObject(v)) return { value: {}, clean: false }
    const all = Object.entries(v)
    const good = all.flatMap(([key, d]) => {
      const fields = parseFields(d)
      return fields ? [[key, fields] as const] : []
    })
    return { value: Object.fromEntries(good), clean: good.length === all.length }
  })

/** Newest day first, then newest written first. */
const sort = (entries: Entry[]) =>
  entries.sort((a, b) => b.date.localeCompare(a.date) || b.createdAt - a.createdAt)

const store = createStore<State>({ entries: readEntries(), drafts: readDrafts() })
export const useJournal = store.use

onStorageChange(ENTRIES_KEY, () => store.set({ entries: readEntries() }))
onStorageChange(DRAFTS_KEY, () => store.set({ drafts: readDrafts() }))

// Writers re-read storage first so two open tabs don't overwrite each other.
// Each returns false if the browser refused the write.

function commitEntries(entries: Entry[]): boolean {
  if (!write(ENTRIES_KEY, entries)) return false
  store.set({ entries })
  return true
}

export function setDraft(key: string, fields: EntryFields | null): boolean {
  const { [key]: _, ...rest } = readDrafts()
  const drafts = fields ? { ...rest, [key]: fields } : rest
  if (!write(DRAFTS_KEY, drafts)) return false
  store.set({ drafts })
  return true
}

export function saveEntry(fields: EntryFields, existing?: Entry): Entry | null {
  const now = Date.now()
  const entry: Entry = {
    ...fields,
    title: fields.title.trim(),
    body: fields.body.trimEnd(),
    goodThing: fields.goodThing.trim(),
    id: existing?.id ?? newId(),
    createdAt: existing?.createdAt ?? now,
    updatedAt: now,
  }
  const others = readEntries().filter((e) => e.id !== entry.id)
  return commitEntries(sort([...others, entry])) ? entry : null
}

export function deleteEntry(entry: Entry): boolean {
  if (!commitEntries(readEntries().filter((e) => e.id !== entry.id))) return false
  const draft = store.get().drafts[entry.id]
  if (draft) setDraft(entry.id, null)
  notify({
    message: 'Entry deleted',
    undo: () => {
      const others = readEntries().filter((e) => e.id !== entry.id)
      const restored = commitEntries(sort([...others, entry]))
      if (draft) setDraft(entry.id, draft)
      notify({ message: restored ? 'Entry restored' : 'Could not restore the entry' })
    },
  })
  return true
}

/** Adds entries, and any unsaved edits to them, without a notice. */
export function addEntries(added: Entry[], drafts: Drafts = {}): boolean {
  const ids = new Set(added.map((e) => e.id))
  const others = readEntries().filter((e) => !ids.has(e.id))
  if (!commitEntries(sort([...others, ...added]))) return false
  Object.entries(drafts).forEach(([id, draft]) => setDraft(id, draft))
  return true
}

/** Removes entries and their unsaved edits, returning both so they can be restored. */
export function removeEntries(removed: Entry[]): { entries: Entry[]; drafts: Drafts } | null {
  const ids = new Set(removed.map((e) => e.id))
  const drafts = Object.fromEntries(Object.entries(readDrafts()).filter(([key]) => ids.has(key)))
  if (!commitEntries(readEntries().filter((e) => !ids.has(e.id)))) return null
  Object.keys(drafts).forEach((id) => setDraft(id, null))
  return { entries: removed, drafts }
}

export function discardDraft(key: string) {
  const draft = store.get().drafts[key]
  if (!draft || !setDraft(key, null)) return
  notify({
    message: 'Draft discarded',
    undo: () => {
      // Don't replace something newer written in the meantime.
      const restored = !store.get().drafts[key] && setDraft(key, draft)
      notify({ message: restored ? 'Draft restored' : 'Could not restore the draft' })
    },
  })
}
