import { Pencil, Trash2 } from 'lucide-react'
import { useRef, useState, type FormEvent } from 'react'
import { commitFocusedInput } from '../shared/commitFocusedInput'
import { isDay, today } from '../shared/dates'
import TagInput from '../shared/TagInput'
import { deleteTasks, toggleTask, updateTask } from './store'
import { PrioritySelect } from './TaskComposer'
import { dueLabel, isOverdue, type Task, type TaskFields } from './types'

interface Props {
  task: Task
  knownTags: string[]
  onTagClick: (tag: string) => void
}

export default function TaskItem({ task, knownTags, onTagClick }: Props) {
  const [editing, setEditing] = useState(false)
  const editButton = useRef<HTMLButtonElement>(null)

  if (editing) {
    return (
      <li>
        <TaskEditor
          task={task}
          knownTags={knownTags}
          onClose={() => {
            setEditing(false)
            requestAnimationFrame(() => editButton.current?.focus())
          }}
        />
      </li>
    )
  }

  const done = task.completedAt !== null
  const day = today()
  const overdue = isOverdue(task, day)

  return (
    <li className={`task ${done ? 'task-done' : ''}`}>
      <input
        type="checkbox"
        className="task-check"
        aria-label={task.title}
        checked={done}
        onChange={() => keepFocus(() => toggleTask(task))}
      />
      <div className="task-text">
        <p className="task-title">{task.title}</p>
        {!done && task.notes && <p className="task-notes">{task.notes}</p>}
        {task.completedAt !== null ? (
          <p className="task-meta">Completed {completedLabel(task.completedAt)}</p>
        ) : (
          (task.due || task.priority !== 'normal' || task.tags.length > 0) && (
            <div className="task-meta">
              {task.due && (
                <span className={overdue ? 'overdue' : undefined}>
                  {overdue ? 'Was due' : 'Due'} {dueLabel(task.due, day)}
                </span>
              )}
              {task.priority === 'high' && <span className="priority-high">High priority</span>}
              {task.priority === 'low' && <span>Low priority</span>}
              {task.tags.map((tag) => (
                <button
                  key={tag}
                  type="button"
                  className="task-tag"
                  aria-label={`Show tasks tagged ${tag}`}
                  onClick={() => onTagClick(tag)}
                >
                  #{tag}
                </button>
              ))}
            </div>
          )
        )}
      </div>
      <div className="task-actions">
        <button
          ref={editButton}
          type="button"
          className="icon-button"
          aria-label={`Edit ${task.title}`}
          title="Edit"
          onClick={() => setEditing(true)}
        >
          <Pencil aria-hidden="true" />
        </button>
        <button
          type="button"
          className="icon-button"
          aria-label={`Delete ${task.title}`}
          title="Delete"
          onClick={() => keepFocus(() => deleteTasks([task]))}
        >
          <Trash2 aria-hidden="true" />
        </button>
      </div>
    </li>
  )
}

function completedLabel(time: number): string {
  const date = new Date(time)
  const sameDay = date.toDateString() === new Date().toDateString()
  return sameDay
    ? `today at ${date.toLocaleTimeString(undefined, { hour: 'numeric', minute: '2-digit' })}`
    : date.toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })
}

/** Finishing or deleting removes the focused row, so move focus to its neighbour. */
function keepFocus(action: () => void) {
  const boxes = [...document.querySelectorAll<HTMLElement>('.task-check')]
  const row = document.activeElement?.closest('.task')
  const index = boxes.findIndex((box) => row?.contains(box))
  action()
  requestAnimationFrame(() => {
    if (document.activeElement !== document.body) return
    const next = [boxes[index + 1], boxes[index - 1]].find((box) => box?.isConnected)
    const target = next ?? document.querySelector<HTMLElement>('.composer-title')
    target?.focus({ preventScroll: true })
  })
}

interface EditorProps {
  task: Task
  knownTags: string[]
  onClose: () => void
}

function TaskEditor({ task, knownTags, onClose }: EditorProps) {
  const [fields, setFields] = useState<TaskFields>({
    title: task.title,
    notes: task.notes,
    due: task.due,
    priority: task.priority,
    tags: task.tags,
  })
  const [error, setError] = useState('')
  const latest = useRef(fields) // save() needs changes made since the last render

  function change(patch: Partial<TaskFields>) {
    latest.current = { ...latest.current, ...patch }
    setFields(latest.current)
  }

  const id = (name: string) => `${name}-${task.id}`

  function save() {
    commitFocusedInput()
    const fields = latest.current
    if (!fields.title.trim()) return setError('Give the task a name.')
    const saved = updateTask(task.id, {
      ...fields,
      title: fields.title.trim(),
      notes: fields.notes.trim(),
    })
    if (saved) onClose()
  }

  return (
    <form
      className="task-editor"
      aria-label={`Edit ${task.title}`}
      onSubmit={(event: FormEvent) => {
        event.preventDefault()
        save()
      }}
      onKeyDown={(event) => {
        if (event.key === 'Enter' && (event.ctrlKey || event.metaKey)) {
          event.preventDefault()
          save()
        }
      }}
    >
      <div>
        <label htmlFor={id('title')}>Task</label>
        <input
          id={id('title')}
          value={fields.title}
          maxLength={300}
          autoFocus
          onChange={(e) => {
            setError('')
            change({ title: e.target.value })
          }}
        />
      </div>
      <div>
        <label htmlFor={id('notes')}>Notes</label>
        <textarea
          id={id('notes')}
          value={fields.notes}
          onChange={(e) => change({ notes: e.target.value })}
        />
      </div>
      <div className="field-pair">
        <div>
          <label htmlFor={id('due')}>Due date</label>
          <input
            id={id('due')}
            type="date"
            value={fields.due ?? ''}
            onChange={(e) => change({ due: isDay(e.target.value) ? e.target.value : null })}
          />
        </div>
        <div>
          <label htmlFor={id('priority')}>Priority</label>
          <PrioritySelect
            id={id('priority')}
            value={fields.priority}
            onChange={(priority) => change({ priority })}
          />
        </div>
      </div>
      <div>
        <label htmlFor={id('tags')}>Tags</label>
        <TagInput
          id={id('tags')}
          tags={fields.tags}
          suggestions={knownTags}
          onChange={(tags) => change({ tags })}
        />
      </div>
      <p className="error" role="alert">
        {error}
      </p>
      <div className="actions">
        <button
          type="submit"
          className="button primary"
          // Keep focus in the form: blurring the tag input adds a tag, which
          // could move this button before the click lands.
          onMouseDown={(e) => e.preventDefault()}
        >
          Save changes
        </button>
        <button type="button" className="button quiet" onClick={onClose}>
          Cancel
        </button>
      </div>
    </form>
  )
}
