import { useEffect, useRef, useState } from 'react'
import type { Database } from '../lib/supabase'
import { supabaseClient } from '../lib/supabase'
import { useAuth } from './authContext'

type Enquiry = Database['public']['Tables']['enquiries']['Row']

function formatDate(value: string) {
  return new Intl.DateTimeFormat(undefined, {
    dateStyle: 'medium',
    timeStyle: 'short',
  }).format(new Date(value))
}

function formatStatus(status: Enquiry['status']) {
  return status.replace('_', ' ')
}

export default function AccountDialog({
  onClose,
}: {
  onClose: () => void
}) {
  const { session } = useAuth()
  const dialogRef = useRef<HTMLDialogElement>(null)
  const [enquiries, setEnquiries] = useState<Enquiry[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    const dialog = dialogRef.current
    if (!dialog) return
    dialog.showModal()
    return () => {
      if (dialog.open) dialog.close()
    }
  }, [])

  useEffect(() => {
    if (!session || !supabaseClient) return

    let isCurrentRequest = true
    void (async () => {
      try {
        const { data, error: queryError } = await supabaseClient
          .from('enquiries')
          .select('id, user_id, customer_name, phone, email, service, delivery_location, quantity, message, status, created_at')
          .eq('user_id', session.user.id)
          .order('created_at', { ascending: false })

        if (!isCurrentRequest) return
        if (queryError) {
          setError(`Your enquiries could not be loaded: ${queryError.message}`)
        } else {
          setEnquiries(data ?? [])
        }
      } catch (queryError: unknown) {
        if (isCurrentRequest) {
          setError(queryError instanceof Error ? queryError.message : 'Your enquiries could not be loaded.')
        }
      } finally {
        if (isCurrentRequest) setIsLoading(false)
      }
    })()

    return () => {
      isCurrentRequest = false
    }
  }, [session])

  const sessionError = session ? '' : 'Your account session is unavailable. Sign in again to view your enquiries.'

  return (
    <dialog
      ref={dialogRef}
      className="account-dialog"
      aria-labelledby="account-dialog-title"
      onCancel={(event) => {
        event.preventDefault()
        onClose()
      }}
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose()
      }}
    >
      <section className="account-dialog-content">
        <button className="auth-dialog-close" type="button" onClick={onClose} aria-label="Close account dialog">×</button>
        <span className="eyebrow"><span className="eyebrow-line" /> Customer account</span>
        <h2 id="account-dialog-title">My Account</h2>
        <div className="account-details">
          <span>Signed-in email</span>
          <strong>{session?.user.email ?? 'Unavailable'}</strong>
          <span>Account created</span>
          <strong>{session?.user.created_at ? formatDate(session.user.created_at) : 'Unavailable'}</strong>
        </div>
        <div className="account-enquiries-heading">
          <h3>My enquiries</h3>
          <span>{isLoading ? 'Loading…' : `${enquiries.length} ${enquiries.length === 1 ? 'enquiry' : 'enquiries'}`}</span>
        </div>
        {isLoading && <p className="account-state" role="status">Loading your enquiries…</p>}
        {(error || sessionError || (!supabaseClient && 'Supabase is not configured.')) && (
          <p className="account-state is-error" role="alert">{error || sessionError || 'Supabase is not configured.'}</p>
        )}
        {!isLoading && !error && !sessionError && supabaseClient && enquiries.length === 0 && (
          <p className="account-state">You have not submitted any enquiries yet.</p>
        )}
        {!isLoading && !error && !sessionError && supabaseClient && enquiries.length > 0 && (
          <ul className="account-enquiries">
            {enquiries.map((enquiry) => (
              <li key={enquiry.id}>
                <div className="account-enquiry-title">
                  <strong>{enquiry.service}</strong>
                  <span className={`account-enquiry-status status-${enquiry.status}`}>{formatStatus(enquiry.status)}</span>
                </div>
                <span className="account-enquiry-date">{formatDate(enquiry.created_at)}</span>
                <span className="account-enquiry-location">{enquiry.delivery_location}</span>
                {enquiry.quantity && <span className="account-enquiry-quantity">Quantity: {enquiry.quantity}</span>}
                {enquiry.message && <p>{enquiry.message}</p>}
              </li>
            ))}
          </ul>
        )}
      </section>
    </dialog>
  )
}
