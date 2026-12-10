import { useEffect, useState } from 'react'
import { errorMessage } from './requests'

type Load<T> = (signal: AbortSignal) => Promise<T>
type Result<T> = { kind: 'ready'; data: T } | { kind: 'error'; message: string }
export function useQuery<T>(load: Load<T>) {
  const [version, setVersion] = useState(0)
  const [result, setResult] = useState<{
    version: number
    load: Load<T>
    value: Result<T>
  }>()
  useEffect(() => {
    const controller = new AbortController()
    const finish = (value: Result<T>) => {
      if (!controller.signal.aborted) setResult({ version, load, value })
    }
    load(controller.signal)
      .then((data) => finish({ kind: 'ready', data }))
      .catch((error: unknown) =>
        finish({ kind: 'error', message: errorMessage(error) }),
      )
    return () => controller.abort()
  }, [load, version])
  const state =
    result?.version === version && result.load === load
      ? result.value
      : { kind: 'loading' as const }
  return { state, retry: () => setVersion((n) => n + 1) }
}
