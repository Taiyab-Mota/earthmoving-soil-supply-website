import { type Dispatch, type FormEvent, type ReactNode, type SetStateAction, useEffect, useState } from 'react'
import { Link, Navigate, NavLink, useLocation, useNavigate } from 'react-router-dom'
import { useAuth } from '../auth/authContext'
import { services } from '../data/services'
import { supabaseClient, type Database, type EnquiryStatus } from '../lib/supabase'
import './Admin.css'

type Enquiry = Database['public']['Tables']['enquiries']['Row']
type CustomerProfile = Pick<Database['public']['Tables']['profiles']['Row'], 'id' | 'full_name' | 'created_at'>
type StatusFilter = 'all' | EnquiryStatus
const enquiriesPageSize = 25

function displayDate(value: string) {
  return new Intl.DateTimeFormat(undefined, { dateStyle: 'medium', timeStyle: 'short' }).format(new Date(value))
}

function statusLabel(status: EnquiryStatus) {
  return status.replace('_', ' ')
}

function errorText(error: unknown) {
  return error instanceof Error ? error.message : 'An unexpected error occurred.'
}

function escapePostgrestSearchTerm(value: string) {
  return value.replace(/[\\%_(),.*]/g, '\\$&')
}

function isAdmin(session: ReturnType<typeof useAuth>['session']) {
  return session?.user.app_metadata.role === 'admin'
}

function AdminLoginPage() {
  const { session } = useAuth()
  const navigate = useNavigate()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [message, setMessage] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [isSuccess, setIsSuccess] = useState(false)

  if (isAdmin(session)) return <Navigate to="/admin" replace />

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setMessage('')
    setIsSuccess(false)
    const cleanEmail = email.trim()
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      setMessage('Enter a valid email address.')
      return
    }
    if (password.length < 8) {
      setMessage('Enter your password (at least 8 characters).')
      return
    }
    if (!supabaseClient) {
      setMessage('Supabase is not configured. Check the frontend environment setup.')
      return
    }

    setIsSubmitting(true)
    try {
      const { data, error } = await supabaseClient.auth.signInWithPassword({ email: cleanEmail, password })
      if (error) throw error
      if (data.user.app_metadata.role !== 'admin') {
        setMessage('This account is not authorized for administrator access.')
        return
      }

      const { data: authorized, error: authorizationError } = await supabaseClient.rpc('is_admin')
      if (authorizationError) {
        setMessage(`Sign-in succeeded, but administrator authorization could not be verified: ${authorizationError.message}. Confirm the admin migration is applied, then sign in again.`)
        return
      }
      if (!authorized) {
        setMessage('This account is signed in but is not authorized for administrator access.')
        return
      }

      setIsSuccess(true)
      setMessage('Administrator sign-in successful.')
      navigate('/admin', { replace: true })
    } catch (error: unknown) {
      setMessage(`Sign-in failed: ${errorText(error)}`)
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <main className="admin-login-page">
      <section className="admin-login-card" aria-labelledby="admin-login-title">
        <Link className="admin-wordmark" to="/" aria-label="Earthmoving & Soil Supply Services home">EARTHMOVING &amp; SOIL SUPPLY SERVICES</Link>
        <span className="admin-eyebrow">SECURE ADMINISTRATION</span>
        <h1 id="admin-login-title">Administrator sign in</h1>
        <p>Use your authorized Earthmoving &amp; Soil Supply Services administrator account to continue.</p>
        <form className="admin-login-form" onSubmit={(event) => void handleSubmit(event)}>
          <label htmlFor="admin-email">Email</label>
          <input id="admin-email" type="email" autoComplete="username" required value={email} onChange={(event) => setEmail(event.target.value)} disabled={isSubmitting} />
          <label htmlFor="admin-password">Password</label>
          <input id="admin-password" type="password" autoComplete="current-password" minLength={8} required value={password} onChange={(event) => setPassword(event.target.value)} disabled={isSubmitting} />
          <button className="admin-primary-button" type="submit" disabled={isSubmitting}>{isSubmitting ? 'Signing in…' : 'Sign in securely'}</button>
        </form>
        {message && <p className={`admin-feedback${isSuccess ? ' is-success' : ' is-error'}`} role={isSuccess ? 'status' : 'alert'}>{message}</p>}
        <Link className="admin-back-link" to="/">← Return to Earthmoving &amp; Soil Supply Services</Link>
      </section>
    </main>
  )
}

function AdminAccessGate({ children }: { children: ReactNode }) {
  const { session, isLoading } = useAuth()
  const [serverCheck, setServerCheck] = useState<{ key: string; result: 'allowed' | 'denied' | 'error' } | null>(null)
  const authorizationKey = session
    ? `${session.user.id}:${session.user.app_metadata.role ?? ''}:${session.access_token}`
    : ''

  useEffect(() => {
    if (isLoading || !session || !isAdmin(session) || !supabaseClient) return

    let active = true
    void (async () => {
      try {
        const { data, error } = await supabaseClient.rpc('is_admin')
        if (!active) return
        setServerCheck({ key: authorizationKey, result: error ? 'error' : data ? 'allowed' : 'denied' })
      } catch {
        if (active) setServerCheck({ key: authorizationKey, result: 'error' })
      }
    })()
    return () => { active = false }
  }, [authorizationKey, isLoading, session])

  if (isLoading) return <main className="admin-login-page"><p className="admin-loading">Checking administrator authorization…</p></main>
  if (!session) return <Navigate to="/admin/login" replace />
  if (!isAdmin(session)) return <AdminDenied />
  if (!supabaseClient) return <main className="admin-login-page"><p className="admin-feedback is-error" role="alert">Supabase is not configured. Admin data access is disabled.</p></main>
  const access = serverCheck?.key === authorizationKey ? serverCheck.result : 'checking'
  if (access === 'checking') return <main className="admin-login-page"><p className="admin-loading">Checking administrator authorization…</p></main>
  if (access === 'denied') return <AdminDenied />
  if (access === 'error') return <main className="admin-login-page"><p className="admin-feedback is-error" role="alert">Administrator data access could not be verified. Confirm the admin authorization migration is applied, then sign in again.</p></main>
  return children
}

function AdminDenied() {
  const { signOut } = useAuth()
  const navigate = useNavigate()
  const [isSigningOut, setIsSigningOut] = useState(false)

  async function handleSignOut() {
    setIsSigningOut(true)
    if (await signOut()) navigate('/admin/login', { replace: true })
    setIsSigningOut(false)
  }

  return (
    <main className="admin-login-page">
      <section className="admin-login-card">
        <span className="admin-eyebrow">ACCESS RESTRICTED</span>
        <h1>Administrator access required</h1>
        <p>This signed-in account does not have the trusted administrator authorization claim.</p>
        <button className="admin-primary-button" type="button" onClick={() => void handleSignOut()} disabled={isSigningOut}>{isSigningOut ? 'Signing out…' : 'Sign out'}</button>
        <Link className="admin-back-link" to="/">Return to Earthmoving &amp; Soil Supply Services</Link>
      </section>
    </main>
  )
}

function AdminLayout({ children }: { children: ReactNode }) {
  const { session, signOut } = useAuth()
  const navigate = useNavigate()
  const [menuOpen, setMenuOpen] = useState(false)
  const [isSigningOut, setIsSigningOut] = useState(false)

  async function handleSignOut() {
    setIsSigningOut(true)
    if (await signOut()) navigate('/admin/login', { replace: true })
    setIsSigningOut(false)
  }

  const navigation = [
    { to: '/admin', label: 'Overview', end: true },
    { to: '/admin/enquiries', label: 'Enquiries', end: false },
    { to: '/admin/customers', label: 'Customers', end: false },
  ]

  return (
    <div className="admin-shell">
      <aside className={`admin-sidebar${menuOpen ? ' is-open' : ''}`}>
        <Link className="admin-wordmark" to="/admin" onClick={() => setMenuOpen(false)}>EARTHMOVING &amp; SOIL SUPPLY</Link>
        <span className="admin-sidebar-caption">BUSINESS MANAGEMENT</span>
        <nav aria-label="Admin navigation">
          {navigation.map((item) => (
            <NavLink key={item.to} to={item.to} end={item.end} onClick={() => setMenuOpen(false)} className={({ isActive }) => `admin-nav-link${isActive ? ' is-active' : ''}`}>
              <span className="admin-nav-indicator" aria-hidden="true" />{item.label}
            </NavLink>
          ))}
        </nav>
        <div className="admin-sidebar-bottom">
          <span>{session?.user.email ?? 'Administrator'}</span>
          <button type="button" onClick={() => void handleSignOut()} disabled={isSigningOut}>{isSigningOut ? 'Signing out…' : 'Log out'}</button>
          <Link to="/">← View public website</Link>
        </div>
      </aside>
      {menuOpen && <button className="admin-mobile-scrim" type="button" aria-label="Close navigation menu" onClick={() => setMenuOpen(false)} />}
      <div className="admin-main-column">
        <header className="admin-topbar">
          <button className="admin-menu-toggle" type="button" aria-expanded={menuOpen} aria-label={menuOpen ? 'Close menu' : 'Open menu'} onClick={() => setMenuOpen((open) => !open)}>{menuOpen ? '×' : '☰'}</button>
          <span>EARTHMOVING &amp; SOIL SUPPLY <i /> ADMIN</span>
          <span className="admin-topbar-user">{session?.user.email}</span>
        </header>
        <main className="admin-content">{children}</main>
      </div>
    </div>
  )
}

function OverviewPage() {
  const [stats, setStats] = useState({ total: 0, new: 0, inProgress: 0, completed: 0 })
  const [recent, setRecent] = useState<Enquiry[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    let active = true
    void (async () => {
      try {
        if (!supabaseClient) throw new Error('Supabase is not configured.')
        const [total, newCount, progressCount, completedCount, recentRows] = await Promise.all([
          supabaseClient.from('enquiries').select('id', { count: 'exact', head: true }),
          supabaseClient.from('enquiries').select('id', { count: 'exact', head: true }).eq('status', 'new'),
          supabaseClient.from('enquiries').select('id', { count: 'exact', head: true }).eq('status', 'in_progress'),
          supabaseClient.from('enquiries').select('id', { count: 'exact', head: true }).eq('status', 'completed'),
          supabaseClient.from('enquiries').select('*').order('created_at', { ascending: false }).limit(6),
        ])
        const errorResult = [total, newCount, progressCount, completedCount, recentRows].find((result) => result.error)
        if (errorResult?.error) throw errorResult.error
        if (active) {
          setStats({ total: total.count ?? 0, new: newCount.count ?? 0, inProgress: progressCount.count ?? 0, completed: completedCount.count ?? 0 })
          setRecent(recentRows.data ?? [])
        }
      } catch (loadError: unknown) {
        if (active) setError(`Dashboard data could not be loaded: ${errorText(loadError)}. Confirm the admin migration is applied and your administrator claim is current.`)
      } finally {
        if (active) setIsLoading(false)
      }
    })()
    return () => { active = false }
  }, [])

  return (
    <>
      <PageHeading eyebrow="BUSINESS AT A GLANCE" title="Dashboard" description="A live view of customer enquiries and their current status." />
      {error && <StateMessage kind="error">{error}</StateMessage>}
      {isLoading ? <StateMessage>Loading dashboard statistics…</StateMessage> : !error && (
        <>
          <section className="admin-stat-grid" aria-label="Enquiry statistics">
            {[
              { label: 'Total enquiries', value: stats.total, accent: 'navy' },
              { label: 'New', value: stats.new, accent: 'orange' },
              { label: 'In progress', value: stats.inProgress, accent: 'blue' },
              { label: 'Completed', value: stats.completed, accent: 'green' },
            ].map((stat) => <article className={`admin-stat-card accent-${stat.accent}`} key={stat.label}><span>{stat.label}</span><strong>{stat.value.toLocaleString()}</strong><i /></article>)}
          </section>
          <section className="admin-panel">
            <div className="admin-panel-heading"><div><span className="admin-eyebrow">LATEST ACTIVITY</span><h2>Recent enquiries</h2></div><Link to="/admin/enquiries">View all enquiries →</Link></div>
            {recent.length === 0 ? <StateMessage>No enquiries have been submitted yet.</StateMessage> : (
              <div className="admin-table-wrap"><table className="admin-table"><thead><tr><th>Customer</th><th>Service</th><th>Received</th><th>Status</th></tr></thead><tbody>
                {recent.map((item) => <tr key={item.id}><td><strong>{item.customer_name}</strong><span>{item.phone}</span></td><td>{item.service}</td><td>{displayDate(item.created_at)}</td><td><StatusPill status={item.status} /></td></tr>)}
              </tbody></table></div>
            )}
          </section>
        </>
      )}
    </>
  )
}

function EnquiriesPage() {
  const [enquiries, setEnquiries] = useState<Enquiry[]>([])
  const [search, setSearch] = useState('')
  const [status, setStatus] = useState<StatusFilter>('all')
  const [service, setService] = useState('all')
  const [page, setPage] = useState(0)
  const [total, setTotal] = useState(0)
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')
  const [updatingId, setUpdatingId] = useState('')
  useEffect(() => {
    let active = true
    const timeout = window.setTimeout(() => {
      setIsLoading(true)
      setError('')
      void (async () => {
        try {
          if (!supabaseClient) throw new Error('Supabase is not configured.')
          let query = supabaseClient.from('enquiries')
            .select('*', { count: 'exact' })
            .order('created_at', { ascending: false })
            .range(page * enquiriesPageSize, (page + 1) * enquiriesPageSize - 1)
          if (status !== 'all') query = query.eq('status', status)
          if (service !== 'all') query = query.eq('service', service)
          const term = search.trim().replace(/[\\%_(),.*]/g, '\\$&')
          if (term) query = query.or(`customer_name.ilike.%${term}%,phone.ilike.%${term}%`)
          const { data, count, error: queryError } = await query
          if (queryError) throw queryError
          if (active) {
            setEnquiries(data ?? [])
            setTotal(count ?? 0)
          }
        } catch (loadError: unknown) {
          if (active) setError(`Enquiries could not be loaded: ${errorText(loadError)}. Confirm the admin migration is applied and your administrator claim is current.`)
        } finally {
          if (active) setIsLoading(false)
        }
      })()
    }, 200)
    return () => {
      active = false
      window.clearTimeout(timeout)
    }
  }, [page, search, service, status])

  function updateFilters<T>(setter: Dispatch<SetStateAction<T>>, value: T) {
    setPage(0)
    setter(value)
  }

  async function updateStatus(enquiryId: string, nextStatus: EnquiryStatus) {
    if (!supabaseClient) return
    setUpdatingId(enquiryId)
    setError('')
    setNotice('')
    try {
      const { data, error: updateError } = await supabaseClient
        .from('enquiries')
        .update({ status: nextStatus })
        .eq('id', enquiryId)
        .select('id, status')
        .single()
      if (updateError) throw updateError
      if (!data) throw new Error('The database did not confirm the status update.')
      setEnquiries((current) => current.map((item) => item.id === enquiryId ? { ...item, status: data.status } : item))
      setNotice('Enquiry status updated.')
    } catch (updateError: unknown) {
      setError(`Status was not updated: ${errorText(updateError)}`)
    } finally {
      setUpdatingId('')
    }
  }

  const pageCount = Math.max(1, Math.ceil(total / enquiriesPageSize))
  return (
    <>
      <PageHeading eyebrow="CUSTOMER REQUESTS" title="Enquiries" description="Review each request, contact the customer, and keep its status up to date." />
      <section className="admin-panel">
        <div className="admin-filter-row">
          <label className="admin-search-field"><span>Search name or phone</span><input type="search" value={search} placeholder="Type a customer name or number" onChange={(event) => updateFilters(setSearch, event.target.value)} /></label>
          <label><span>Status</span><select value={status} onChange={(event) => updateFilters(setStatus, event.target.value as StatusFilter)}><option value="all">All statuses</option><option value="new">New</option><option value="in_progress">In progress</option><option value="completed">Completed</option></select></label>
          <label><span>Service</span><select value={service} onChange={(event) => updateFilters(setService, event.target.value)}><option value="all">All services</option>{services.map((item) => <option key={item.id} value={item.title}>{item.title}</option>)}</select></label>
        </div>
        {error && <StateMessage kind="error">{error}</StateMessage>}
        {notice && <StateMessage kind="success">{notice}</StateMessage>}
        {isLoading ? <StateMessage>Loading enquiries…</StateMessage> : !error && enquiries.length === 0 ? <StateMessage>No enquiries match these filters.</StateMessage> : !error && (
          <>
            <div className="admin-result-count">{total.toLocaleString()} {total === 1 ? 'enquiry' : 'enquiries'} · newest first</div>
            <div className="admin-enquiry-list">
              {enquiries.map((item) => <EnquiryCard key={item.id} enquiry={item} isUpdating={updatingId === item.id} onStatusChange={(nextStatus) => void updateStatus(item.id, nextStatus)} />)}
            </div>
            <div className="admin-pagination">
              <span>Page {page + 1} of {pageCount}</span>
              <div><button type="button" disabled={page === 0} onClick={() => setPage((current) => current - 1)}>Previous</button><button type="button" disabled={page + 1 >= pageCount} onClick={() => setPage((current) => current + 1)}>Next</button></div>
            </div>
          </>
        )}
      </section>
    </>
  )
}

function EnquiryCard({ enquiry, isUpdating, onStatusChange }: { enquiry: Enquiry; isUpdating: boolean; onStatusChange: (status: EnquiryStatus) => void }) {
  const phoneDigits = enquiry.phone.replace(/\D/g, '')
  const validPhone = phoneDigits.length >= 7 && phoneDigits.length <= 15
  const whatsappNumber = phoneDigits.length === 10
    ? `91${phoneDigits}`
    : phoneDigits.length === 11 && phoneDigits.startsWith('0')
      ? `91${phoneDigits.slice(1)}`
      : phoneDigits.length >= 11
        ? phoneDigits
        : ''
  const telNumber = enquiry.phone.replace(/[^+0-9]/g, '')
  return (
    <article className="admin-enquiry-card">
      <div className="admin-enquiry-top">
        <div><span className="admin-eyebrow">RECEIVED {displayDate(enquiry.created_at)}</span><h2>{enquiry.customer_name}</h2></div>
        <StatusPill status={enquiry.status} />
      </div>
      <div className="admin-enquiry-fields">
        <div><span>Phone</span><a href={`tel:${telNumber}`}>{enquiry.phone}</a></div>
        <div><span>Email</span><strong>{enquiry.email || 'Not provided'}</strong></div>
        <div><span>Service</span><strong>{enquiry.service}</strong></div>
        <div><span>Delivery location</span><strong>{enquiry.delivery_location}</strong></div>
        <div><span>Quantity</span><strong>{enquiry.quantity || 'Not specified'}</strong></div>
      </div>
      <details className="admin-enquiry-details"><summary>View full enquiry details</summary><p>{enquiry.message || 'No additional message was provided.'}</p></details>
      <div className="admin-enquiry-actions">
        <label><span>Update status</span><select value={enquiry.status} disabled={isUpdating} onChange={(event) => onStatusChange(event.target.value as EnquiryStatus)}><option value="new">New</option><option value="in_progress">In progress</option><option value="completed">Completed</option></select></label>
        {validPhone && <div className="admin-contact-actions"><a href={`tel:${telNumber}`}>Call customer</a>{whatsappNumber && <a href={`https://wa.me/${whatsappNumber}`} target="_blank" rel="noopener noreferrer">WhatsApp</a>}</div>}
      </div>
    </article>
  )
}

function CustomersPage() {
  const [customers, setCustomers] = useState<CustomerProfile[]>([])
  const [enquiryCounts, setEnquiryCounts] = useState<Record<string, number>>({})
  const [enquiryNames, setEnquiryNames] = useState<Record<string, string>>({})
  const [search, setSearch] = useState('')
  const [page, setPage] = useState(0)
  const [total, setTotal] = useState(0)
  const [orphanEnquiryMatches, setOrphanEnquiryMatches] = useState(0)
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState('')
  const pageSize = 30

  useEffect(() => {
    let active = true
    void (async () => {
      try {
        if (!supabaseClient) throw new Error('Supabase is not configured.')
        const term = search.trim()
        let matchingProfiles: CustomerProfile[] = []
        let nextOrphanEnquiryMatches = 0

        if (term) {
          const escapedTerm = escapePostgrestSearchTerm(term)
          let profileOffset = 0
          while (true) {
            const { data, error: profileError } = await supabaseClient
              .from('profiles')
              .select('id, full_name, created_at')
              .ilike('full_name', `%${escapedTerm}%`)
              .order('created_at', { ascending: false })
              .range(profileOffset, profileOffset + 499)
            if (profileError) throw profileError
            matchingProfiles.push(...(data ?? []))
            if (!data || data.length < 500) break
            profileOffset += 500
          }

          const matchedEnquiryUserIds = new Set<string>()
          let enquiryOffset = 0
          while (true) {
            const { data, error: enquiryError } = await supabaseClient
              .from('enquiries')
              .select('user_id')
              .or(`customer_name.ilike.%${escapedTerm}%,phone.ilike.%${escapedTerm}%`)
              .range(enquiryOffset, enquiryOffset + 499)
            if (enquiryError) throw enquiryError
            for (const enquiry of data ?? []) matchedEnquiryUserIds.add(enquiry.user_id)
            if (!data || data.length < 500) break
            enquiryOffset += 500
          }

          const alreadyMatched = new Set(matchingProfiles.map((profile) => profile.id))
          const enquiryUserIds = [...matchedEnquiryUserIds]
          for (let offset = 0; offset < enquiryUserIds.length; offset += 200) {
            const userIdBatch = enquiryUserIds.slice(offset, offset + 200)
            const { data, error: linkedProfileError } = await supabaseClient
              .from('profiles')
              .select('id, full_name, created_at')
              .in('id', userIdBatch)
            if (linkedProfileError) throw linkedProfileError
            for (const profile of data ?? []) {
              if (!alreadyMatched.has(profile.id)) {
                matchingProfiles.push(profile)
                alreadyMatched.add(profile.id)
              }
            }
          }
          nextOrphanEnquiryMatches = [...matchedEnquiryUserIds].filter((id) => !alreadyMatched.has(id)).length
          matchingProfiles.sort((left, right) => right.created_at.localeCompare(left.created_at))
        } else {
          const { data, count, error: queryError } = await supabaseClient
            .from('profiles')
            .select('id, full_name, created_at', { count: 'exact' })
            .order('created_at', { ascending: false })
            .range(page * pageSize, (page + 1) * pageSize - 1)
          if (queryError) throw queryError
          matchingProfiles = data ?? []
          if (active) setTotal(count ?? 0)
        }

        const data = term
          ? matchingProfiles.slice(page * pageSize, (page + 1) * pageSize)
          : matchingProfiles
        const userIds = data.map((profile) => profile.id)
        let nextCounts: Record<string, number> = {}
        let nextEnquiryNames: Record<string, string> = {}
        if (userIds.length) {
          const { data: enquiryRows, error: countError } = await supabaseClient
            .from('enquiries')
            .select('user_id, customer_name, created_at')
            .in('user_id', userIds)
            .order('created_at', { ascending: false })
          if (countError) throw countError
          nextCounts = (enquiryRows ?? []).reduce<Record<string, number>>((counts, enquiry) => {
            counts[enquiry.user_id] = (counts[enquiry.user_id] ?? 0) + 1
            if (!nextEnquiryNames[enquiry.user_id]) nextEnquiryNames[enquiry.user_id] = enquiry.customer_name
            return counts
          }, {})
        }
        if (active) {
          setCustomers(data ?? [])
          if (term) setTotal(matchingProfiles.length)
          setEnquiryCounts(nextCounts)
          setEnquiryNames(nextEnquiryNames)
          setOrphanEnquiryMatches(nextOrphanEnquiryMatches)
        }
      } catch (loadError: unknown) {
        if (active) {
          setCustomers([])
          setTotal(0)
          setError(`Customer records could not be loaded: ${errorText(loadError)}. Confirm the admin authorization migration is applied and your administrator claim is current.`)
        }
      } finally {
        if (active) setIsLoading(false)
      }
    })()
    return () => { active = false }
  }, [page, search])

  function changePage(nextPage: number) {
    setIsLoading(true)
    setError('')
    setPage(nextPage)
  }

  function changeSearch(value: string) {
    setIsLoading(true)
    setError('')
    setPage(0)
    setSearch(value)
  }

  return (
    <>
      <PageHeading eyebrow="CUSTOMER DIRECTORY" title="Customers" description="Customer profiles and enquiry totals available under administrator database policies." />
      <section className="admin-panel">
        <label className="admin-customer-search"><span>Search profile names, enquiry names, or phone numbers</span><input type="search" value={search} placeholder="Search customers" onChange={(event) => changeSearch(event.target.value)} /></label>
        {error && <StateMessage kind="error">{error}</StateMessage>}
        {isLoading ? <StateMessage>Loading customer profiles…</StateMessage> : !error && customers.length === 0 ? (
          orphanEnquiryMatches > 0
            ? <StateMessage>{orphanEnquiryMatches} matching enquiry owner{orphanEnquiryMatches === 1 ? ' has' : 's have'} no corresponding profile. No customer records were created.</StateMessage>
            : <StateMessage>No customer profiles match this search.</StateMessage>
        ) : !error && (
          <>
            <div className="admin-result-count">{total.toLocaleString()} {total === 1 ? 'customer' : 'customers'}</div>
            <div className="admin-table-wrap"><table className="admin-table admin-customer-table"><thead><tr><th>Customer</th><th>Customer ID</th><th>Joined</th><th>Enquiries</th></tr></thead><tbody>
              {customers.map((customer) => <tr key={customer.id}><td><strong>{customer.full_name || enquiryNames[customer.id] || 'Name not provided'}</strong>{!customer.full_name && enquiryNames[customer.id] && <span>From latest enquiry</span>}</td><td><code>{customer.id}</code></td><td>{displayDate(customer.created_at)}</td><td><span className="admin-count-badge">{enquiryCounts[customer.id] ?? 0}</span></td></tr>)}
            </tbody></table></div>
            <div className="admin-pagination"><span>Page {page + 1} of {Math.max(1, Math.ceil(total / pageSize))}</span><div><button type="button" disabled={page === 0} onClick={() => changePage(page - 1)}>Previous</button><button type="button" disabled={(page + 1) * pageSize >= total} onClick={() => changePage(page + 1)}>Next</button></div></div>
          </>
        )}
      </section>
    </>
  )
}

function PageHeading({ eyebrow, title, description }: { eyebrow: string; title: string; description: string }) {
  return <div className="admin-page-heading"><span className="admin-eyebrow">{eyebrow}</span><h1>{title}</h1><p>{description}</p></div>
}

function StateMessage({ children, kind = 'default' }: { children: ReactNode; kind?: 'default' | 'error' | 'success' }) {
  return <p className={`admin-state-message is-${kind}`} role={kind === 'error' ? 'alert' : 'status'}>{children}</p>
}

function StatusPill({ status }: { status: EnquiryStatus }) {
  return <span className={`admin-status-pill status-${status}`}>{statusLabel(status)}</span>
}

export function AdminRoutes() {
  const { pathname } = useLocation()
  if (pathname === '/admin/login') return <AdminLoginPage />
  if (pathname === '/admin') return <AdminAccessGate><AdminLayout><OverviewPage /></AdminLayout></AdminAccessGate>
  if (pathname === '/admin/enquiries') return <AdminAccessGate><AdminLayout><EnquiriesPage /></AdminLayout></AdminAccessGate>
  if (pathname === '/admin/customers') return <AdminAccessGate><AdminLayout><CustomersPage /></AdminLayout></AdminAccessGate>
  return <Navigate to="/admin" replace />
}
