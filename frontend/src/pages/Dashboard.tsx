import { useCallback, useState } from 'react'
import { ChevronDown, FileCode2 } from 'lucide-react'
import { submissions } from '../lib/api'
import { ago, shortDate } from '../lib/format'
import { useQuery } from '../lib/useQuery'
import { Loading, Failure, Empty } from '../components/States'
import Feedback from '../components/Feedback'
import { MetricChart } from '../components/Charts'
export default function Dashboard({ member }: { member: string }) {
  const { state, retry } = useQuery(
    useCallback((s: AbortSignal) => submissions(member, s), [member]),
  )
  const [language, setLanguage] = useState('')
  if (state.kind === 'loading')
    return <Loading label="Loading your review history" />
  if (state.kind === 'error')
    return <Failure message={state.message} retry={retry} />
  const rows = state.data
  const counts = new Map<string, number>()
  rows.forEach((row) =>
    counts.set(row.language, (counts.get(row.language) ?? 0) + 1),
  )
  return (
    <section className="page">
      <div className="page-heading">
        <div>
          <h2>Your dashboard</h2>
          <p>A personal record of the code you’ve reviewed.</p>
        </div>
      </div>
      {!rows.length ? (
        <Empty title="Your review history starts here">
          Run your first review in Submit.
        </Empty>
      ) : (
        <>
          <div className="stats">
            {[
              ['Total reviews', rows.length],
              ['Languages used', counts.size],
              ['Most recent', ago(rows[0].created_at)],
            ].map(([label, value]) => (
              <div className="panel stat" key={label}>
                <span>{label}</span>
                <strong>{value}</strong>
              </div>
            ))}
          </div>
          <section className="panel pad">
            <h3>Reviews by language</h3>
            <MetricChart
              data={Array.from(counts, ([name, count]) => ({ name, count }))}
              label="Submission counts by programming language"
            />
          </section>
          <section className="panel pad">
            <header className="section-head">
              <h3>Submission history</h3>
              <select
                aria-label="Filter history by language"
                value={language}
                onChange={(e) => setLanguage(e.target.value)}
              >
                <option value="">All languages</option>
                {Array.from(counts.keys(), (l) => (
                  <option key={l}>{l}</option>
                ))}
              </select>
            </header>
            {rows
              .filter((r) => !language || r.language === language)
              .map((row) => (
                <details className="history" key={row.id}>
                  <summary>
                    <FileCode2 size={17} />
                    <b>{row.language}</b>
                    <span>{shortDate(row.created_at)}</span>
                    <ChevronDown size={16} />
                  </summary>
                  <pre className="code">{row.code}</pre>
                  {'error' in row.feedback_json ? (
                    <p className="muted">This review could not be parsed.</p>
                  ) : (
                    <Feedback data={row.feedback_json} />
                  )}
                </details>
              ))}
          </section>
        </>
      )}
    </section>
  )
}
