import { addDays, formatDay } from '../shared/dates'

export const PRIORITIES = ['high', 'normal', 'low'] as const
export type Priority = (typeof PRIORITIES)[number]

export interface TaskFields {
  title: string
  notes: string
  due: string | null
  priority: Priority
  tags: string[]
}

export interface Task extends TaskFields {
  id: string
  createdAt: number
  /** When the task was finished, or null while it is still active. */
  completedAt: number | null
}

export const DUE_FILTERS = {
  overdue: 'Overdue',
  today: 'Due today',
  week: 'Next 7 days',
  none: 'No date',
} as const
export type DueFilter = keyof typeof DUE_FILTERS

export const isOverdue = (task: Task, today: string) =>
  task.completedAt === null && task.due !== null && task.due < today

export function matchesDue(task: Task, filter: DueFilter, today: string): boolean {
  if (filter === 'overdue') return isOverdue(task, today)
  if (filter === 'none') return task.due === null
  if (task.due === null) return false
  if (filter === 'today') return task.due === today
  return task.due >= today && task.due <= addDays(today, 6)
}

export function dueLabel(due: string, today: string): string {
  if (due === today) return 'today'
  if (due === addDays(today, 1)) return 'tomorrow'
  if (due === addDays(today, -1)) return 'yesterday'
  return formatDay(due, {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    year: due.slice(0, 4) === today.slice(0, 4) ? undefined : 'numeric',
  })
}

/** Soonest due first with undated last, then by priority, then oldest first. */
export function compareActive(a: Task, b: Task): number {
  if (a.due !== b.due) {
    if (a.due === null) return 1
    if (b.due === null) return -1
    return a.due.localeCompare(b.due)
  }
  return (
    PRIORITIES.indexOf(a.priority) - PRIORITIES.indexOf(b.priority) || a.createdAt - b.createdAt
  )
}
