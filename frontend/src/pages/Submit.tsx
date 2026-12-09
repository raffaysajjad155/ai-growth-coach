import { useRef, useState } from 'react'
import type { KeyboardEvent } from 'react'
import {
  Activity,
  ArrowUpRight,
  Braces,
  Code2,
  CornerDownRight,
  FileCode2,
  Layers3,
  ListChecks,
  LoaderCircle,
  Play,
  ScanLine,
} from 'lucide-react'
import { patterns, submitCode, wakeBackend } from '../lib/api'
import type { FeedbackData, PatternResponse } from '../lib/api'
import { category } from '../lib/format'
import { errorMessage } from '../lib/requests'
import { Failure, Loading } from '../components/States'
import Feedback from '../components/Feedback'
const languages = [
  'python',
  'javascript',
  'typescript',
  'java',
  'cpp',
  'c',
  'csharp',
  'go',
  'rust',
  'php',
  'sql',
]
const extensions = [
  'py',
  'js',
  'ts',
  'java',
  'cpp',
  'c',
  'cs',
  'go',
  'rs',
  'php',
  'sql',
]
type Review =
  | { status: 'idle' | 'loading' }
  | { status: 'error'; message: string }
  | { status: 'ready'; data: FeedbackData }
function PatternAlert({
  result,
  concept,
}: {
  result: PatternResponse
  concept: string
}) {
  if (result.status === 'not_enough_data')
    return (
      <p className="pattern-note">
        <Layers3 />
        Pattern engine · {result.count} of 3 submissions
      </p>
    )
  const entries = Object.entries(result.flagged)
  if (!entries.length)
    return (
      <p className="pattern-note">
        <ListChecks /> No repeating pattern flagged in your recent submissions.
      </p>
    )
  return (
    <aside className="pattern-alert">
      <h3>
        <Activity size={18} /> Recurring pattern
      </h3>
      {entries.map(([key, n]) => (
        <p key={key}>
          You’ve repeated “{category(key)}” {n} times in your last 5
          submissions.
        </p>
      ))}
      <strong>Study next · {concept}</strong>
    </aside>
  )
}
export default function Submit({ member }: { member: string }) {
  const [code, setCode] = useState('')
  const [language, setLanguage] = useState('python')
  const [review, setReview] = useState<Review>({ status: 'idle' })
  const warmed = useRef(false)
  const [warmError, setWarmError] = useState('')
  async function warm() {
    if (warmed.current) return
    warmed.current = true
    setWarmError('')
    try {
      await wakeBackend()
    } catch (error) {
      warmed.current = false
      setWarmError(errorMessage(error))
    }
  }
  const [empty, setEmpty] = useState(false)
  const [pattern, setPattern] = useState<PatternResponse>()
  const [patternError, setPatternError] = useState('')
  const [checking, setChecking] = useState(false)
  const gutter = useRef<HTMLPreElement>(null)
  const editor = useRef<HTMLTextAreaElement>(null)
  const releaseTab = useRef(false)
  const generation = useRef(0)
  const lines = code.split('\n').length
  async function check(id: number) {
    setChecking(true)
    setPatternError('')
    try {
      const result = await patterns(member)
      if (id === generation.current) setPattern(result)
    } catch (e) {
      if (id === generation.current) setPatternError(errorMessage(e))
    } finally {
      if (id === generation.current) setChecking(false)
    }
  }
  async function run() {
    if (review.status === 'loading') return
    if (!code.trim()) {
      setEmpty(true)
      editor.current?.focus()
      return
    }
    const id = ++generation.current
    setEmpty(false)
    setPattern(undefined)
    setChecking(false)
    setPatternError('')
    setReview({ status: 'loading' })
    try {
      const { feedback_result: result } = await submitCode(
        code,
        language,
        member,
      )
      if (result.status !== 'success') {
        setReview({
          status: 'error',
          message: 'The AI returned an unreadable answer. Please try again.',
        })
        return
      }
      setReview({ status: 'ready', data: result.data })
      void check(id)
    } catch (e) {
      setReview({ status: 'error', message: errorMessage(e) })
    }
  }
  function indent(e: KeyboardEvent<HTMLTextAreaElement>) {
    if (e.key === 'Escape') {
      releaseTab.current = true
      return
    }
    if (e.key !== 'Tab' || e.shiftKey || releaseTab.current) {
      releaseTab.current = false
      return
    }
    e.preventDefault()
    const input = e.currentTarget
    const start = input.selectionStart
    setCode(code.slice(0, start) + '  ' + code.slice(input.selectionEnd))
    requestAnimationFrame(() => input.setSelectionRange(start + 2, start + 2))
  }
  return (
    <section className="page">
      <div className="page-heading">
        <div>
          <h2>Review workspace</h2>
          <p>Submit a snippet and explore your feedback.</p>
        </div>
        <span className="heading-symbol">
          <Code2 />
        </span>
      </div>
      <div className="workspace-grid">
        <section className="panel editor-panel">
          <header className="panel-head">
            <span className="icon-tile">
              <Braces />
            </span>
            <h3>Code editor</h3>
            <select
              aria-label="Code language"
              value={language}
              onChange={(e) => setLanguage(e.target.value)}
            >
              {languages.map((l) => (
                <option key={l}>{l}</option>
              ))}
            </select>
          </header>
          <div className="editor-file">
            <FileCode2 size={14} /> snippet.
            {extensions[languages.indexOf(language)]}
          </div>
          <div className="editor-body">
            <div className="gutter" aria-hidden="true">
              <pre ref={gutter}>
                {Array.from({ length: lines }, (_, i) => i + 1).join('\n')}
              </pre>
            </div>
            <textarea
              ref={editor}
              onFocus={warm}
              aria-label="Code to review"
              aria-describedby="editor-help"
              aria-invalid={empty}
              spellCheck={false}
              wrap="off"
              value={code}
              placeholder="// Paste your code here"
              onScroll={(e) => {
                if (gutter.current)
                  gutter.current.style.transform =
                    'translateY(-' + e.currentTarget.scrollTop + 'px)'
              }}
              onChange={(e) => {
                setCode(e.target.value)
                setEmpty(false)
              }}
              onKeyDown={indent}
            />
          </div>
          <div className="editor-meta">
            <span>
              {lines} {lines === 1 ? 'line' : 'lines'}
            </span>
            <span>{code.length} characters</span>
          </div>
          {empty && (
            <p className="inline-error" role="alert">
              Paste some code before running a review.
            </p>
          )}
          {warmError && <Failure message={warmError} retry={warm} />}
          <div className="editor-actions">
            <small id="editor-help">Tab to indent · Esc then Tab to exit</small>
            <button
              className="primary"
              disabled={review.status === 'loading'}
              onClick={run}
            >
              {review.status === 'loading' ? (
                <LoaderCircle className="spin" />
              ) : (
                <Play size={16} />
              )}{' '}
              {review.status === 'loading' ? 'Reviewing…' : 'Run review'}
            </button>
          </div>
        </section>
        <section className="panel result-panel" aria-label="Review results">
          <header className="panel-head">
            <span className="icon-tile purple">
              <ScanLine />
            </span>
            <h3>Review output</h3>
            <ArrowUpRight size={16} />
          </header>
          {review.status === 'idle' && (
            <div className="result-empty">
              <div className="scan-graphic" aria-hidden="true">
                <div>
                  <ScanLine />
                  <i />
                </div>
              </div>
              <h4>Ready for your code</h4>
              <p>
                Run a review to see the issue, its cause, a suggested fix, and
                what to study next.
              </p>
              <span className="terminal-hint">
                <CornerDownRight size={13} /> awaiting input
              </span>
            </div>
          )}
          {review.status === 'loading' && (
            <Loading label="Reviewing your code" />
          )}
          {review.status === 'error' && (
            <Failure message={review.message} retry={run} />
          )}
          {review.status === 'ready' && (
            <div className="result-content">
              <Feedback data={review.data} />
              {checking && <Loading label="Checking recent patterns" />}
              {patternError && (
                <Failure
                  message={patternError}
                  retry={() => void check(generation.current)}
                />
              )}
              {pattern && (
                <PatternAlert
                  result={pattern}
                  concept={review.data.concept_to_study}
                />
              )}
            </div>
          )}
        </section>
      </div>
    </section>
  )
}
