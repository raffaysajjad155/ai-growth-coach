import axios from 'axios'
import { useSyncExternalStore } from 'react'

let slowRequests = 0
const listeners = new Set<() => void>()
function change(count: number) {
  slowRequests += count
  listeners.forEach((listener) => listener())
}
function subscribe(listener: () => void) {
  listeners.add(listener)
  return () => {
    listeners.delete(listener)
  }
}
export function useSlowRequest() {
  return useSyncExternalStore(subscribe, () => slowRequests > 0)
}
export async function tracked<T>(request: PromiseLike<T>): Promise<T> {
  let slow = false
  const timer = window.setTimeout(() => {
    slow = true
    change(1)
  }, 6000)
  try {
    return await request
  } finally {
    window.clearTimeout(timer)
    if (slow) change(-1)
  }
}
export function errorMessage(error: unknown): string {
  if (axios.isAxiosError(error)) {
    if (error.code === 'ECONNABORTED')
      return 'The server took longer than 90 seconds. Please retry.'
    if (!error.response)
      return 'Could not reach the server. Check your connection and retry.'
    const detail: unknown = error.response.data?.detail
    return typeof detail === 'string'
      ? detail
      : 'The server returned HTTP ' + error.response.status + '. Please retry.'
  }
  return error instanceof Error
    ? error.message
    : 'Something went wrong. Please retry.'
}
