import { useState } from 'react'
import { ArrowDown, ArrowUp, ArrowUpDown, Search } from 'lucide-react'
import { mentors } from '../lib/api'
import type { MentorMember } from '../lib/api'
import { ago } from '../lib/format'
import { useQuery } from '../lib/useQuery'
import { Empty, Failure, Loading } from '../components/States'
const columns = [
  ['member_id', 'Member'],
  ['total_submissions', 'Submissions'],
  ['last_active', 'Last active'],
] as const
export default function Mentor() {
  const { state, retry } = useQuery(mentors)
  const [query, setQuery] = useState('')
  const [sort, setSort] = useState<{ key: keyof MentorMember; asc: boolean }>({
    key: 'last_active',
    asc: false,
  })
  if (state.kind === 'loading')
    return <Loading label="Loading mentor dashboard" />
  if (state.kind === 'error')
    return <Failure message={state.message} retry={retry} />
  const rows = state.data.members
    .filter((m) =>
      m.member_id.toLowerCase().includes(query.trim().toLowerCase()),
    )
    .sort((a, b) => {
      const diff =
        sort.key === 'total_submissions'
          ? a.total_submissions - b.total_submissions
          : sort.key === 'last_active'
            ? Date.parse(a.last_active) - Date.parse(b.last_active)
            : a.member_id.localeCompare(b.member_id)
      return sort.asc ? diff : -diff
    })
  return (
    <section className="page">
      <div className="page-heading">
        <div>
          <h2>Mentor dashboard</h2>
          <p>Track review activity across your members.</p>
        </div>
      </div>
      <section className="panel pad">
        <header className="section-head">
          <h3>Members</h3>
          <label className="input-icon search">
            <Search />
            <input
              aria-label="Search members"
              placeholder="Search members"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
          </label>
        </header>
        {!rows.length ? (
          <Empty title={query ? 'No matching members' : 'No members yet'}>
            {query
              ? 'Try another name or email.'
              : 'Member activity appears after a submission.'}
          </Empty>
        ) : (
          <div className="table-scroll">
            <table>
              <thead>
                <tr>
                  {columns.map(([key, label]) => {
                    const active = sort.key === key
                    const Icon = active
                      ? sort.asc
                        ? ArrowUp
                        : ArrowDown
                      : ArrowUpDown
                    return (
                      <th
                        key={key}
                        aria-sort={
                          active
                            ? sort.asc
                              ? 'ascending'
                              : 'descending'
                            : 'none'
                        }
                      >
                        <button
                          onClick={() =>
                            setSort({
                              key,
                              asc: active ? !sort.asc : key === 'member_id',
                            })
                          }
                        >
                          {label}
                          <Icon size={14} />
                        </button>
                      </th>
                    )
                  })}
                </tr>
              </thead>
              <tbody>
                {rows.map((m) => (
                  <tr key={m.member_id}>
                    <td>{m.member_id}</td>
                    <td>{m.total_submissions}</td>
                    <td>
                      <time dateTime={m.last_active}>{ago(m.last_active)}</time>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </section>
  )
}
