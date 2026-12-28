import { X } from 'lucide-react'
import { useState } from 'react'

interface Props {
  id: string
  tags: string[]
  suggestions: string[]
  onChange: (tags: string[]) => void
}

export default function TagInput({ id, tags, suggestions, onChange }: Props) {
  const [text, setText] = useState('')

  function add(value: string) {
    const next = [...tags]
    for (const part of value.split(',')) {
      const tag = part.trim().replace(/^#+/, '').trim().toLowerCase()
      if (tag && !next.includes(tag)) next.push(tag)
    }
    if (next.length > tags.length) onChange(next)
    setText('')
  }

  return (
    <div className="tag-input">
      {tags.map((tag) => (
        <span key={tag} className="tag">
          {tag}
          <button
            type="button"
            aria-label={`Remove tag ${tag}`}
            onClick={() => onChange(tags.filter((t) => t !== tag))}
          >
            <X aria-hidden="true" />
          </button>
        </span>
      ))}
      <input
        id={id}
        value={text}
        list={`${id}-suggestions`}
        maxLength={60}
        placeholder={tags.length ? 'Add another' : 'work, family, travel'}
        onChange={(e) => (e.target.value.includes(',') ? add(e.target.value) : setText(e.target.value))}
        onKeyDown={(e) => {
          if (e.nativeEvent.isComposing) return
          if (e.key === 'Enter' && !e.ctrlKey && !e.metaKey) {
            e.preventDefault()
            add(text)
          } else if (e.key === 'Backspace' && !text && tags.length) {
            onChange(tags.slice(0, -1))
          }
        }}
        onBlur={() => add(text)}
      />
      <datalist id={`${id}-suggestions`}>
        {suggestions.filter((s) => !tags.includes(s)).map((s) => <option key={s} value={s} />)}
      </datalist>
    </div>
  )
}
