import { lazy, Suspense, useEffect, useRef, useState } from 'react'
import type { KeyboardEvent } from 'react'
import type { Session } from '@supabase/supabase-js'
import { AnimatePresence, MotionConfig, motion } from 'framer-motion'
import {
  Activity,
  ChartNoAxesCombined,
  CodeXml,
  LayoutDashboard,
  LogOut,
  MessagesSquare,
  Users,
} from 'lucide-react'
import Auth from './pages/Auth'
import Submit from './pages/Submit'
import { supabase } from './lib/supabaseClient'
import { errorMessage, tracked } from './lib/requests'
import { Brand, Prompt } from './components/Brand'
import { Failure, Loading, SlowBanner } from './components/States'
import { clearVotes } from './lib/votes'
const Dashboard = lazy(() => import('./pages/Dashboard'))
const Community = lazy(() => import('./pages/Community'))
const Report = lazy(() => import('./pages/Report'))
const Mentor = lazy(() => import('./pages/Mentor'))
const tabs = [
  ['Submit', CodeXml],
  ['Dashboard', LayoutDashboard],
  ['Community', MessagesSquare],
  ['Report', ChartNoAxesCombined],
  ['Mentor', Users],
] as const
type Tab = (typeof tabs)[number][0]
function Workspace({ email }: { email: string }) {
  const [tab, setTab] = useState<Tab>('Submit')
  const [logoutError, setLogoutError] = useState('')
  const [exiting, setExiting] = useState(false)
  const buttons = useRef<(HTMLButtonElement | null)[]>([])
  async function logout() {
    if (!supabase) return
    setExiting(true)
    setLogoutError('')
    try {
      const result = await tracked(supabase.auth.signOut())
      if (result.error) throw result.error
      clearVotes(email)
    } catch (e) {
      setLogoutError(errorMessage(e))
    } finally {
      setExiting(false)
    }
  }
  function navigate(event: KeyboardEvent, index: number) {
    const next = {
      ArrowLeft: (index + 4) % 5,
      ArrowRight: (index + 1) % 5,
      Home: 0,
      End: 4,
    }[event.key]
    if (next === undefined) return
    event.preventDefault()
    setTab(tabs[next][0])
    buttons.current[next]?.focus()
  }
  return (
    <div className="shell">
      <header className="mast">
        <Brand />
        <div className="account">
          <span className="avatar">{email[0].toUpperCase()}</span>
          <span className="email">{email}</span>
          <button
            aria-label="Log out"
            title="Log out"
            disabled={exiting}
            onClick={logout}
          >
            <LogOut size={17} />
          </button>
        </div>
      </header>
      {logoutError && <Failure message={logoutError} retry={logout} />}
      <main>
        <section className="hero">
          <div>
            <Prompt />
            <h1>
              AI Growth{' '}
              <em>
                Coach<span>.</span>
              </em>
            </h1>
            <p className="tagline">
              Paste code, get an instant structured review, and let the pattern
              engine catch the mistakes you keep repeating.
            </p>
          </div>
          <div className="hero-art" aria-hidden="true">
            <i />
            <i />
            <i />
            <Activity />
          </div>
        </section>
        <nav className="tabs" role="tablist" aria-label="Workspace">
          {tabs.map(([name, Icon], i) => (
            <button
              key={name}
              id={'tab-' + name}
              role="tab"
              aria-selected={tab === name}
              aria-controls={'panel-' + name}
              tabIndex={tab === name ? 0 : -1}
              ref={(el) => {
                buttons.current[i] = el
              }}
              onClick={() => setTab(name)}
              onKeyDown={(e) => navigate(e, i)}
            >
              <Icon size={17} />
              {name}
            </button>
          ))}
        </nav>
        <div
          id="panel-Submit"
          role="tabpanel"
          aria-labelledby="tab-Submit"
          hidden={tab !== 'Submit'}
        >
          <Submit member={email} />
        </div>
        <AnimatePresence mode="wait">
          {tab !== 'Submit' && (
            <motion.div
              key={tab}
              id={'panel-' + tab}
              role="tabpanel"
              aria-labelledby={'tab-' + tab}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.1 }}
            >
              <Suspense fallback={<Loading />}>
                {tab === 'Dashboard' && <Dashboard member={email} />}
                {tab === 'Community' && <Community member={email} />}
                {tab === 'Report' && <Report member={email} />}
                {tab === 'Mentor' && <Mentor />}
              </Suspense>
            </motion.div>
          )}
        </AnimatePresence>
      </main>
    </div>
  )
}
export default function App() {
  const [session, setSession] = useState<Session | null | undefined>(
    supabase ? undefined : null,
  )
  const [issue, setIssue] = useState('')
  useEffect(() => {
    if (!supabase) return
    let active = true
    let eventSeen = false
    tracked(supabase.auth.getSession())
      .then(({ data, error }) => {
        if (!active || eventSeen) return
        if (error) throw error
        setSession(data.session)
      })
      .catch((e: unknown) => {
        if (active && !eventSeen) setIssue(errorMessage(e))
      })
    const { data } = supabase.auth.onAuthStateChange((_event, next) => {
      if (active) {
        eventSeen = true
        setIssue('')
        setSession(next)
      }
    })
    return () => {
      active = false
      data.subscription.unsubscribe()
    }
  }, [])
  return (
    <MotionConfig reducedMotion="user">
      <SlowBanner />
      {issue ? (
        <Failure message={issue} retry={() => location.reload()} />
      ) : session === undefined ? (
        <Loading label="Opening workspace" />
      ) : session?.user.email ? (
        <Workspace key={session.user.email} email={session.user.email} />
      ) : (
        <Auth />
      )}
    </MotionConfig>
  )
}
