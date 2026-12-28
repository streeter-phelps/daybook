import { useSearchParams } from 'react-router'

export const JOURNAL_FILTERS = ['q', 'mood', 'tag']

/** Builds links within the journal that keep the entry list's current filters. */
export function useJournalLink() {
  const [params] = useSearchParams()
  return (path: string, extra: Record<string, string> = {}) => {
    const kept = new URLSearchParams(extra)
    for (const name of JOURNAL_FILTERS) {
      const value = params.get(name)
      if (value) kept.set(name, value)
    }
    const search = kept.toString()
    return search ? `${path}?${search}` : path
  }
}
