import { useEffect, useState } from 'react'
import { useLocation, useSearchParams } from 'react-router'

/** Filters kept in the URL, so Back and refresh return to the same results. */
export function useFilters(names: string[]) {
  const [params, setParams] = useSearchParams()
  const { state } = useLocation()
  // The search box keeps its own state so typing never waits on the router.
  const [query, setQueryText] = useState(params.get('q') ?? '')

  // Other navigation, such as a header link, resets the box to match the URL.
  useEffect(() => {
    if (state !== 'filtering') setQueryText(params.get('q') ?? '')
  }, [params, state])

  function setParam(name: string, value: string | null) {
    setParams(
      (previous) => {
        const next = new URLSearchParams(previous)
        if (value) next.set(name, value)
        else next.delete(name)
        return next
      },
      { replace: true, state: 'filtering' },
    )
  }

  return {
    params,
    setParam,
    query,
    setQuery(value: string) {
      setQueryText(value)
      setParam('q', value)
    },
    clear() {
      setQueryText('')
      setParams(
        (previous) => {
          const next = new URLSearchParams(previous)
          names.forEach((name) => next.delete(name))
          return next
        },
        { replace: true },
      )
    },
  }
}

/** True if every word of the query appears somewhere in the given text. */
export function matchesQuery(query: string, parts: string[]): boolean {
  const text = parts.join(' ').toLowerCase()
  return query.toLowerCase().split(/\s+/).every((word) => text.includes(word))
}
