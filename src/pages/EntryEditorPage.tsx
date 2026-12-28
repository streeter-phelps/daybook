import { ArrowLeft } from 'lucide-react'
import { useRef, useState, type FormEvent, type KeyboardEvent } from 'react'
import { Link, useNavigate, useParams, useSearchParams } from 'react-router'
import MoodFace from '../journal/MoodFace'
import { discardDraft, saveEntry, setDraft, useJournal } from '../journal/store'
import {
  ENERGY,
  MOODS,
  blankFields,
  hasContent,
  label,
  type Entry,
  type EntryFields,
} from '../journal/types'
import { useJournalLink } from '../journal/useJournalLink'
import { commitFocusedInput } from '../shared/commitFocusedInput'
import { isDay, longDay, today } from '../shared/dates'
import { notify } from '../shared/notices'
import TagInput from '../shared/TagInput'
import { EntryNotFound } from './EntryPage'

export function NewEntryPage() {
  const [params] = useSearchParams()
  const [startDay] = useState(today) // stays put if midnight passes while writing
  const requested = params.get('date')
  const date = isDay(requested) && requested <= startDay ? requested : startDay
  return <Editor key={date} draftKey={`new:${date}`} initial={blankFields(date)} />
}

export function EditEntryPage() {
  const { id } = useParams()
  const { entries } = useJournal()
  const entry = entries.find((e) => e.id === id)
  if (!entry) return <EntryNotFound />
  return <Editor key={entry.id} draftKey={entry.id} initial={entry} existing={entry} />
}

interface EditorProps {
  draftKey: string
  initial: EntryFields
  existing?: Entry
}

function Editor({ draftKey, initial, existing }: EditorProps) {
  const { entries, drafts } = useJournal()
  const navigate = useNavigate()
  const link = useJournalLink()
  const [fields, setFields] = useState<EntryFields>(() => drafts[draftKey] ?? initial)
  const latest = useRef(fields) // save() needs changes made since the last render
  const [error, setError] = useState('')
  const [draftFailed, setDraftFailed] = useState(false)

  const hasDraft = draftKey in drafts
  const backTo = link(existing ? `/journal/${existing.id}` : '/journal')
  const words = fields.body.trim() ? fields.body.trim().split(/\s+/).length : 0
  const knownTags = [...new Set(entries.flatMap((e) => e.tags))].sort()

  function change(patch: Partial<EntryFields>) {
    const next = { ...latest.current, ...patch }
    latest.current = next
    setFields(next)
    setError('')
    // An emptied new entry isn't worth keeping as a draft.
    setDraftFailed(!setDraft(draftKey, existing || hasContent(next) ? next : null))
  }

  function save() {
    commitFocusedInput()
    const fields = latest.current
    if (!hasContent(fields)) return setError('Write something or pick a mood first.')
    if (!isDay(fields.date)) return setError('Choose a date for this entry.')
    if (fields.date > today()) return setError('The date can’t be in the future.')
    if (fields.sleepHours !== null && (fields.sleepHours < 0 || fields.sleepHours > 24))
      return setError('Sleep should be between 0 and 24 hours.')

    const saved = saveEntry(fields, existing)
    if (!saved) return setError('Your browser couldn’t save this entry. Its storage may be full or blocked.')
    setDraft(draftKey, null)
    notify({ message: 'Entry saved' })
    navigate(link(`/journal/${saved.id}`), { replace: true })
  }

  function onKeyDown(event: KeyboardEvent) {
    if ((event.ctrlKey || event.metaKey) && (event.key === 's' || event.key === 'Enter')) {
      event.preventDefault()
      save()
    }
  }

  return (
    <form
      className="editor"
      noValidate
      onKeyDown={onKeyDown}
      onSubmit={(event: FormEvent) => {
        event.preventDefault()
        save()
      }}
    >
      <title>{`${existing ? 'Edit entry' : 'New entry'} · Daybook`}</title>
      <h1 className="visually-hidden">{existing ? 'Edit entry' : 'New entry'}</h1>

      <div className="toolbar">
        <Link to={backTo} className="button quiet back">
          <ArrowLeft aria-hidden="true" />
          {existing ? 'Entry' : 'Journal'}
        </Link>
        <div className="actions">
          {draftFailed ? (
            <span className="draft-failed">Draft not saved</span>
          ) : (
            hasDraft && <span className="muted draft-status">Draft saved</span>
          )}
          {hasDraft && (
            <button
              type="button"
              className="button quiet"
              onClick={() => {
                discardDraft(draftKey)
                navigate(backTo, { replace: true })
              }}
            >
              Discard
            </button>
          )}
          <button type="submit" className="button primary" title="Ctrl+S">
            Save
          </button>
        </div>
      </div>
      <p className="error" role="alert">
        {error}
      </p>

      <div className="editor-columns">
        <div className="writing">
          <p className="small muted">{isDay(fields.date) ? longDay(fields.date) : 'No date'}</p>
          <input
            className="title-input"
            aria-label="Title"
            placeholder="Title"
            value={fields.title}
            maxLength={200}
            onChange={(e) => change({ title: e.target.value })}
            onKeyDown={(e) => {
              // Enter moves on to the text instead of submitting.
              if (e.key === 'Enter' && !e.ctrlKey && !e.metaKey && !e.nativeEvent.isComposing) {
                e.preventDefault()
                e.currentTarget.form?.querySelector('textarea')?.focus()
              }
            }}
          />
          <textarea
            className="body-input"
            aria-label="Entry"
            placeholder="What’s on your mind?"
            value={fields.body}
            autoFocus
            onChange={(e) => change({ body: e.target.value })}
          />
          <p className="small muted word-count">
            {words} {words === 1 ? 'word' : 'words'}
          </p>
        </div>

        <div className="details">
          <fieldset>
            <legend>Mood</legend>
            <div className="moods">
              {MOODS.map((mood) => (
                <label key={mood} className="mood">
                  <input
                    type="radio"
                    name="mood"
                    className="visually-hidden"
                    checked={fields.mood === mood}
                    onChange={() => change({ mood })}
                  />
                  <MoodFace mood={mood} />
                  {label(mood)}
                </label>
              ))}
            </div>
            {fields.mood && (
              <button type="button" className="link clear" onClick={() => change({ mood: null })}>
                Clear mood
              </button>
            )}
          </fieldset>

          <fieldset>
            <legend>Energy</legend>
            <div className="segments">
              {[null, ...ENERGY].map((energy) => (
                <label key={energy ?? 'none'}>
                  <input
                    type="radio"
                    name="energy"
                    className="visually-hidden"
                    checked={fields.energy === energy}
                    onChange={() => change({ energy })}
                  />
                  <span>{energy ? label(energy) : 'Not set'}</span>
                </label>
              ))}
            </div>
          </fieldset>

          <div className="field-pair">
            <div>
              <label htmlFor="sleep">Sleep (hours)</label>
              <input
                id="sleep"
                type="number"
                inputMode="decimal"
                min="0"
                max="24"
                step="0.5"
                value={fields.sleepHours ?? ''}
                onChange={(e) =>
                  change({ sleepHours: e.target.value === '' ? null : Number(e.target.value) })
                }
              />
            </div>
            <div>
              <label htmlFor="date">Date</label>
              <input
                id="date"
                type="date"
                max={today()}
                value={fields.date}
                onChange={(e) => {
                  // Browsers report '' while a date is half typed; keep the last full one.
                  if (isDay(e.target.value)) change({ date: e.target.value })
                }}
              />
            </div>
          </div>

          <div>
            <label htmlFor="good-thing">One good thing</label>
            <input
              id="good-thing"
              value={fields.goodThing}
              maxLength={300}
              placeholder="Something you’re glad about"
              onChange={(e) => change({ goodThing: e.target.value })}
            />
          </div>

          <div>
            <label htmlFor="tags">Tags</label>
            <TagInput
              id="tags"
              tags={fields.tags}
              suggestions={knownTags}
              onChange={(tags) => change({ tags })}
            />
          </div>
        </div>
      </div>
    </form>
  )
}
