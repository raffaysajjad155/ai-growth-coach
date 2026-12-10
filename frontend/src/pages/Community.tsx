import { useCallback, useState } from 'react'
import { MessageCircle, Send, ThumbsDown, ThumbsUp } from 'lucide-react'
import { addComment, comments, community } from '../lib/api'
import type { CommunitySubmission, Id, Vote } from '../lib/api'
import { ago, shortName } from '../lib/format'
import { errorMessage } from '../lib/requests'
import { useQuery } from '../lib/useQuery'
import { castVote, useVote } from '../lib/votes'
import { Empty, Failure, Loading, Toast } from '../components/States'
function Thread({ id, member }: { id: Id; member: string }) {
  const { state, retry } = useQuery(
    useCallback((s: AbortSignal) => comments(id, s), [id]),
  )
  const [text, setText] = useState('')
  const [saving, setSaving] = useState(false)
  const [issue, setIssue] = useState('')
  const [attempt, setAttempt] = useState(0)
  async function send() {
    if (!text.trim() || saving) return
    setSaving(true)
    setIssue('')
    try {
      await addComment(id, member, text.trim())
      setText('')
      retry()
    } catch (e) {
      setIssue(errorMessage(e))
      setAttempt((n) => n + 1)
    } finally {
      setSaving(false)
    }
  }
  return (
    <section className="thread" aria-label="Comment thread">
      {state.kind === 'loading' ? (
        <Loading label="Loading comments" />
      ) : state.kind === 'error' ? (
        <Failure message={state.message} retry={retry} />
      ) : state.data.length ? (
        <ul>
          {state.data.map((c) => (
            <li key={c.id}>
              <strong>{shortName(c.author_id)}</strong>
              <time dateTime={c.created_at}>{ago(c.created_at)}</time>
              <p>{c.comment_text}</p>
            </li>
          ))}
        </ul>
      ) : (
        <p className="muted">No comments yet. Start the discussion.</p>
      )}
      <form
        onSubmit={(e) => {
          e.preventDefault()
          void send()
        }}
      >
        <label>
          Join the discussion
          <textarea
            rows={2}
            placeholder="Write a comment"
            value={text}
            onChange={(e) => setText(e.target.value)}
          />
        </label>
        <button className="secondary" disabled={saving || !text.trim()}>
          <Send size={14} />
          {saving ? 'Posting…' : 'Post comment'}
        </button>
      </form>
      {issue && (
        <>
          <Failure message={issue} retry={send} />
          <Toast key={attempt} message={'Comment failed. ' + issue} />
        </>
      )}
    </section>
  )
}
function Post({ row, member }: { row: CommunitySubmission; member: string }) {
  const [expanded, setExpanded] = useState(false)
  const [problem, setProblem] = useState<{ type: Vote; message: string }>()
  const chosen = useVote(member, row.id)
  async function choose(type: Vote) {
    setProblem(undefined)
    try {
      await castVote(member, row.id, type)
    } catch (e) {
      setProblem({ type, message: errorMessage(e) })
    }
  }
  return (
    <article className="panel post">
      <header>
        <span className="avatar">
          {row.member_id.slice(0, 1).toUpperCase()}
        </span>
        <strong>{shortName(row.member_id)}</strong>
        <time dateTime={row.created_at}>{ago(row.created_at)}</time>
        <span className="pill">{row.language}</span>
      </header>
      <pre className="code preview">{row.code}</pre>
      <p>
        {'error' in row.feedback_json
          ? 'Review unavailable for this submission.'
          : row.feedback_json.what_is_wrong}
      </p>
      <div className="post-actions">
        <div className="vote-group" aria-label="Your votes this session">
          {(['up', 'down'] as const).map((type) => (
            <button
              key={type}
              aria-label={'Vote ' + type}
              title="Votes from this session"
              aria-pressed={chosen === type}
              disabled={!!chosen}
              onClick={() => void choose(type)}
            >
              {type === 'up' ? <ThumbsUp /> : <ThumbsDown />}
              {Number(chosen === type)}
            </button>
          ))}
        </div>
        <button
          className="text-btn"
          aria-expanded={expanded}
          onClick={() => setExpanded(!expanded)}
        >
          <MessageCircle size={15} />
          Comments
        </button>
      </div>
      {problem && (
        <>
          <Failure
            message={problem.message}
            retry={() => void choose(problem.type)}
          />
          <Toast message={problem.message} />
        </>
      )}
      {expanded && <Thread id={row.id} member={member} />}
    </article>
  )
}
export default function Community({ member }: { member: string }) {
  const { state, retry } = useQuery(community)
  return (
    <section className="page">
      <div className="page-heading">
        <div>
          <h2>Community feed</h2>
          <p>Explore recent reviews and discuss fixes with other developers.</p>
        </div>
      </div>
      {state.kind === 'loading' ? (
        <Loading label="Loading community reviews" />
      ) : state.kind === 'error' ? (
        <Failure message={state.message} retry={retry} />
      ) : !state.data.length ? (
        <Empty title="The feed is quiet">
          Submitted reviews will appear here.
        </Empty>
      ) : (
        <div className="feed">
          {state.data.map((row) => (
            <Post key={row.id} row={row} member={member} />
          ))}
        </div>
      )}
    </section>
  )
}
