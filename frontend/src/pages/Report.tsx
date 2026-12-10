import { useCallback } from 'react'
import { ArrowUpRight, BookOpen, TrendingUp } from 'lucide-react'
import { report } from '../lib/api'
import { category, shortDate } from '../lib/format'
import { useQuery } from '../lib/useQuery'
import { Empty, Failure, Loading } from '../components/States'
import { MetricChart } from '../components/Charts'
function Gauge({ score }: { score: number }) {
  const label =
    score > 0 ? 'Improving' : score < 0 ? 'Needs attention' : 'Holding steady'
  return (
    <div className={'gauge ' + (score < 0 ? 'amber' : 'mint')}>
      <svg viewBox="0 0 120 120" aria-hidden="true">
        <circle cx="60" cy="60" r="51" />
        <circle
          cx="60"
          cy="60"
          r="51"
          pathLength="100"
          strokeDasharray={Math.min(100, Math.abs(score)) + ' 100'}
        />
      </svg>
      <div>
        <strong>
          {score > 0 ? '+' : ''}
          {score}
        </strong>
        <small>{label}</small>
      </div>
    </div>
  )
}
function resourceUrl(value: string) {
  try {
    const url = new URL(value)
    if (['http:', 'https:'].includes(url.protocol)) return url
  } catch {
    /* Some backend versions return a reading title. */
  }
  return null
}
export default function Report({ member }: { member: string }) {
  const { state, retry } = useQuery(
    useCallback((s: AbortSignal) => report(member, s), [member]),
  )
  if (state.kind === 'loading')
    return <Loading label="Generating your report" />
  if (state.kind === 'error')
    return <Failure message={state.message} retry={retry} />
  const r = state.data
  if (r.status === 'no_data')
    return (
      <div className="page">
        <h2>Growth report</h2>
        <Empty title="Your report is waiting for its first review">
          Submit some code to see your progress over time.
        </Empty>
      </div>
    )
  const dates = new Map<string, number>()
  r.timeline.forEach(({ date }) => {
    const day = date.slice(0, 10)
    dates.set(day, (dates.get(day) ?? 0) + 1)
  })
  return (
    <section className="page">
      <div className="page-heading">
        <div>
          <h2>Growth report</h2>
          <p>
            {r.total_submissions} reviews · Generated{' '}
            {shortDate(r.generated_at)}
          </p>
        </div>
      </div>
      <div className="report-grid">
        <section className="panel pad">
          <h3>
            <TrendingUp /> Improvement score
          </h3>
          <Gauge score={r.improvement_score} />
        </section>
        <section className="panel pad">
          <h3>Category breakdown</h3>
          {Object.keys(r.category_breakdown).length ? (
            <MetricChart
              label="Reviews by category"
              data={Object.entries(r.category_breakdown).map(([k, count]) => ({
                name: category(k),
                count,
              }))}
            />
          ) : (
            <Empty title="No categories recorded" />
          )}
        </section>
      </div>
      <section className="panel pad">
        <h3>Review timeline</h3>
        {dates.size ? (
          <>
            <MetricChart
              line
              label="Reviews per day"
              data={Array.from(dates.keys())
                .sort()
                .map((day) => ({ name: day, count: dates.get(day) ?? 0 }))}
            />
            <details className="chart-data">
              <summary>Patterns over time</summary>
              <ul>
                {[...r.timeline]
                  .sort((a, b) => a.date.localeCompare(b.date))
                  .map((t, i) => (
                    <li key={i}>
                      {shortDate(t.date)} · {category(t.category)}
                    </li>
                  ))}
              </ul>
            </details>
          </>
        ) : (
          <Empty title="No timeline yet" />
        )}
      </section>
      <div className="report-grid">
        <section className="panel pad">
          <h3>Areas to practice</h3>
          <div className="chips">
            {r.weak_categories.length ? (
              r.weak_categories.map((c) => (
                <span className="pill" key={c}>
                  {category(c)}
                </span>
              ))
            ) : (
              <p>No weak categories flagged.</p>
            )}
          </div>
        </section>
        <section className="panel pad">
          <h3>
            <BookOpen /> Recommended reading
          </h3>
          <ul className="resources">
            {r.recommended_resources.length ? (
              r.recommended_resources.map((value, i) => {
                const url = resourceUrl(value)
                return (
                  <li key={i}>
                    <a
                      href={
                        url?.href ??
                        'https://duckduckgo.com/?q=' + encodeURIComponent(value)
                      }
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      {url
                        ? url.hostname + url.pathname
                        : 'Find reading: ' + value}
                      <ArrowUpRight size={14} />
                    </a>
                  </li>
                )
              })
            ) : (
              <li>No reading recommendations yet.</li>
            )}
          </ul>
        </section>
      </div>
    </section>
  )
}
