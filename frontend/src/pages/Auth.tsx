import { useState } from 'react'
import type { FormEvent } from 'react'
import {
  ArrowRight,
  Check,
  Code2,
  Eye,
  EyeOff,
  FileCode2,
  Fingerprint,
  GitBranch,
  KeyRound,
  Mail,
} from 'lucide-react'
import { supabase } from '../lib/supabaseClient'
import { tracked } from '../lib/requests'
import { Brand, Prompt } from '../components/Brand'

function friendly(message: string) {
  if (/invalid login|invalid credentials/i.test(message))
    return 'That email and password do not match. Try again.'
  if (/rate limit|too many/i.test(message))
    return 'Too many attempts. Wait a minute and try again.'
  if (/weak|password should|password.*at least/i.test(message))
    return 'Choose a stronger password with at least 6 characters.'
  if (/fetch|network/i.test(message))
    return 'Could not reach the sign-in service. Check your connection and retry.'
  return message
}
function ReviewExample() {
  return (
    <figure className="example">
      <figcaption>
        <span>
          <FileCode2 size={15} />
          review.py
        </span>
        <span className="micro">Example review</span>
      </figcaption>
      <pre>
        <span className="num">01</span> <b>def</b> <em>average</em>(values):
        {'\n'}
        <span className="num">02</span> <b>return</b> sum(values) / len(values)
      </pre>
      <div className="example-result">
        <span className="status-dot" />
        <div>
          <strong>Guard against an empty list</strong>
          <small>Return early before dividing by the item count.</small>
        </div>
        <Check size={16} />
      </div>
    </figure>
  )
}
export default function Auth() {
  const [signup, setSignup] = useState(false)
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [show, setShow] = useState(false)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')
  const toggle = (mode: boolean) => {
    setSignup(mode)
    setError('')
    setNotice('')
  }
  async function submit(event: FormEvent) {
    event.preventDefault()
    if (!supabase || busy) return
    setError('')
    setNotice('')
    const credentials = { email: email.trim(), password }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(credentials.email)) {
      setError('Enter a valid email address.')
      return
    }
    if (password.length < 6) {
      setError('Use a password with at least 6 characters.')
      return
    }
    setBusy(true)
    try {
      if (signup) {
        const created = await tracked(supabase.auth.signUp(credentials))
        if (created.error) throw created.error
      }
      const login = await tracked(supabase.auth.signInWithPassword(credentials))
      if (login.error) {
        if (signup) {
          toggle(false)
          setNotice(
            'Account created. Check your email to confirm, then log in.',
          )
        } else throw login.error
      }
    } catch (e) {
      setError(
        friendly(
          e instanceof Error ? e.message : 'Sign-in failed. Please retry.',
        ),
      )
    } finally {
      setBusy(false)
    }
  }
  return (
    <div className="shell auth-shell">
      <header className="mast">
        <Brand />
        <span className="mast-label">
          <GitBranch size={15} /> Developer workspace
        </span>
      </header>
      <main className="auth-main">
        <section className="intro">
          <Prompt />
          <h1>
            AI Growth
            <br />
            <em>
              Coach<span>.</span>
            </em>
          </h1>
          <p className="tagline">
            Paste code, get an instant structured review, and let the pattern
            engine catch the mistakes you keep repeating.
          </p>
          <ReviewExample />
        </section>
        <section className="auth-card panel">
          <div className="auth-icon">
            <Fingerprint size={29} />
          </div>
          <h2>{signup ? 'Create your account' : 'Welcome back'}</h2>
          <p>
            {signup
              ? 'Build your personal code review history.'
              : 'Sign in to your review workspace.'}
          </p>
          <div className="segmented">
            <button
              disabled={busy}
              aria-pressed={!signup}
              onClick={() => toggle(false)}
            >
              Log in
            </button>
            <button
              disabled={busy}
              aria-pressed={signup}
              onClick={() => toggle(true)}
            >
              Sign up
            </button>
          </div>
          <form onSubmit={submit} noValidate>
            <label htmlFor="email">Email address</label>
            <div className="input-icon">
              <Mail />
              <input
                id="email"
                type="email"
                autoComplete="email"
                value={email}
                placeholder="you@example.com"
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>
            <label htmlFor="password">Password</label>
            <div className="input-icon">
              <KeyRound />
              <input
                id="password"
                type={show ? 'text' : 'password'}
                autoComplete={signup ? 'new-password' : 'current-password'}
                value={password}
                placeholder={
                  signup ? 'At least 6 characters' : 'Enter your password'
                }
                onChange={(e) => setPassword(e.target.value)}
                required
              />
              <button
                type="button"
                aria-label={show ? 'Hide password' : 'Show password'}
                onClick={() => setShow(!show)}
              >
                {show ? <EyeOff /> : <Eye />}
              </button>
            </div>
            {error && (
              <p className="inline-error" role="alert">
                {error}
              </p>
            )}
            {notice && (
              <p className="notice" role="status">
                {notice}
              </p>
            )}
            {!supabase && (
              <p className="inline-error" role="alert">
                Sign-in needs VITE_SUPABASE_URL and VITE_SUPABASE_KEY in the
                frontend environment.
              </p>
            )}
            <button className="primary" disabled={busy || !supabase}>
              {busy ? 'Please wait…' : signup ? 'Create account' : 'Log in'}
              <ArrowRight size={17} />
            </button>
          </form>
        </section>
      </main>
      <footer>
        <Code2 size={15} /> AI Growth Coach
      </footer>
    </div>
  )
}
