import { Link, useNavigate } from 'react-router'
import MoodFace from '../journal/MoodFace'
import { setDraft, useJournal } from '../journal/store'
import { MOODS, blankFields, label, type Mood } from '../journal/types'
import { useJournalLink } from '../journal/useJournalLink'
import { LoadSampleButton, SampleNotice } from '../sample/SampleControls'
import { formatDay, recentDays, today } from '../shared/dates'
import { notify } from '../shared/notices'

/** Today's overview, shown when no entry is open. */
export default function JournalPage() {
  const { entries } = useJournal()
  const day = today()

  return (
    <div className="content">
      <title>Journal · Daybook</title>
      <h1>{formatDay(day, { weekday: 'long' })}</h1>
      <p className="subtitle">{formatDay(day, { month: 'long', day: 'numeric', year: 'numeric' })}</p>
      <SampleNotice />
      <CheckIn day={day} />
      <Week day={day} />
      {entries.length === 0 && (
        <section className="empty">
          <h2>Your first entry starts here</h2>
          <p>Pick a mood above, or write a few lines about today.</p>
          <div className="empty-actions">
            <Link to="/journal/new" className="button primary">
              Write an entry
            </Link>
            <LoadSampleButton />
          </div>
        </section>
      )}
    </div>
  )
}

function CheckIn({ day }: { day: string }) {
  const { drafts } = useJournal()
  const navigate = useNavigate()
  const link = useJournalLink()
  const key = `new:${day}`

  function start(mood: Mood) {
    if (setDraft(key, { ...(drafts[key] ?? blankFields(day)), mood })) navigate(link('/journal/new'))
    else notify({ message: 'Your browser is blocking storage, so entries can’t be saved' })
  }

  return (
    <section className="card check-in" aria-labelledby="check-in-heading">
      <h2 id="check-in-heading">How are you feeling?</h2>
      <div className="moods">
        {MOODS.map((mood) => (
          <button
            key={mood}
            type="button"
            className={`mood ${drafts[key]?.mood === mood ? 'mood-current' : ''}`}
            onClick={() => start(mood)}
          >
            <MoodFace mood={mood} />
            {label(mood)}
          </button>
        ))}
      </div>
    </section>
  )
}

function Week({ day: current }: { day: string }) {
  const { entries } = useJournal()
  const link = useJournalLink()

  return (
    <section className="card" aria-labelledby="week-heading">
      <h2 id="week-heading">Last 7 days</h2>
      <ol className="week">
        {recentDays(7).map((day) => {
          const onDay = entries.filter((e) => e.date === day)
          const entry = onDay.find((e) => e.mood) ?? onDay[0]
          const name = formatDay(day, { weekday: 'long', month: 'long', day: 'numeric' })
          const status = !entry
            ? 'no entry, write one'
            : entry.mood
              ? `feeling ${entry.mood}, open entry`
              : 'open entry'
          return (
            <li key={day}>
              <Link
                to={entry ? link(`/journal/${entry.id}`) : link('/journal/new', { date: day })}
                className={`day ${day === current ? 'day-today' : ''}`}
                aria-label={`${name}: ${status}`}
              >
                <span>{formatDay(day, { weekday: 'short' })}</span>
                {entry?.mood ? (
                  <MoodFace mood={entry.mood} />
                ) : (
                  <span className={`day-dot ${entry ? 'day-written' : ''}`} />
                )}
                <span className="muted">{formatDay(day, { day: 'numeric' })}</span>
              </Link>
            </li>
          )
        })}
      </ol>
    </section>
  )
}
