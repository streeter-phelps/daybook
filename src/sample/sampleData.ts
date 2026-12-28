import { addEntries, removeEntries, useJournal } from '../journal/store'
import type { Entry } from '../journal/types'
import { addDays, fromDay, today } from '../shared/dates'
import { notify } from '../shared/notices'
import { addTasks, removeTasks, useTasks } from '../todo/store'
import type { Task } from '../todo/types'

// Sample items are recognised by their id, so they can be removed later without
// touching anything the user wrote.
const PREFIX = 'sample-'
const isSample = (item: { id: string }) => item.id.startsWith(PREFIX)

type SampleEntry = [daysAgo: number, fields: Partial<Entry> & Pick<Entry, 'title' | 'mood'>]

const ENTRIES: SampleEntry[] = [
  [0, {
    title: 'A slow morning',
    body: 'Walked by the river before work. It was quiet, and the light was low enough that everything looked freshly painted.\n\nI want to do this more often.',
    mood: 'good',
    energy: 'high',
    sleepHours: 7.5,
    goodThing: 'Saw a heron by the weir',
    tags: ['outdoors', 'calm'],
  }],
  [1, {
    title: 'Deadline day',
    body: 'Sent the report at four, then slept on the sofa. The last section took longer than everything before it. Next time I’ll start with that part.',
    mood: 'low',
    energy: 'low',
    sleepHours: 5.5,
    tags: ['work'],
  }],
  [2, {
    title: 'Dinner with friends',
    body: 'We talked until the restaurant closed.',
    mood: 'great',
    energy: 'medium',
    sleepHours: 7,
    goodThing: 'Good company',
    tags: ['friends'],
  }],
  [4, {
    title: 'Back to the climbing wall',
    body: 'Finished the route I kept falling off last month.',
    mood: 'great',
    energy: 'high',
    sleepHours: 8,
    tags: ['fitness'],
  }],
  [5, {
    title: 'Rain all day',
    body: 'Read half a novel and made soup.',
    mood: 'okay',
    energy: 'medium',
    sleepHours: 7.5,
    tags: ['calm', 'reading'],
  }],
  [6, {
    title: 'Rough start',
    body: 'Missed the train, then the next one.',
    mood: 'rough',
    energy: 'low',
    sleepHours: 5,
    tags: ['work'],
  }],
  [33, {
    title: 'A weekend away',
    body: 'Two days by the sea with no plans and patchy signal.',
    mood: 'great',
    energy: 'high',
    sleepHours: 9,
    goodThing: 'Chips on the harbour wall',
    tags: ['travel', 'outdoors'],
  }],
]

type SampleTask = Partial<Omit<Task, 'due'>> &
  Pick<Task, 'title'> & { dueIn?: number; doneHoursAgo?: number }

const TASKS: SampleTask[] = [
  { title: 'Renew passport', dueIn: -2, priority: 'high', tags: ['admin'] },
  { title: 'Send invoice', notes: 'Use the new rate', dueIn: 0, priority: 'high', tags: ['work'] },
  { title: 'Water the plants', dueIn: 0, tags: ['home'] },
  { title: 'Book train tickets', dueIn: 4, tags: ['travel'] },
  { title: 'Sort old photos', priority: 'low', tags: ['home'] },
  { title: 'Buy printer ink', dueIn: 0, tags: ['home'], doneHoursAgo: 1 },
  { title: 'Reply to the landlord', tags: ['admin'], doneHoursAgo: 26 },
]

/** Dates are relative to today, so the samples always look current. */
function sampleEntries(): Entry[] {
  return ENTRIES.map(([daysAgo, fields], i) => {
    const date = addDays(today(), -daysAgo)
    const time = fromDay(date).getTime()
    return {
      body: '',
      energy: null,
      sleepHours: null,
      goodThing: '',
      tags: [],
      ...fields,
      id: `${PREFIX}${i + 1}`,
      date,
      createdAt: time,
      updatedAt: time,
    }
  })
}

function sampleTasks(): Task[] {
  const now = Date.now()
  return TASKS.map(({ dueIn, doneHoursAgo, ...fields }, i) => ({
    notes: '',
    priority: 'normal',
    tags: [],
    ...fields,
    id: `${PREFIX}${i + 1}`,
    due: dueIn === undefined ? null : addDays(today(), dueIn),
    createdAt: now + i,
    completedAt: doneHoursAgo === undefined ? null : now - doneHoursAgo * 3_600_000,
  }))
}

export function useSampleData() {
  const { entries } = useJournal()
  const tasks = useTasks()

  function removeSamples() {
    const removed = removeEntries(entries.filter(isSample))
    const removedTasks = tasks.filter(isSample)
    if (!removed || !removeTasks(removedTasks)) return notify({ message: FAILED })
    notify({
      message: 'Sample data removed',
      undo: () => {
        const restored = addEntries(removed.entries, removed.drafts) && addTasks(removedTasks)
        notify(restored ? null : { message: FAILED })
      },
    })
  }

  return {
    hasSamples: entries.some(isSample) || tasks.some(isSample),
    /** Fills only the sections that are empty, so real entries are never mixed in. */
    loadSamples() {
      const loaded =
        (entries.length > 0 || addEntries(sampleEntries())) &&
        (tasks.length > 0 || addTasks(sampleTasks()))
      notify({ message: loaded ? 'Sample data added' : FAILED })
    },
    removeSamples,
  }
}

const FAILED = 'Couldn’t save. Your browser’s storage may be full or blocked.'
