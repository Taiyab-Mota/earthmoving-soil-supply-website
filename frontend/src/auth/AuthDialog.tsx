import { type FormEvent, useEffect, useRef, useState } from 'react'
import { supabaseClient, supabaseSetupStatus } from '../lib/supabase'
import { useAuth } from './authContext'

type AuthMode = 'login' | 'signup'

function validateCredentials(email: string, password: string) {
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return 'Enter a valid email address.'
  if (password.length < 8) return 'Password must be at least 8 characters.'
  if (password.length > 72) return 'Password must be 72 characters or fewer.'
  return ''
}

export default function AuthDialog({
  mode,
  onClose,
  onChangeMode,
}: {
  mode: AuthMode | null
  onClose: () => void
  onChangeMode: (mode: AuthMode) => void
}) {
  const { isLoading: sessionLoading } = useAuth()
  const dialogRef = useRef<HTMLDialogElement>(null)
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [message, setMessage] = useState('')
  const [messageType, setMessageType] = useState<'error' | 'success'>('error')

  useEffect(() => {
    const dialog = dialogRef.current
    if (!dialog) return

    if (mode && !dialog.open) dialog.showModal()
    if (!mode && dialog.open) dialog.close()

    return () => {
      if (dialog.open) dialog.close()
    }
  }, [mode])

  if (!mode) return null

  const configured = supabaseSetupStatus === 'configured' && supabaseClient !== null
  const setupMessage = supabaseSetupStatus === 'invalid'
    ? 'Supabase configuration is invalid. Check the project URL and key in frontend/.env.'
    : 'Supabase is not configured. Add the project URL and publishable key to frontend/.env.'
  const title = mode === 'signup' ? 'Create your customer account' : 'Customer login'

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setMessage('')

    if (!configured || !supabaseClient) {
      setMessage(setupMessage)
      setMessageType('error')
      return
    }

    const normalizedEmail = email.trim().toLowerCase()
    const validationError = validateCredentials(normalizedEmail, password)
    if (validationError) {
      setMessage(validationError)
      setMessageType('error')
      return
    }

    setIsSubmitting(true)
    try {
      if (mode === 'signup') {
        const { data, error } = await supabaseClient.auth.signUp({
          email: normalizedEmail,
          password,
        })
        if (error) throw error

        setMessageType('success')
        setMessage(data.session
          ? 'Your account has been created and you are signed in.'
          : 'Registration was accepted. Check your email for a confirmation link if email confirmation is enabled for this project.')
        setPassword('')
      } else {
        const { error } = await supabaseClient.auth.signInWithPassword({
          email: normalizedEmail,
          password,
        })
        if (error) throw error

        setMessageType('success')
        setMessage('You are now signed in.')
        setPassword('')
      }
    } catch (error: unknown) {
      setMessageType('error')
      setMessage(error instanceof Error ? error.message : 'Authentication could not be completed. Please try again.')
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <dialog
      ref={dialogRef}
      className="auth-dialog"
      aria-labelledby="auth-dialog-title"
      onCancel={(event) => {
        event.preventDefault()
        onClose()
      }}
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose()
      }}
    >
      <section className="auth-dialog-content">
        <button className="auth-dialog-close" type="button" onClick={onClose} aria-label="Close authentication dialog">×</button>
        <span className="eyebrow"><span className="eyebrow-line" /> Earthmoving &amp; Soil Supply Services account</span>
        <h2 id="auth-dialog-title">{title}</h2>
        <p className="auth-dialog-description">
          {mode === 'signup' ? 'Register to access customer account features.' : 'Sign in to your customer account.'}
        </p>
        {!configured && (
          <p className="auth-message is-error" role="alert">
            {setupMessage}
          </p>
        )}
        {sessionLoading && <p className="auth-message" role="status">Checking your saved session…</p>}
        <form className="auth-form" onSubmit={handleSubmit} noValidate>
          <label>
            Email address
            <input
              type="email"
              name="email"
              autoComplete="email"
              autoFocus
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              required
              disabled={!configured || isSubmitting}
            />
          </label>
          <label>
            Password
            <input
              type="password"
              name="password"
              autoComplete={mode === 'signup' ? 'new-password' : 'current-password'}
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              minLength={8}
              maxLength={72}
              required
              disabled={!configured || isSubmitting}
            />
          </label>
          {message && (
            <p className={`auth-message${messageType === 'error' ? ' is-error' : ' is-success'}`} role={messageType === 'error' ? 'alert' : 'status'}>
              {message}
            </p>
          )}
          <button className="button button-orange auth-submit" type="submit" disabled={!configured || isSubmitting}>
            {isSubmitting ? 'Please wait…' : mode === 'signup' ? 'Create account' : 'Sign in'}
          </button>
        </form>
        <p className="auth-mode-switch">
          {mode === 'signup' ? 'Already have an account?' : 'New to Earthmoving & Soil Supply Services?'}{' '}
          <button type="button" onClick={() => {
            setMessage('')
            setPassword('')
            onChangeMode(mode === 'signup' ? 'login' : 'signup')
          }}>
            {mode === 'signup' ? 'Sign in' : 'Create an account'}
          </button>
        </p>
      </section>
    </dialog>
  )
}
