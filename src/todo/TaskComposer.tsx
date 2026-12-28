import { useEffect, useRef, useState, type FormEvent } from 'react'
import { useLocation } from 'react-router'
import { addDays, isDay, today } from '../shared/dates'
import { addTask } from './store'
import { PRIORITIES, type Priority, type Task } from './types'

export default function TaskComposer({ onAdded }: { onAdded: (task: Task) => void }) {
  const [title, setTitle] = useState('')
  const [due, setDue] = useState('')
  const [priority, setPriority] = useState<Priority>('normal')
  const titleInput = useRef<HTMLInputElement>(null)
  const day = today()

  // The sidebar's "New task" link lands here ready to type.
  const { key, state } = useLocation()
  useEffect(() => {
    if (state === 'new-task') titleInput.current?.focus()
  }, [key, state])

  function submit(event: FormEvent) {
    event.preventDefault()
    titleInput.current?.focus()
    if (!title.trim()) return
    const task = addTask({
      title: title.trim(),
      notes: '',
      due: isDay(due) ? due : null,
      priority,
      tags: [],
    })
    if (!task) return // keep what was typed
    setTitle('')
    setDue('')
    setPriority('normal')
    onAdded(task)
  }

  return (
    <form className="card composer" onSubmit={submit}>
      <div className="composer-main">
        <input
          ref={titleInput}
          className="composer-title"
          aria-label="New task"
          placeholder="Add a task"
          value={title}
          maxLength={300}
          onChange={(e) => setTitle(e.target.value)}
        />
        <button type="submit" className="button primary">
          Add
        </button>
      </div>
      <div className="composer-options">
        {[
          { name: 'Today', value: day },
          { name: 'Tomorrow', value: addDays(day, 1) },
        ].map(({ name, value }) => (
          <button
            key={name}
            type="button"
            className="chip"
            aria-pressed={due === value}
            onClick={() => setDue(due === value ? '' : value)}
          >
            {name}
          </button>
        ))}
        <input
          type="date"
          aria-label="Due date"
          value={due}
          onChange={(e) => setDue(e.target.value)}
        />
        <PrioritySelect value={priority} onChange={setPriority} />
      </div>
    </form>
  )
}

interface PriorityProps {
  id?: string
  value: Priority
  onChange: (priority: Priority) => void
}

export function PrioritySelect({ id, value, onChange }: PriorityProps) {
  return (
    <select
      id={id}
      aria-label={id ? undefined : 'Priority'}
      value={value}
      onChange={(e) => onChange(PRIORITIES.find((p) => p === e.target.value) ?? 'normal')}
    >
      <option value="high">High priority</option>
      <option value="normal">Normal priority</option>
      <option value="low">Low priority</option>
    </select>
  )
}
