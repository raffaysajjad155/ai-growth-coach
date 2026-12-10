import { useState } from 'react'
import {
  AlertTriangle,
  BookOpen,
  Check,
  Copy,
  Lightbulb,
  Wrench,
} from 'lucide-react'
import type { FeedbackData } from '../lib/api'
const fields = [
  ['what_is_wrong', 'What is wrong', AlertTriangle, 'amber'],
  ['why_it_is_wrong', 'Why it matters', Lightbulb, 'violet'],
  ['how_to_fix', 'How to fix it', Wrench, 'mint'],
  ['concept_to_study', 'Concept to study', BookOpen, 'blue'],
] as const
export default function Feedback({ data }: { data: FeedbackData }) {
  const [copied, setCopied] = useState('')
  async function copy() {
    try {
      await navigator.clipboard.writeText(data.how_to_fix)
      setCopied('Copied')
    } catch {
      setCopied('Select the fix text to copy it manually.')
    }
  }
  return (
    <div className="feedback-grid">
      {fields.map(([key, title, Icon, tone], i) => (
        <article
          key={key}
          className={'feedback ' + tone}
          style={{ animationDelay: i * 45 + 'ms' }}
        >
          <header>
            <Icon size={16} />
            <h4>{title}</h4>
            {key === 'how_to_fix' && (
              <button title="Copy fix" aria-label="Copy fix" onClick={copy}>
                {copied === 'Copied' ? <Check size={15} /> : <Copy size={15} />}
              </button>
            )}
          </header>
          <p>{data[key]}</p>
          {key === 'how_to_fix' && <small role="status">{copied}</small>}
        </article>
      ))}
    </div>
  )
}
