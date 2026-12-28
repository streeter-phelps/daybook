import { Search } from 'lucide-react'
import { LoadSampleButton, SampleNotice } from '../sample/SampleControls'
import { today } from '../shared/dates'
import { notify } from '../shared/notices'
import { matchesQuery, useFilters } from '../shared/useFilters'
import { deleteTasks, useTasks } from '../todo/store'
import TaskComposer from '../todo/TaskComposer'
import TaskItem from '../todo/TaskItem'
import {
  DUE_FILTERS,
  PRIORITIES,
  compareActive,
  isOverdue,
  matchesDue,
  type DueFilter,
  type Task,
} from '../todo/types'

const STATUSES = [
  { value: 'all', label: 'All' },
  { value: 'active', label: 'Active' },
  { value: 'completed', label: 'Completed' },
] as const

export default function TodoPage() {
  const tasks = useTasks()
  const { params, setParam, query, setQuery, clear } = useFilters(['status', 'q', 'due', 'priority', 'tag'])
  const day = today()

  const status = STATUSES.find((s) => s.value === params.get('status'))?.value ?? 'all'
  const due = (Object.keys(DUE_FILTERS) as DueFilter[]).find((d) => d === params.get('due'))
  const priority = PRIORITIES.find((p) => p === params.get('priority'))
  const tag = params.get('tag')
  const narrowed = Boolean(query.trim() || due || priority || tag)

  const matches = (t: Task) =>
    (!due || matchesDue(t, due, day)) &&
    (!priority || t.priority === priority) &&
    (!tag || t.tags.includes(tag)) &&
    matchesQuery(query, [t.title, t.notes, ...t.tags])

  const matching = tasks.filter(matches)
  const active = matching.filter((t) => t.completedAt === null).sort(compareActive)
  const completed = matching
    .filter((t) => t.completedAt !== null)
    .sort((a, b) => (b.completedAt ?? 0) - (a.completedAt ?? 0))
  const counts = { all: matching.length, active: active.length, completed: completed.length }

  const groups = [
    { name: 'Overdue', tasks: active.filter((t) => isOverdue(t, day)) },
    { name: 'Today', tasks: active.filter((t) => t.due === day) },
    { name: 'Upcoming', tasks: active.filter((t) => t.due !== null && t.due > day) },
    { name: 'No date', tasks: active.filter((t) => t.due === null) },
  ].filter((group) => status !== 'completed' && group.tasks.length > 0)

  const knownTags = [...new Set(tasks.flatMap((t) => t.tags))].sort()
  const renderTask = (task: Task) => (
    <TaskItem
      key={task.id}
      task={task}
      knownTags={knownTags}
      onTagClick={(value) => setParam('tag', value)}
    />
  )

  return (
    <div className="content todo">
      <title>Todo · Daybook</title>
      <h1>Todo</h1>
      <p className="subtitle">{summary(tasks, day)}</p>

      <SampleNotice />
      <TaskComposer
        onAdded={(task) => {
          if (status === 'completed' || !matches(task))
            notify({ message: 'Task added. Your filters are hiding it.' })
        }}
      />

      {tasks.length > 0 && (
        <div className="task-filters">
          <div className="segments" role="radiogroup" aria-label="Show">
            {STATUSES.map(({ value, label }) => (
              <label key={value}>
                <input
                  type="radio"
                  name="status"
                  className="visually-hidden"
                  checked={status === value}
                  onChange={() => setParam('status', value === 'all' ? null : value)}
                />
                <span>
                  {label} <span className="count">{counts[value]}</span>
                </span>
              </label>
            ))}
          </div>
          <div className="filters">
            <div className="search">
              <Search aria-hidden="true" />
              <input
                type="search"
                aria-label="Search tasks"
                placeholder="Search tasks"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
              />
            </div>
            <select
              aria-label="Filter by due date"
              value={due ?? ''}
              onChange={(e) => setParam('due', e.target.value)}
            >
              <option value="">Any date</option>
              {Object.entries(DUE_FILTERS).map(([value, label]) => (
                <option key={value} value={value}>
                  {label}
                </option>
              ))}
            </select>
            <select
              aria-label="Filter by priority"
              value={priority ?? ''}
              onChange={(e) => setParam('priority', e.target.value)}
            >
              <option value="">Any priority</option>
              <option value="high">High</option>
              <option value="normal">Normal</option>
              <option value="low">Low</option>
            </select>
          </div>
          {narrowed && (
            <p className="results">
              <span role="status">
                {counts[status]} {counts[status] === 1 ? 'task' : 'tasks'}
                {tag && ` tagged “${tag}”`}
              </span>
              <button type="button" className="link" onClick={clear}>
                Clear filters
              </button>
            </p>
          )}
        </div>
      )}

      {groups.map(({ name, tasks: list }) => (
        <section key={name} className="task-group" aria-label={name}>
          <div className="task-group-head">
            <h2 className={name === 'Overdue' ? 'overdue' : undefined}>{name}</h2>
          </div>
          <ul className="tasks">{list.map(renderTask)}</ul>
        </section>
      ))}

      {groups.length === 0 && (status !== 'completed' || completed.length === 0) && (
        <EmptyMessage tasks={tasks} status={status} narrowed={narrowed} matched={counts[status]} />
      )}

      {status !== 'active' && completed.length > 0 && (
        <section className="task-group" aria-label="Completed">
          <div className="task-group-head">
            <h2>Completed</h2>
            <button type="button" className="link" onClick={() => deleteTasks(completed)}>
              {narrowed ? 'Delete these' : 'Clear completed'}
            </button>
          </div>
          <ul className="tasks tasks-done">{completed.map(renderTask)}</ul>
        </section>
      )}
    </div>
  )
}

function summary(tasks: Task[], day: string): string {
  const active = tasks.filter((t) => t.completedAt === null)
  if (active.length === 0) return tasks.length ? 'Nothing left to do' : 'Things to get done'
  const overdue = active.filter((t) => isOverdue(t, day)).length
  const dueToday = active.filter((t) => t.due === day).length
  return [
    `${active.length} to do`,
    dueToday && `${dueToday} due today`,
    overdue && `${overdue} overdue`,
  ]
    .filter(Boolean)
    .join(', ')
}

interface EmptyProps {
  tasks: Task[]
  status: 'all' | 'active' | 'completed'
  narrowed: boolean
  matched: number
}

function EmptyMessage({ tasks, status, narrowed, matched }: EmptyProps) {
  // With "All" selected, matching completed tasks are already listed below.
  if (narrowed && matched > 0) return null
  const [heading, text] =
    tasks.length === 0
      ? ['No tasks yet', 'Add your first one above.']
      : narrowed
        ? ['No matching tasks', 'Try a different search or clear the filters.']
        : status === 'completed'
          ? ['Nothing completed yet', 'Tasks you tick off will appear here.']
          : ['All done', 'You’ve finished everything on your list.']
  return (
    <section className="empty">
      <h2>{heading}</h2>
      <p>{text}</p>
      {tasks.length === 0 && <LoadSampleButton />}
    </section>
  )
}
