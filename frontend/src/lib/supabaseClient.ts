import { createClient } from '@supabase/supabase-js'
const url = import.meta.env.VITE_SUPABASE_URL
const key = import.meta.env.VITE_SUPABASE_KEY
function configured(value: string | undefined) {
  if (!value) return false
  try {
    return ['https:', 'http:'].includes(new URL(value).protocol)
  } catch {
    return false
  }
}
export const supabase =
  configured(url) && key
    ? createClient(url, key, {
        global: {
          fetch: (input, init) => {
            const deadline = AbortSignal.timeout(90_000)
            return fetch(input, {
              ...init,
              signal: init?.signal
                ? AbortSignal.any([init.signal, deadline])
                : deadline,
            })
          },
        },
      })
    : null
