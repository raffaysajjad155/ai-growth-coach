import {
  Bar,
  BarChart,
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
export interface Metric {
  name: string
  count: number
}
export function MetricChart({
  data,
  label,
  line = false,
}: {
  data: Metric[]
  label: string
  line?: boolean
}) {
  const grid = (
    <CartesianGrid
      vertical={false}
      stroke="var(--border)"
      strokeDasharray="3 5"
    />
  )
  const x = (
    <XAxis
      dataKey="name"
      stroke="var(--muted)"
      tickLine={false}
      axisLine={false}
      tick={{ fontSize: 11 }}
      height={48}
      interval="preserveStartEnd"
    />
  )
  const y = (
    <YAxis
      allowDecimals={false}
      width={30}
      stroke="var(--muted)"
      tickLine={false}
      axisLine={false}
      tick={{ fontSize: 11 }}
    />
  )
  const tip = (
    <Tooltip
      contentStyle={{
        backgroundColor: 'var(--raised)',
        borderColor: 'var(--border)',
        color: 'var(--text)',
      }}
      cursor={{ fill: 'var(--wash)' }}
    />
  )
  return (
    <div className="chart" role="group" aria-label={label}>
      <ResponsiveContainer width="100%" height={210}>
        {line ? (
          <LineChart data={data}>
            {grid}
            {x}
            {y}
            {tip}
            <Line
              type="linear"
              name="Reviews"
              dataKey="count"
              stroke="var(--mint)"
              strokeWidth={3}
              dot={{ r: 4 }}
              isAnimationActive={false}
            />
          </LineChart>
        ) : (
          <BarChart data={data}>
            {grid}
            {x}
            {y}
            {tip}
            <Bar
              dataKey="count"
              name="Reviews"
              fill="var(--violet)"
              radius={[5, 5, 0, 0]}
              maxBarSize={44}
              isAnimationActive={false}
            />
          </BarChart>
        )}
      </ResponsiveContainer>
      <details className="chart-data">
        <summary>Chart data</summary>
        <ul>
          {data.map((d) => (
            <li key={d.name}>
              {d.name} · {d.count}
            </li>
          ))}
        </ul>
      </details>
    </div>
  )
}
