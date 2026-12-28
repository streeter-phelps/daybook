import { Sparkles } from 'lucide-react'
import { useSampleData } from './sampleData'

// Both buttons disappear once used, so hand focus to the page they changed.
const focusPage = () => document.getElementById('content')?.focus({ preventScroll: true })

export function LoadSampleButton() {
  const { loadSamples } = useSampleData()
  return (
    <button
      type="button"
      className="button"
      onClick={() => {
        loadSamples()
        focusPage()
      }}
    >
      <Sparkles aria-hidden="true" />
      Load sample data
    </button>
  )
}

/** Shown while sample items exist, so nobody mistakes them for their own. */
export function SampleNotice() {
  const { hasSamples, removeSamples } = useSampleData()
  if (!hasSamples) return null
  return (
    <p className="sample-notice">
      <span>You’re looking at sample data.</span>
      <button
        type="button"
        className="link"
        onClick={() => {
          removeSamples()
          focusPage()
        }}
      >
        Remove sample data
      </button>
    </p>
  )
}
