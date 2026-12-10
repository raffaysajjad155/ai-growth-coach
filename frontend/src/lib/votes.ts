import { useSyncExternalStore } from 'react'
import { vote } from './api'
import type { Id, Vote } from './api'
type Votes = Record<string, Vote>
const views = new Map<string, Votes>()
const pending = new Map<string, Set<string>>()
const listeners = new Set<() => void>()
const storageKey = (member: string) => 'growth-coach:votes:' + member
const idKey = (id: Id) => typeof id + ':' + id
function read(member: string): Votes {
  let state = views.get(member)
  if (!state) {
    try {
      state = JSON.parse(
        sessionStorage.getItem(storageKey(member)) || '{}',
      ) as Votes
    } catch {
      state = {}
    }
    state ??= {}
    views.set(member, state)
  }
  return state
}
function notify() {
  listeners.forEach((f) => f())
}
function subscribe(f: () => void) {
  listeners.add(f)
  return () => {
    listeners.delete(f)
  }
}
export function useVote(member: string, id: Id) {
  return useSyncExternalStore(subscribe, () => read(member)[idKey(id)])
}
export async function castVote(member: string, id: Id, type: Vote) {
  const key = idKey(id)
  if (read(member)[key]) return
  const active = pending.get(member) ?? new Set<string>()
  pending.set(member, active)
  active.add(key)
  views.set(member, { ...read(member), [key]: type })
  notify()
  try {
    await vote(id, member, type)
    if (pending.get(member) !== active) return
    active.delete(key)
    const confirmed = Object.fromEntries(
      Object.entries(read(member)).filter(([k]) => !active.has(k)),
    )
    try {
      sessionStorage.setItem(storageKey(member), JSON.stringify(confirmed))
    } catch {
      /* Session memory remains available. */
    }
  } catch (error) {
    if (pending.get(member) === active) {
      active.delete(key)
      const next = { ...read(member) }
      delete next[key]
      views.set(member, next)
      notify()
    }
    throw error
  }
}
export function clearVotes(member: string) {
  views.delete(member)
  pending.delete(member)
  try {
    sessionStorage.removeItem(storageKey(member))
  } catch {
    /* Storage can be unavailable. */
  }
  notify()
}
