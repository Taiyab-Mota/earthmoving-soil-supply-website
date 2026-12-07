import { type FormEvent, useEffect, useRef, useState } from 'react'
import { Link, Navigate, Route, Routes, useParams } from 'react-router-dom'
import { Icon, SiteFooter, SiteHeader, type IconName } from './components/SiteChrome'
import { navItems } from './data/navigation'
import { services } from './data/services'
import { businessEmail, businessPhone, businessPhoneDisplay, businessWhatsAppUrl } from './data/contact'
import ServiceDetailPage from './components/ServiceDetailPage'
import { AuthProvider } from './auth/AuthProvider'
import AuthDialog from './auth/AuthDialog'
import { useAuth } from './auth/authContext'
import { supabaseClient, supabaseSetupStatus } from './lib/supabase'
import { AdminRoutes } from './admin/AdminApp'
import './App.css'

const highlights: { icon: IconName; title: string; detail: string }[] = [
  { icon: 'excavator', title: 'Soil excavation', detail: 'Excavation and loading coordination.' },
  { icon: 'truck', title: 'Reliable transportation', detail: 'Truck and dumper delivery support.' },
  { icon: 'layers', title: 'Practical coordination', detail: 'Discussing material and delivery requirements.' },
  { icon: 'chat', title: 'Clear communication', detail: 'Confirming details before delivery.' },
]

const gallery = [
  {
    image: 'https://images.pexels.com/photos/29506754/pexels-photo-29506754.jpeg?auto=compress&cs=tinysrgb&w=1100',
    largeImage: 'https://images.pexels.com/photos/29506754/pexels-photo-29506754.jpeg?auto=compress&cs=tinysrgb&w=1800',
    alt: 'Yellow excavator loading soil into a dump truck at an outdoor construction site',
    label: 'Excavation & loading',
  },
  {
    image: 'https://images.pexels.com/photos/36506004/pexels-photo-36506004.jpeg?auto=compress&cs=tinysrgb&w=1100',
    largeImage: 'https://images.pexels.com/photos/36506004/pexels-photo-36506004.jpeg?auto=compress&cs=tinysrgb&w=1800',
    alt: 'Dump truck at a soil excavation site with earthmoving equipment nearby',
    label: 'Soil transportation',
  },
  {
    image: 'https://images.pexels.com/photos/10421760/pexels-photo-10421760.jpeg?auto=compress&cs=tinysrgb&w=1100',
    largeImage: 'https://images.pexels.com/photos/10421760/pexels-photo-10421760.jpeg?auto=compress&cs=tinysrgb&w=1800',
    alt: 'Excavator moving soil at a large outdoor earthworks site',
    label: 'JCB & earthmoving',
  },
  {
    image: 'https://images.pexels.com/photos/36523643/pexels-photo-36523643.jpeg?auto=compress&cs=tinysrgb&w=1100',
    largeImage: 'https://images.pexels.com/photos/36523643/pexels-photo-36523643.jpeg?auto=compress&cs=tinysrgb&w=1800',
    alt: 'Bulldozer moving and leveling earth at a construction site',
    label: 'Land filling & leveling',
  },
]

const steps = [
  { number: '01', title: 'Share your requirement', body: 'Tell us the required material and delivery location.', icon: 'chat' as const },
  { number: '02', title: 'Confirm details', body: 'Discuss quantity, availability, transportation, and pricing.', icon: 'compass' as const },
  { number: '03', title: 'Arrange delivery', body: 'Coordinate the agreed delivery requirements.', icon: 'truck' as const },
  { number: '04', title: 'Complete the work', body: 'Deliver material according to the confirmed arrangement.', icon: 'check' as const },
]

const benefits = [
  'Soil supply coordination',
  'Truck and dumper transportation',
  'Excavation and loading support',
  'Discuss quantities and delivery locations',
  'Clear communication about requirements and availability',
]

const serviceOptions = [
  ...services.filter((service) => service.isActive).map((service) => service.title),
]

const supabaseSetupMessage = {
  missing: 'Supabase is not configured. Add project credentials to frontend/.env.',
  invalid: 'Supabase configuration is invalid. Check the project URL and key in frontend/.env.',
  configured: 'Supabase credentials are configured; the live connection has not been tested.',
}[supabaseSetupStatus]

function HomePage() {
  const { session, isLoading: isSessionLoading } = useAuth()
  const [menuOpen, setMenuOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)
  const [activeSection, setActiveSection] = useState('home')
  const [formMessage, setFormMessage] = useState('')
  const [formMessageType, setFormMessageType] = useState<'error' | 'success'>('error')
  const [isSubmittingEnquiry, setIsSubmittingEnquiry] = useState(false)
  const [authMode, setAuthMode] = useState<'login' | 'signup' | null>(null)
  const [activeGalleryIndex, setActiveGalleryIndex] = useState<number | null>(null)
  const galleryDialogRef = useRef<HTMLDialogElement>(null)
  const galleryOpenerRef = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    const dialog = galleryDialogRef.current
    if (!dialog) return

    if (activeGalleryIndex === null) {
      if (dialog.open) dialog.close()
      return
    }

    if (!dialog.open) dialog.showModal()
    const previousBodyOverflow = document.body.style.overflow
    const focusFrame = window.requestAnimationFrame(() => {
      dialog.querySelector<HTMLButtonElement>('.gallery-lightbox-close')?.focus()
    })
    document.body.style.overflow = 'hidden'

    return () => {
      document.body.style.overflow = previousBodyOverflow
      window.cancelAnimationFrame(focusFrame)
      if (dialog.open) dialog.close()
    }
  }, [activeGalleryIndex])

  useEffect(() => {
    const targetId = window.location.hash.slice(1)
    if (targetId) {
      window.requestAnimationFrame(() => {
        document.getElementById(targetId)?.scrollIntoView({ behavior: 'auto', block: 'start' })
      })
    }

    const updateHeader = () => {
      setScrolled(window.scrollY > 24)
    }
    updateHeader()
    window.addEventListener('scroll', updateHeader, { passive: true })
    if (!('IntersectionObserver' in window)) {
      return () => window.removeEventListener('scroll', updateHeader)
    }

    document.documentElement.classList.add('motion-ready')

    const revealObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible')
            revealObserver.unobserve(entry.target)
          }
        })
      },
      { threshold: 0.12 },
    )
    document.querySelectorAll('.reveal').forEach((element) => revealObserver.observe(element))

    const navigationObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) setActiveSection(entry.target.id)
        })
      },
      { rootMargin: '-25% 0px -65% 0px', threshold: 0 },
    )
    navItems.forEach(({ href }) => {
      const sectionId = href.split('#')[1]
      const section = sectionId ? document.getElementById(sectionId) : null
      if (section) navigationObserver.observe(section)
    })

    return () => {
      window.removeEventListener('scroll', updateHeader)
      revealObserver.disconnect()
      navigationObserver.disconnect()
      document.documentElement.classList.remove('motion-ready')
    }
  }, [])

  const closeMenu = () => setMenuOpen(false)

  async function handleQuoteSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setFormMessage('')
    const form = event.currentTarget

    if (isSessionLoading) {
      setFormMessageType('error')
      setFormMessage('Please wait while we check your customer account session.')
      return
    }

    if (!session) {
      setFormMessageType('error')
      setFormMessage('Sign in or create a customer account to submit an enquiry.')
      return
    }

    if (!supabaseClient) {
      setFormMessageType('error')
      setFormMessage('Supabase is not configured. Add the project URL and publishable key to frontend/.env.')
      return
    }

    const values = new FormData(form)
    const customerName = String(values.get('name') ?? '').trim()
    const phone = String(values.get('phone') ?? '').trim()
    const email = String(values.get('email') ?? '').trim().toLowerCase()
    const service = String(values.get('service') ?? '')
    const deliveryLocation = String(values.get('location') ?? '').trim()
    const quantity = String(values.get('quantity') ?? '').trim()
    const message = String(values.get('message') ?? '').trim()
    const phoneDigits = phone.replace(/\D/g, '')

    const validationError =
      customerName.length < 2 || customerName.length > 120 ? 'Enter a name between 2 and 120 characters.'
        : !/^[+0-9 ()-]{7,20}$/.test(phone) || phoneDigits.length < 7 || phoneDigits.length > 15 ? 'Enter a valid phone number.'
          : email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ? 'Enter a valid email address or leave it blank.'
            : !serviceOptions.includes(service) ? 'Select one of the currently available services.'
              : deliveryLocation.length < 2 || deliveryLocation.length > 200 ? 'Enter a delivery location between 2 and 200 characters.'
                : quantity.length > 80 ? 'Quantity must be 80 characters or fewer.'
                  : message.length > 3000 ? 'Additional message must be 3000 characters or fewer.'
                    : ''

    if (validationError) {
      setFormMessageType('error')
      setFormMessage(validationError)
      return
    }

    setIsSubmittingEnquiry(true)
    try {
      const { data, error } = await supabaseClient
        .from('enquiries')
        .insert({
          user_id: session.user.id,
          customer_name: customerName,
          phone,
          email: email || null,
          service,
          delivery_location: deliveryLocation,
          quantity: quantity || null,
          message: message || null,
        })
        .select('id')
        .single()

      if (error) throw error
      if (!data?.id) throw new Error('The database did not confirm that the enquiry was saved.')

      setFormMessageType('success')
      setFormMessage('Your enquiry has been saved successfully. We will review your request.')
      form.reset()
    } catch (error: unknown) {
      setFormMessageType('error')
      setFormMessage(error instanceof Error
        ? `Your enquiry could not be saved: ${error.message}`
        : 'Your enquiry could not be saved. Please try again.')
    } finally {
      setIsSubmittingEnquiry(false)
    }
  }

  return (
    <div className="website">
      <SiteHeader
        menuOpen={menuOpen}
        isScrolled={scrolled}
        activeSection={activeSection}
        onToggleMenu={() => setMenuOpen((open) => !open)}
        onCloseMenu={closeMenu}
      />

      <main>
        <section className="hero curve-bottom-accent" id="home">
          <div className="hero-background" role="img" aria-label="Excavator loading earth beside a dump truck" />
          <div className="hero-shade" />
          <div className="hero-content page-width">
            <div className="hero-copy">
              <span className="eyebrow eyebrow-light"><span className="eyebrow-line" /> Reliable soil supply &amp; earthmoving</span>
              <h1>The right soil.<br />The right delivery.<br /><span>Every time.</span></h1>
              <p>Reliable soil excavation, supply, and transportation for construction sites, land filling, and site preparation.</p>
              <div className="hero-actions">
                <a className="button button-orange" href="#quote-form">Enquire Now <Icon name="arrow" /></a>
                <a className="button button-outline-light" href="#services">Explore Our Services <span className="play-icon">↓</span></a>
              </div>
            </div>
          </div>
          <div className="hero-side-label"><span>Soil supply</span><i /> <span>Transportation</span></div>
        </section>

        <section className="highlights" id="highlights" aria-label="How we support your project">
          <div className="highlights-inner page-width">
            {highlights.map((item, index) => (
              <article className="highlight-item reveal" key={item.title} style={{ transitionDelay: `${index * 90}ms` }}>
                <span className="highlight-icon"><Icon name={item.icon} /></span>
                <div><h2>{item.title}</h2><p>{item.detail}</p></div>
              </article>
            ))}
          </div>
        </section>

        <section className="about-section section-space" id="about">
          <div className="about-grid page-width">
            <div className="about-visual reveal">
              <img src="https://images.pexels.com/photos/37837081/pexels-photo-37837081.jpeg?auto=compress&cs=tinysrgb&w=1100" alt="Yellow excavator filling a soil-loaded dump truck at an outdoor excavation site" loading="lazy" />
              <div className="image-caption"><span className="caption-mark"><Icon name="layers" /></span><span><strong>Built around your site needs</strong><small>Soil supply &amp; transportation</small></span></div>
              <span className="visual-index">01 <i /> 04</span>
            </div>
            <div className="about-copy reveal">
              <span className="eyebrow"><span className="eyebrow-line" /> About Earthmoving &amp; Soil Supply Services</span>
              <h2>Your reliable partner for <span>soil supply.</span></h2>
              <p className="lead">Earthmoving &amp; Soil Supply Services provides soil excavation, loading, supply, and transportation support for construction requirements. We focus on practical coordination, dependable service, and helping customers arrange the material they need.</p>
              <ul className="check-list">
                <li><Icon name="check" /> Soil excavation and loading coordination</li>
                <li><Icon name="check" /> Truck and dumper transportation</li>
                <li><Icon name="check" /> Clear coordination around site and delivery requirements</li>
              </ul>
              <a className="text-link" href="#why-us">Learn more about us <Icon name="arrow" /></a>
            </div>
          </div>
        </section>

        <section className="services-section section-space" id="services">
          <div className="page-width">
            <div className="section-intro reveal">
              <div><span className="eyebrow"><span className="eyebrow-line" /> What we do</span><h2>Our services</h2></div>
              <p>Practical soil excavation, loading, and transportation solutions for your site requirements.</p>
            </div>
            <div className="service-grid">
              {services.map((service, index) => {
                const card = (
                  <>
                    <div className="service-image">
                      <img src={service.image} alt={service.imageAlt} loading="lazy" />
                      <span className="service-number">0{index + 1}</span>
                      <span className={`service-status-badge ${service.isActive ? 'is-active' : 'is-inactive'}`}>
                        {service.isActive ? 'Active' : 'Not active'}
                      </span>
                    </div>
                    <div className="service-card-content">
                      <span className="service-icon"><Icon name={service.icon} /></span>
                      <h3>{service.title}</h3>
                      <p>{service.shortDescription}</p>
                      <span className="service-link">Learn more <Icon name="arrow" /></span>
                    </div>
                  </>
                )
                return (
                  <Link className={`service-card reveal${service.isActive ? '' : ' service-card-unavailable'}`} to={`/services/${service.slug}`} key={service.slug} style={{ transitionDelay: `${index * 80}ms` }}>
                    {card}
                  </Link>
                )
              })}
            </div>
          </div>
        </section>

        <section className="why-section section-space curve-bottom-accent" id="why-us">
          <div className="why-grid page-width">
            <div className="why-copy reveal">
              <span className="eyebrow eyebrow-light"><span className="eyebrow-line" /> Practical site support</span>
              <h2>Built around<br /><span>your site needs.</span></h2>
              <p>We help coordinate soil supply, excavation, loading, and transportation requirements for your site.</p>
              <a className="button button-orange" href="#contact">Talk to our team <Icon name="arrow" /></a>
            </div>
            <div className="benefit-list reveal">
              {benefits.map((benefit, index) => (
                <div className="benefit-row" key={benefit}><span className="benefit-index">0{index + 1}</span><span>{benefit}</span><Icon name="arrow" /></div>
              ))}
              <div className="benefit-footnote"><Icon name="clock" /> Clear arrangements, agreed before delivery.</div>
            </div>
          </div>
        </section>

        <section className="work-section section-space" id="work">
          <div className="page-width">
            <div className="section-intro reveal">
              <div><span className="eyebrow"><span className="eyebrow-line" /> A closer look</span><h2>Our work in action</h2></div>
              <p>Explore equipment and activities associated with soil supply, transportation, and site preparation.</p>
            </div>
            <div className="gallery-grid">
              {gallery.map((item, index) => (
                <button
                  className={`gallery-item gallery-item-${index + 1} reveal`}
                  key={item.label}
                  type="button"
                  aria-label={`View larger image: ${item.label}`}
                  aria-haspopup="dialog"
                  style={{ transitionDelay: `${index * 80}ms` }}
                  onClick={(event) => {
                    galleryOpenerRef.current = event.currentTarget
                    setActiveGalleryIndex(index)
                  }}
                >
                  <img src={item.image} alt={item.alt} loading="lazy" />
                  <span className="gallery-caption"><span>{item.label}</span><Icon name="arrow" /></span>
                </button>
              ))}
            </div>
            <p className="gallery-note">Illustrative stock photography only. These images are not Earthmoving &amp; Soil Supply Services project photographs.</p>
          </div>
        </section>

        <dialog
          className="gallery-lightbox"
          ref={galleryDialogRef}
          aria-label="Gallery image viewer"
          onCancel={(event) => {
            event.preventDefault()
            setActiveGalleryIndex(null)
          }}
          onKeyDown={(event) => {
            if (event.key === 'Escape') {
              event.preventDefault()
              setActiveGalleryIndex(null)
            }
          }}
          onClick={(event) => {
            if (event.target === event.currentTarget) setActiveGalleryIndex(null)
          }}
          onClose={() => {
            setActiveGalleryIndex(null)
            galleryOpenerRef.current?.focus()
          }}
        >
          {activeGalleryIndex !== null && (
            <div className="gallery-lightbox-content">
              <button
                className="gallery-lightbox-close"
                type="button"
                aria-label="Close image viewer"
                onClick={() => setActiveGalleryIndex(null)}
              >
                <Icon name="close" />
              </button>
              <img src={gallery[activeGalleryIndex].largeImage} alt={gallery[activeGalleryIndex].alt} />
              <p>{gallery[activeGalleryIndex].label}</p>
            </div>
          )}
        </dialog>

        <section className="process-section section-space" id="process">
          <div className="page-width">
            <div className="section-intro process-intro reveal">
              <div><span className="eyebrow"><span className="eyebrow-line" /> Simple from the start</span><h2>How it works</h2></div>
              <p>A simple process for discussing your material, equipment, and delivery needs.</p>
            </div>
            <div className="steps-grid">
              {steps.map((step, index) => (
                <article className="step-card reveal" key={step.number} style={{ transitionDelay: `${index * 100}ms` }}>
                  <div className="step-top"><span className="step-number">{step.number}</span><span className="step-icon"><Icon name={step.icon} /></span></div>
                  <h3>{step.title}</h3><p>{step.body}</p>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section className="cta-section curve-bottom-accent">
          <div className="cta-inner page-width reveal">
            <span className="eyebrow eyebrow-light"><span className="eyebrow-line" /> Let's get your project moving</span>
            <div className="cta-main">
              <div><h2>Need soil for<br />your next project?</h2><p>Tell us your site requirements and discuss a suitable soil supply and transportation arrangement.</p></div>
              <div className="cta-actions"><a className="button button-orange" href="#quote-form">Enquire Now <Icon name="arrow" /></a><a className="button button-outline-light" href="#contact">Contact Us <Icon name="arrow" /></a></div>
            </div>
            <div className="cta-decoration"><Icon name="truck" /></div>
          </div>
        </section>

        <section className="contact-section section-space" id="contact">
          <div className="contact-grid page-width">
            <div className="contact-copy reveal">
              <span className="eyebrow"><span className="eyebrow-line" /> Get in touch</span>
              <h2>Let's discuss<br /><span>your requirement.</span></h2>
              <p>Share a few details about the work, material, quantity, and delivery location. We can discuss the next steps together.</p>
              <div className="contact-location"><Icon name="pin" /><span><strong>Business location</strong><small>Surat, Gujarat</small></span></div>
              <div className="contact-placeholders">
                <a href={`tel:${businessPhone}`}><Icon name="phone" /> Call: {businessPhoneDisplay}</a>
                <a href={`mailto:${businessEmail}`}><Icon name="mail" /> Email: {businessEmail}</a>
                <a href={businessWhatsAppUrl} target="_blank" rel="noopener noreferrer">Chat on WhatsApp</a>
              </div>
              <div className="contact-prompt"><span className="contact-prompt-icon"><Icon name="chat" /></span><span><strong>Not sure what you need?</strong><small>Send your question and we can talk it through.</small></span></div>
            </div>
            <form id="quote-form" className="quote-form reveal" onSubmit={handleQuoteSubmit}>
              <div className="form-heading">
                <h3>Request a quote</h3>
                <p>Tell us a little about your project.</p>
                <p className="form-connection-status" role="status">{supabaseSetupMessage}</p>
                {session ? (
                  <p className="form-account-status">Signed in as {session.user.email}</p>
                ) : (
                  <div className="form-account-actions">
                    <p>{isSessionLoading ? 'Checking your customer account…' : 'Sign in or create a customer account before submitting an enquiry.'}</p>
                    <button type="button" onClick={() => setAuthMode('login')} disabled={isSessionLoading}>Log in</button>
                    <button type="button" onClick={() => setAuthMode('signup')} disabled={isSessionLoading}>Sign up</button>
                  </div>
                )}
              </div>
              <div className="form-row">
                <label>Your name<input type="text" name="name" placeholder="Name" autoComplete="name" minLength={2} maxLength={120} required disabled={isSubmittingEnquiry} /></label>
                <label>Phone number<input type="tel" name="phone" placeholder="Phone number" autoComplete="tel" minLength={7} maxLength={20} pattern="[+0-9 ()\\-]{7,20}" required disabled={isSubmittingEnquiry} /></label>
              </div>
              <label>Email address (optional)<input type="email" name="email" placeholder="you@example.com" autoComplete="email" maxLength={254} disabled={isSubmittingEnquiry} /></label>
              <label>Service required<select name="service" defaultValue="" required disabled={isSubmittingEnquiry}><option value="" disabled>Select a service</option>{serviceOptions.map((option) => <option key={option}>{option}</option>)}</select></label>
              <div className="form-row">
                <label>Delivery location<input type="text" name="location" placeholder="Area, city, or site address" minLength={2} maxLength={200} required disabled={isSubmittingEnquiry} /></label>
                <label>Approximate quantity<input type="text" name="quantity" placeholder="e.g. 10 truckloads" maxLength={80} disabled={isSubmittingEnquiry} /></label>
              </div>
              <label>Additional message<textarea name="message" placeholder="Tell us more about your site or requirements..." rows={4} maxLength={3000} disabled={isSubmittingEnquiry} /></label>
              <button className="button button-orange form-submit" type="submit" disabled={isSubmittingEnquiry || isSessionLoading}>
                {isSubmittingEnquiry ? 'Submitting enquiry…' : 'Submit enquiry'} <Icon name="arrow" />
              </button>
              <p className={`form-message${formMessage ? ` is-${formMessageType}` : ''}`} role={formMessageType === 'error' ? 'alert' : 'status'}>{formMessage}</p>
              <p className="form-disclaimer">Enquiries are saved only after the database confirms the submission. A customer account is required.</p>
            </form>
          </div>
        </section>
      </main>

      <SiteFooter />
      <AuthDialog mode={authMode} onClose={() => setAuthMode(null)} onChangeMode={setAuthMode} />
    </div>
  )
}

function ServiceRoute() {
  const { serviceSlug } = useParams()
  const service = services.find((item) => item.slug === serviceSlug)
  return service ? <ServiceDetailPage service={service} /> : <Navigate to="/" replace />
}

function App() {
  return (
    <AuthProvider>
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/services/:serviceSlug" element={<ServiceRoute />} />
        <Route path="/admin/*" element={<AdminRoutes />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </AuthProvider>
  )
}

export default App
