import { ArrowLeft, Pencil, Trash2 } from 'lucide-react'
import { Link, useNavigate, useParams } from 'react-router'
import { longDay } from '../shared/dates'
import MoodFace from '../journal/MoodFace'
import { deleteEntry, useJournal } from '../journal/store'
import { entryTitle, label } from '../journal/types'
import { useJournalLink } from '../journal/useJournalLink'
import { notify } from '../shared/notices'

export function EntryNotFound() {
  return (
    <section className="content empty">
      <title>Entry not found · Daybook</title>
      <h1>Entry not found</h1>
      <p>It may have been deleted, or written in another browser.</p>
      <Link to="/journal" className="button">
        Back to journal
      </Link>
    </section>
  )
}

export default function EntryPage() {
  const { id } = useParams()
  const { entries, drafts } = useJournal()
  const navigate = useNavigate()
  const link = useJournalLink()
  const entry = entries.find((e) => e.id === id)
  if (!entry) return <EntryNotFound />

  const facts = [
    entry.energy && ['Energy', label(entry.energy)],
    entry.sleepHours !== null && ['Sleep', `${entry.sleepHours} ${entry.sleepHours === 1 ? 'hour' : 'hours'}`],
    entry.goodThing && ['One good thing', entry.goodThing],
  ].filter((fact) => Array.isArray(fact))

  return (
    <article>
      <title>{`${entryTitle(entry)} · Daybook`}</title>
      <div className="toolbar">
        <Link to={link('/journal')} className="button quiet back">
          <ArrowLeft aria-hidden="true" />
          Journal
        </Link>
        <div className="actions">
          <button
            type="button"
            className="button quiet"
            onClick={() => {
              if (deleteEntry(entry)) navigate(link('/journal'), { replace: true })
              else notify({ message: 'Could not delete the entry' })
            }}
          >
            <Trash2 aria-hidden="true" />
            Delete
          </button>
          <Link to={link(`/journal/${entry.id}/edit`)} className="button">
            <Pencil aria-hidden="true" />
            {drafts[entry.id] ? 'Keep editing' : 'Edit'}
          </Link>
        </div>
      </div>

      <div className="content reading">
        <p className="small muted">{longDay(entry.date)}</p>
        <h1 className="written-title">{entryTitle(entry)}</h1>
        {entry.mood && (
          <p className="entry-mood">
            <MoodFace mood={entry.mood} />
            {label(entry.mood)}
          </p>
        )}
        {entry.body && <div className="written">{entry.body}</div>}
        {facts.length > 0 && (
          <dl className="facts">
            {facts.map(([term, value]) => (
              <div key={term}>
                <dt>{term}</dt>
                <dd>{value}</dd>
              </div>
            ))}
          </dl>
        )}
        {entry.tags.length > 0 && (
          <p className="tags">
            {entry.tags.map((tag) => (
              <Link key={tag} className="tag" to={`/journal?tag=${encodeURIComponent(tag)}`}>
                #{tag}
              </Link>
            ))}
          </p>
        )}
      </div>
    </article>
  )
}
