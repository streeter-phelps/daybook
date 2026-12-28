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
import { PRIORITIES, type Task, type TaskFields } from './types'

const TASKS_KEY = 'daybook.tasks.v1'

function parseTask(v: unknown): Task | null {
  if (!isObject(v) || typeof v.id !== 'string' || !text(v.title)) return null
  return {
    id: v.id,
    title: text(v.title),
    notes: text(v.notes),
    due: isDay(v.due) ? v.due : null,
    priority: PRIORITIES.find((p) => p === v.priority) ?? 'normal',
    tags: textList(v.tags),
    createdAt: typeof v.createdAt === 'number' ? v.createdAt : 0,
    completedAt: typeof v.completedAt === 'number' ? v.completedAt : null,
  }
}

const readTasks = () =>
  read<Task[]>(TASKS_KEY, [], (v) => {
    if (!Array.isArray(v)) return { value: [], clean: false }
    const value = v.map(parseTask).filter((t) => t !== null)
    return { value, clean: value.length === v.length }
  })

const store = createStore({ tasks: readTasks() })
export const useTasks = () => store.use().tasks

onStorageChange(TASKS_KEY, () => store.set({ tasks: readTasks() }))

/** Applies a change to the latest stored tasks, so two open tabs don't clash. */
function change(apply: (tasks: Task[]) => Task[]): boolean {
  const tasks = apply(readTasks())
  if (!write(TASKS_KEY, tasks)) {
    notify({ message: 'Couldn’t save. Your browser’s storage may be full or blocked.' })
    return false
  }
  store.set({ tasks })
  return true
}

const patch = (id: string, fields: Partial<Task>) =>
  change((tasks) => tasks.map((t) => (t.id === id ? { ...t, ...fields } : t)))

export function addTask(fields: TaskFields): Task | null {
  const task: Task = { ...fields, id: newId(), createdAt: Date.now(), completedAt: null }
  return change((tasks) => [...tasks, task]) ? task : null
}

export const updateTask = (id: string, fields: TaskFields) => patch(id, fields)

export function toggleTask(task: Task) {
  if (task.completedAt !== null) {
    patch(task.id, { completedAt: null })
  } else if (patch(task.id, { completedAt: Date.now() })) {
    notify({
      message: 'Task completed',
      undo: () => {
        if (patch(task.id, { completedAt: null })) notify(null)
      },
    })
  }
}

/** Adds tasks, replacing any with the same id, without a notice. */
export function addTasks(added: Task[]): boolean {
  const ids = new Set(added.map((t) => t.id))
  return change((tasks) => [...tasks.filter((t) => !ids.has(t.id)), ...added])
}

export function removeTasks(removed: Task[]): boolean {
  const ids = new Set(removed.map((t) => t.id))
  return change((tasks) => tasks.filter((t) => !ids.has(t.id)))
}

export function deleteTasks(removed: Task[]) {
  if (!removeTasks(removed)) return
  notify({
    message: removed.length === 1 ? 'Task deleted' : `${removed.length} tasks deleted`,
    undo: () => {
      if (addTasks(removed)) notify(null)
    },
  })
}
