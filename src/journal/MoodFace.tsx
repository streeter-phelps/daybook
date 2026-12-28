import type { Mood } from './types'

const MOUTHS: Record<Mood, string> = {
  rough: 'M10.5 23.5q5.5-7 11 0',
  low: 'M11 22.5q5-3.5 10 0',
  okay: 'M11 21.5h10',
  good: 'M10.5 20q5.5 5 11 0',
  great: 'M9.5 19h13q-1 6.5-6.5 6.5T9.5 19z',
}

/** Decorative: always pair it with a text label. */
export default function MoodFace({ mood }: { mood: Mood }) {
  return (
    <svg className={`face face-${mood}`} viewBox="0 0 32 32" aria-hidden="true">
      <circle className="face-fill" cx="16" cy="16" r="15" />
      <circle cx="11" cy="13" r="1.7" />
      <circle cx="21" cy="13" r="1.7" />
      <path className={mood === 'great' ? undefined : 'face-line'} d={MOUTHS[mood]} />
    </svg>
  )
}
