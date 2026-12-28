import { CircleCheck, Hash, ListPlus, Moon, NotebookText, Plus, Sun } from 'lucide-react'
import { Link, NavLink, useLocation } from 'react-router'
import { useJournal } from '../journal/store'
import { toggleTheme, useTheme } from '../shared/theme'
import { useTasks } from '../todo/store'

export default function Sidebar() {
  const { entries } = useJournal()
  const activeTasks = useTasks().filter((t) => t.completedAt === null).length
  const theme = useTheme()
  const { pathname, search } = useLocation()

  const tagCounts = new Map<string, number>()
  for (const tag of entries.flatMap((e) => e.tags)) tagCounts.set(tag, (tagCounts.get(tag) ?? 0) + 1)
  const currentTag = pathname.startsWith('/journal') ? new URLSearchParams(search).get('tag') : null

  const sections = [
    { to: '/journal', label: 'Journal', icon: NotebookText, count: entries.length },
    { to: '/todo', label: 'Todo', icon: CircleCheck, count: activeTasks },
  ]
  const switchLabel = theme === 'dark' ? 'Light theme' : 'Dark theme'

  return (
    <header className="sidebar">
      <Link to="/journal" className="brand" title="Daybook">
        <img src="/favicon.svg" alt="" width="28" height="28" />
        <span className="side-label">Daybook</span>
      </Link>

      <div className="create">
        <Link to="/journal/new" className="button primary" title="New entry">
          <Plus aria-hidden="true" />
          <span className="side-label">New entry</span>
        </Link>
        <Link to="/todo" state="new-task" className="button new-task" title="New task">
          <ListPlus aria-hidden="true" />
          <span className="side-label">New task</span>
        </Link>
      </div>

      <nav className="nav" aria-label="Main">
        {sections.map(({ to, label, icon: Icon, count }) => (
          <NavLink key={to} to={to} className="side-link" title={label}>
            <Icon aria-hidden="true" />
            <span className="side-label">{label}</span>
            {count > 0 && (
              <span className="side-count" aria-hidden="true">
                {count}
              </span>
            )}
          </NavLink>
        ))}
      </nav>

      {tagCounts.size > 0 && (
        <nav className="side-tags" aria-labelledby="tags-heading">
          <h2 id="tags-heading">Journal tags</h2>
          {[...tagCounts].sort().map(([tag, count]) => (
            <Link
              key={tag}
              to={`/journal?tag=${encodeURIComponent(tag)}`}
              className="side-link"
              aria-current={tag === currentTag ? 'true' : undefined}
            >
              <Hash aria-hidden="true" />
              <span className="side-tag">{tag}</span>
              <span className="side-count" aria-hidden="true">
                {count}
              </span>
            </Link>
          ))}
        </nav>
      )}

      <button type="button" className="side-link theme-toggle" title={switchLabel} onClick={toggleTheme}>
        {theme === 'dark' ? <Sun aria-hidden="true" /> : <Moon aria-hidden="true" />}
        <span className="side-label">{switchLabel}</span>
      </button>
    </header>
  )
}
