import { useState, type ReactNode } from 'react'
import { navItems } from '../data/navigation'
import { services } from '../data/services'
import { businessEmail, businessPhone, businessPhoneDisplay, businessWhatsAppUrl } from '../data/contact'
import AuthDialog from '../auth/AuthDialog'
import { useAuth } from '../auth/authContext'
import AccountDialog from '../auth/AccountDialog'

export type IconName = 'arrow' | 'up' | 'check' | 'truck' | 'layers' | 'pin' | 'chat' | 'menu' | 'close' | 'site' | 'clock' | 'compass' | 'phone' | 'mail' | 'excavator'

const iconPaths: Record<IconName, ReactNode> = {
  arrow: <path d="M7 17 17 7M7 7h10v10" />,
  up: <><path d="m5 12 7-7 7 7M12 19V5" /></>,
  check: <path d="m5 12 4 4L19 6" />,
  truck: <><path d="M3 6h11v11H3zM14 10h4l3 3v4h-7z" /><circle cx="7.5" cy="18" r="1.5" /><circle cx="17.5" cy="18" r="1.5" /></>,
  layers: <><path d="m12 3 9 5-9 5-9-5 9-5Z" /><path d="m3 12 9 5 9-5M3 16l9 5 9-5" /></>,
  pin: <><path d="M20 10c0 5-8 11-8 11S4 15 4 10a8 8 0 1 1 16 0Z" /><circle cx="12" cy="10" r="2.5" /></>,
  chat: <path d="M21 11.5a8.4 8.4 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.4 8.4 0 0 1-3.8-.9L3 21l1.9-5.7a8.4 8.4 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.4 8.4 0 0 1 3.8-.9h.5a8.5 8.5 0 0 1 8 8v.5Z" />,
  menu: <path d="M4 7h16M4 12h16M4 17h16" />,
  close: <path d="m6 6 12 12M18 6 6 18" />,
  site: <path d="M3 20h18M5 20V9l7-5 7 5v11M9 20v-6h6v6M3 9l9-6 9 6" />,
  clock: <><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3 2" /></>,
  compass: <><circle cx="12" cy="12" r="9" /><path d="m15.5 8.5-2 5-5 2 2-5 5-2Z" /></>,
  phone: <path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.4 19.4 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7l.5 3.1a2 2 0 0 1-.6 1.7L7.7 9.8a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 1.7-.6l3.1.5a2 2 0 0 1 1.7 2.5Z" />,
  mail: <><rect x="3" y="5" width="18" height="14" rx="2" /><path d="m3 7 9 6 9-6" /></>,
  excavator: <path d="M3 18h14M5 18l2-5h5l3 5M8 13V9h5l2 4M13 9l3-4h3l2 5h-4M18 18a2 2 0 1 0 0 .01M8 18a2 2 0 1 0 0 .01" />,
}

export function Icon({ name, className = '' }: { name: IconName; className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {iconPaths[name]}
    </svg>
  )
}

function WhatsAppIcon() {
  return (
    <svg className="whatsapp-brand-icon" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path d="M20.2 11.8a8.2 8.2 0 0 1-12.1 7.1L4 20l1.1-4a8.2 8.2 0 1 1 15.1-4.2Z" stroke="currentColor" strokeWidth="1.7" strokeLinejoin="round" />
      <path d="M8.5 7.9c.2-.5.5-.5.8-.5h.5c.2 0 .4.1.5.4l.8 1.9c.1.2.1.4 0 .6l-.6.8c-.2.2-.2.4-.1.6.6 1.1 1.5 2 2.6 2.6.2.1.4.1.6-.1l.8-.9c.2-.2.4-.2.6-.1l1.8.9c.3.1.4.3.4.5 0 .3-.2 1.1-.7 1.5-.5.5-1.2.7-2 .6-1.1-.2-2.4-.8-3.8-2-1.2-1-2.2-2.3-2.6-3.4-.4-1.1-.3-2.3.4-3.4Z" fill="currentColor" />
    </svg>
  )
}

export function Brand() {
  return (
    <a className="brand" href="/" aria-label="Earthmoving & Soil Supply Services home">
      <span className="brand-mark"><Icon name="excavator" /></span>
      <span className="brand-name">Earthmoving &amp; Soil Supply<span>Services</span></span>
    </a>
  )
}

export function SiteHeader({
  menuOpen,
  isScrolled,
  activeSection,
  onToggleMenu,
  onCloseMenu,
}: {
  menuOpen: boolean
  isScrolled: boolean
  activeSection: string
  onToggleMenu: () => void
  onCloseMenu: () => void
}) {
  const [authMode, setAuthMode] = useState<'login' | 'signup' | null>(null)
  const [accountOpen, setAccountOpen] = useState(false)
  const [isSigningOut, setIsSigningOut] = useState(false)
  const [authNotice, setAuthNotice] = useState('')
  const { session, isLoading, error, signOut } = useAuth()

  async function handleSignOut() {
    setIsSigningOut(true)
    setAuthNotice('')
    const succeeded = await signOut()
    if (succeeded) setAuthNotice('You have been signed out.')
    setIsSigningOut(false)
  }

  return (
    <header className={`site-header${isScrolled ? ' is-scrolled' : ''}`}>
      <div className="header-inner">
        <Brand />
        <button
          className={`menu-toggle${menuOpen ? ' is-open' : ''}`}
          type="button"
          aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'}
          aria-expanded={menuOpen}
          aria-controls="site-navigation"
          onClick={onToggleMenu}
        >
          <Icon name={menuOpen ? 'close' : 'menu'} />
        </button>
        <nav id="site-navigation" className={`site-nav${menuOpen ? ' is-open' : ''}`} aria-label="Main navigation">
          {navItems.map((item) => (
            <a key={item.href} href={item.href} onClick={onCloseMenu} aria-current={activeSection === item.href.slice(item.href.indexOf('#') + 1) ? 'page' : undefined}>{item.text}</a>
          ))}
          {isLoading ? (
            <span className="auth-nav-status" role="status">Checking account…</span>
          ) : session ? (
            <div className="auth-nav-account">
              <button className="button auth-account-button" type="button" onClick={() => setAccountOpen(true)}>My Account</button>
              <button className="auth-nav-button" type="button" onClick={() => void handleSignOut()} disabled={isSigningOut}>
                {isSigningOut ? 'Signing out…' : 'Log out'}
              </button>
            </div>
          ) : (
            <div className="auth-nav-actions">
              <button className="auth-nav-button" type="button" onClick={() => setAuthMode('login')}>Log in</button>
              <button className="button button-orange auth-nav-signup" type="button" onClick={() => setAuthMode('signup')}>Sign up</button>
            </div>
          )}
        </nav>
      </div>
      {error && <p className="auth-global-error" role="alert">{error}</p>}
      {authNotice && <p className="auth-global-notice" role="status">{authNotice}</p>}
      <AuthDialog mode={authMode} onClose={() => setAuthMode(null)} onChangeMode={setAuthMode} />
      {accountOpen && session && <AccountDialog key={session.user.id} onClose={() => setAccountOpen(false)} />}
    </header>
  )
}

const copyrightYear = new Date().getFullYear()

export function SiteFooter() {
  const availableServices = services.filter((service) => service.isActive)

  return (
    <footer className="site-footer">
      <div className="footer-main page-width">
        <div className="footer-brand-col">
          <Brand />
          <p>Soil excavation, supply, and transportation for construction and site preparation.</p>
          <span className="footer-location"><Icon name="pin" /> Palsana, Surat, Gujarat</span>
        </div>
        <div className="footer-links-grid">
          <div className="footer-nav-col">
            <h2>Explore</h2>
            <div>{navItems.map((item) => <a href={item.href} key={item.href}><Icon name="arrow" /><span>{item.text === 'About' ? 'About Us' : item.text}</span></a>)}</div>
          </div>
          <div className="footer-service-col">
            <h2>Our Services</h2>
            <div>{availableServices.map((service) => <a href={`/services/${service.slug}`} key={service.slug}><Icon name="arrow" /><span>{service.title}</span></a>)}</div>
          </div>
        </div>
        <div className="footer-contact-col">
          <h2>Have a project in mind?</h2>
          <p>
            <span>Phone:</span> <a href={`tel:${businessPhone}`}>{businessPhoneDisplay}</a><br />
            <span>Email:</span> <a href={`mailto:${businessEmail}`}>{businessEmail}</a><br />
            <a
              className="footer-whatsapp-link"
              href={businessWhatsAppUrl}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Chat with Earthmoving & Soil Supply Services on WhatsApp"
            >
              <WhatsAppIcon />Chat on WhatsApp
            </a>
          </p>
          <p className="footer-contact-location"><Icon name="pin" /> Surat, Gujarat</p>
          <a className="footer-cta" href="/#quote-form">Enquire Now <Icon name="arrow" /></a>
        </div>
        <div className="footer-image" role="img" aria-label="Excavator loading soil beside a dump truck">
          <img src="https://images.pexels.com/photos/5328418/pexels-photo-5328418.jpeg?auto=compress&cs=tinysrgb&w=800" alt="" loading="lazy" />
          <span>Soil supply &amp; earthmoving</span>
        </div>
      </div>
      <div className="footer-bottom page-width">
        <span className="footer-copyright">© {copyrightYear} Earthmoving &amp; Soil Supply Services. All rights reserved.</span>
        <span className="footer-credit">Designed &amp; Developed by <strong>Taiyab Mota</strong></span>
        <button className="footer-top-button" type="button" onClick={() => {
          if (window.location.pathname !== '/') {
            window.location.assign('/#home')
            return
          }
          window.scrollTo({ top: 0, behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' })
        }}>
          <span>Back to top <span aria-hidden="true">↑</span></span><Icon name="up" />
        </button>
      </div>
    </footer>
  )
}
