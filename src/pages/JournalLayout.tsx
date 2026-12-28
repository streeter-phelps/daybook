import { Search } from 'lucide-react'
import { NavLink, Outlet, useLocation } from 'react-router'
import MoodFace from '../journal/MoodFace'
import { useJournal } from '../journal/store'
import { MOODS, entryTitle, label, type Entry } from '../journal/types'
import { JOURNAL_FILTERS, useJournalLink } from '../journal/useJournalLink'
import { formatDay } from '../shared/dates'
import { matchesQuery, useFilters } from '../shared/useFilters'

/** The entry list beside whichever journal page is open. Phones show one at a time. */
export default function JournalLayout() {
  const { pathname } = useLocation()
  const { entries } = useJournal()
  const filters = useFilters(JOURNAL_FILTERS)
  const { params, query } = filters
  const mood = MOODS.find((m) => m === params.get('mood')) ?? null
  const tag = params.get('tag')
  const filtering = query.trim() !== '' || mood !== null || tag !== null

  const shown = entries.filter(
    (e) =>
      (!mood || e.mood === mood) &&
      (!tag || e.tags.includes(tag)) &&
      matchesQuery(query, [e.title, e.body, e.goodThing, ...e.tags]),
  )

  const place = pathname === '/journal' ? 'at-home' : 'at-page'
  return (
    <div className={`journal ${place} ${filtering ? 'filtering' : ''}`}>
      <section className="list-pane" aria-label="Entries">
        <div className="list-head">
          <h2>Journal</h2>
          {entries.length > 0 && (
            <div className="filters">
              <div className="search">
                <Search aria-hidden="true" />
                <input
                  type="search"
                  aria-label="Search entries"
                  placeholder="Search"
                  value={query}
                  onChange={(e) => filters.setQuery(e.target.value)}
                />
              </div>
              <select
                aria-label="Filter by mood"
                value={mood ?? ''}
                onChange={(e) => filters.setParam('mood', e.target.value)}
              >
                <option value="">Any mood</option>
                {MOODS.map((m) => (
                  <option key={m} value={m}>
                    {label(m)}
                  </option>
                ))}
              </select>
            </div>
          )}
          {filtering && (
            <p className="results">
              <span role="status">
                {shown.length} {shown.length === 1 ? 'entry' : 'entries'}
                {tag && ` tagged “${tag}”`}
              </span>
              <button type="button" className="link" onClick={filters.clear}>
                Clear filters
              </button>
            </p>
          )}
        </div>
        <Drafts />
        <EntryList entries={shown} />
        {entries.length === 0 && (
          <p className="list-empty">Your entries will be listed here.</p>
        )}
      </section>

      <div className="detail" key={pathname}>
        <Outlet />
      </div>
    </div>
  )
}

function Drafts() {
  const { drafts } = useJournal()
  const link = useJournalLink()
  if (Object.keys(drafts).length === 0) return null

  return (
    <section>
      <h3>Unfinished</h3>
      <ul>
        {Object.entries(drafts).map(([key, draft]) => {
          const isNew = key.startsWith('new:')
          return (
            <li key={key}>
              <NavLink
                className="draft"
                to={isNew ? link('/journal/new', { date: key.slice(4) }) : link(`/journal/${key}/edit`)}
              >
                <span className="draft-title">{entryTitle(draft)}</span>
                <span className="small muted">
                  {isNew ? 'Draft' : 'Unsaved edits'},{' '}
                  {formatDay(draft.date, { month: 'short', day: 'numeric' })}
                </span>
              </NavLink>
            </li>
          )
        })}
      </ul>
    </section>
  )
}

function EntryList({ entries }: { entries: Entry[] }) {
  const months = new Map<string, Entry[]>()
  for (const entry of entries) {
    const month = entry.date.slice(0, 7)
    months.set(month, [...(months.get(month) ?? []), entry])
  }

  return [...months].map(([month, list]) => (
    <section key={month}>
      <h3>{formatDay(`${month}-01`, { month: 'long', year: 'numeric' })}</h3>
      <ul>
        {list.map((entry) => (
          <EntryRow key={entry.id} entry={entry} />
        ))}
      </ul>
    </section>
  ))
}

function EntryRow({ entry }: { entry: Entry }) {
  const link = useJournalLink()
  const preview = entry.title ? entry.body : entry.body.trim().split('\n').slice(1).join(' ')

  return (
    <li>
      <NavLink to={link(`/journal/${entry.id}`)} className="entry-row">
        <span className="entry-text">
          <span className="entry-title">{entryTitle(entry)}</span>
          {preview.trim() && <span className="entry-preview">{preview}</span>}
          <span className="entry-meta">
            <span>{formatDay(entry.date, { weekday: 'short', month: 'short', day: 'numeric' })}</span>
            {entry.tags.map((tag) => (
              <span key={tag}>#{tag}</span>
            ))}
          </span>
        </span>
        {entry.mood && (
          <>
            <MoodFace mood={entry.mood} />
            <span className="visually-hidden">Mood: {entry.mood}</span>
          </>
        )}
      </NavLink>
    </li>
  )
}
