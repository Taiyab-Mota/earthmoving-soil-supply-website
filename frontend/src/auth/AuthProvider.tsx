import { useEffect, useMemo, useState, type ReactNode } from 'react'
import type { Session } from '@supabase/supabase-js'
import { supabaseClient, supabaseSetupStatus } from '../lib/supabase'
import { AuthContext } from './authContext'

function getErrorMessage(error: unknown) {
  return error instanceof Error ? error.message : 'An unexpected authentication error occurred.'
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<Session | null>(null)
  const [isLoading, setIsLoading] = useState(supabaseClient !== null)
  const [error, setError] = useState('')

  useEffect(() => {
    if (!supabaseClient) return

    let isMounted = true
    const { data: { subscription } } = supabaseClient.auth.onAuthStateChange((_event, nextSession) => {
      if (!isMounted) return
      setSession(nextSession)
      setIsLoading(false)
      setError('')
    })

    void supabaseClient.auth.getSession()
      .then(({ data, error: sessionError }) => {
        if (!isMounted) return
        if (sessionError) {
          setError(sessionError.message)
          setSession(null)
        } else {
          setSession(data.session)
        }
      })
      .catch((sessionError: unknown) => {
        if (isMounted) {
          setError(getErrorMessage(sessionError))
          setSession(null)
        }
      })
      .finally(() => {
        if (isMounted) setIsLoading(false)
      })

    return () => {
      isMounted = false
      subscription.unsubscribe()
    }
  }, [])

  async function signOut() {
    if (!supabaseClient) {
      setError('Supabase is not configured. Add the project URL and publishable key to frontend/.env.')
      return false
    }

    setError('')
    try {
      const { error: signOutError } = await supabaseClient.auth.signOut()
      if (signOutError) {
        setError(signOutError.message)
        return false
      }
    } catch (signOutError: unknown) {
      setError(getErrorMessage(signOutError))
      return false
    }

    setSession(null)
    return true
  }

  const value = useMemo(() => ({ session, isLoading, error, signOut }), [session, isLoading, error])
  const setupError = supabaseSetupStatus === 'missing'
    ? 'Supabase is not configured. Add the project URL and publishable key to frontend/.env.'
    : supabaseSetupStatus === 'invalid'
      ? 'Supabase configuration is invalid. Check the project URL and key in frontend/.env.'
      : ''

  return (
    <AuthContext.Provider value={{ ...value, error: error || setupError }}>
      {children}
    </AuthContext.Provider>
  )
}
