import { useEffect, useState } from 'react'
import { Icon, SiteFooter, SiteHeader } from './SiteChrome'
import type { Service } from '../data/services'

export default function ServiceDetailPage({ service }: { service: Service }) {
  const [menuOpen, setMenuOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)

  useEffect(() => {
    const previousTitle = document.title
    document.title = `${service.title} | Earthmoving & Soil Supply Services`
    return () => {
      document.title = previousTitle
    }
  }, [service.title])

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'auto' })
    const updateHeader = () => setScrolled(window.scrollY > 24)
    updateHeader()
    window.addEventListener('scroll', updateHeader, { passive: true })

    if (!('IntersectionObserver' in window)) {
      return () => window.removeEventListener('scroll', updateHeader)
    }

    document.documentElement.classList.add('motion-ready')
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible')
            observer.unobserve(entry.target)
          }
        })
      },
      { threshold: 0.12 },
    )
    document.querySelectorAll('.reveal').forEach((element) => observer.observe(element))

    return () => {
      window.removeEventListener('scroll', updateHeader)
      observer.disconnect()
      document.documentElement.classList.remove('motion-ready')
    }
  }, [service.slug])

  return (
    <div className="website service-detail-page">
      <SiteHeader
        menuOpen={menuOpen}
        isScrolled={scrolled}
        activeSection=""
        onToggleMenu={() => setMenuOpen((open) => !open)}
        onCloseMenu={() => setMenuOpen(false)}
      />
      <main>
        <section className="service-detail-hero">
          <div className="service-detail-image">
            <img src={service.image} alt={service.imageAlt} fetchPriority="high" />
          </div>
          <div className="service-detail-shade" />
          <div className="service-detail-hero-inner page-width">
            <nav className="service-breadcrumb" aria-label="Breadcrumb">
              <a href="/">Home</a><span>/</span><a href="/#services">Services</a><span>/</span><span aria-current="page">{service.title}</span>
            </nav>
            <div className="service-detail-heading reveal">
              <span className="eyebrow eyebrow-light"><span className="eyebrow-line" /> Earthmoving &amp; Soil Supply Services</span>
              <h1>{service.title}</h1>
              {!service.isActive && (
                <div className="service-detail-unavailable" role="status">
                  <strong>Currently Not Available</strong>
                  <p>This service is not currently offered. Please contact us for information about our available services.</p>
                </div>
              )}
              <p>{service.intro}</p>
              <a className="button button-orange" href="/#quote-form">Enquire Now <Icon name="arrow" /></a>
            </div>
            <span className="service-detail-index">SITE SUPPORT <i /> {service.slug.replaceAll('-', ' ').toUpperCase()}</span>
          </div>
        </section>

        <section className="service-detail-content section-space">
          <div className="service-detail-grid page-width">
            <article className="service-detail-copy reveal">
              <span className="eyebrow"><span className="eyebrow-line" /> Service overview</span>
              <h2>Practical support for your <span>site requirements.</span></h2>
              <p>{service.details}</p>
              <a className="text-link" href="/#services">← Back to services</a>
            </article>
            <aside className="service-detail-panel reveal">
              <span className="service-detail-panel-icon"><Icon name={service.icon} /></span>
              <h2>How we can support</h2>
              <ul>{service.benefits.map((benefit) => <li key={benefit}><Icon name="check" />{benefit}</li>)}</ul>
            </aside>
          </div>
        </section>

        <section className="service-considerations">
          <div className="service-considerations-inner page-width reveal">
            <div>
              <span className="eyebrow eyebrow-light"><span className="eyebrow-line" /> Start a conversation</span>
              <h2>Discuss the details<br />before we get started.</h2>
              <p>Each site is different. Share your requirements so material, access, quantities, and availability can be discussed.</p>
            </div>
            <div className="service-consideration-list">
              <h3>Useful details to share</h3>
              {service.considerations.map((item, index) => <div key={item}><span>0{index + 1}</span>{item}</div>)}
              <a className="button button-orange" href="/#quote-form">Enquire Now <Icon name="arrow" /></a>
            </div>
          </div>
        </section>

        <section className="service-detail-bottom page-width">
          <span>Have a different site requirement?</span>
          <a href="/#services">Explore all services <Icon name="arrow" /></a>
        </section>
      </main>
      <SiteFooter />
    </div>
  )
}
