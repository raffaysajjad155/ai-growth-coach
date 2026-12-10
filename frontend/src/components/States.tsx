import { useEffect, useState } from 'react'
import { AlertCircle, Box, LoaderCircle, RotateCcw, X } from 'lucide-react'
import { useSlowRequest } from '../lib/requests'

export function Loading({ label = 'Loading workspace' }: { label?: string }) {
  return (
    <div className="state" role="status">
      <LoaderCircle className="spin" />
      {label}
      <i className="skeleton" />
    </div>
  )
}
export function Failure({
  message,
  retry,
}: {
  message: string
  retry: () => void
}) {
  return (
    <div className="failure" role="alert">
      <AlertCircle size={16} />
      <span>{message}</span>
      <button onClick={retry}>
        <RotateCcw size={14} />
        Retry
      </button>
    </div>
  )
}
export function Empty({
  title,
  children,
}: {
  title: string
  children?: React.ReactNode
}) {
  return (
    <div className="state empty">
      <Box />
      <strong>{title}</strong>
      {children && <p>{children}</p>}
    </div>
  )
}
export function SlowBanner() {
  return useSlowRequest() ? (
    <aside className="slow" role="status">
      <LoaderCircle className="spin" size={16} />
      Waking up the server, the first request can take up to a minute.
    </aside>
  ) : null
}
export function Toast({ message }: { message: string }) {
  const [visible, setVisible] = useState(true)
  useEffect(() => {
    const timer = setTimeout(() => setVisible(false), 6500)
    return () => clearTimeout(timer)
  }, [])
  return visible ? (
    <aside className="toast" role="status">
      {message}
      <button
        aria-label="Dismiss notification"
        onClick={() => setVisible(false)}
      >
        <X size={15} />
      </button>
    </aside>
  ) : null
}
