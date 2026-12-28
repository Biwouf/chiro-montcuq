import { useEffect, useRef, useState, Fragment } from 'react'
import { address, telephone, paths, routes, groups } from '../lib/site'
const icons = {
  up: 'M5 19 19 5M5 5h14v14',
  down: 'M12 3v18M4 13l8 8 8-8',
  menu: 'M3 8h18M3 16h18',
  phone:
    'M7.9 3H4.4a1.5 1.5 0 0 0-1.5 1.7A18.2 18.2 0 0 0 19.3 21a1.5 1.5 0 0 0 1.7-1.5v-3.4l-5-2-2 2c-2.8-1.5-4.7-3.3-6-6l2-2Z',
  pin: 'M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 1 1 16 0Z M15 10a3 3 0 1 1-6 0 3 3 0 1 1 6 0',
  clock: 'M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0 M12 6v6l4 2',
  play: 'M8 5v14l11-7z',
}
export function Icon({ id = 'up' }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      fill={id === 'play' ? 'currentColor' : 'none'}
      stroke="currentColor"
      strokeWidth="1.65"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d={icons[id]} />
    </svg>
  )
}
export function Brand({ c }) {
  return (
    <a className="brand" href="/">
      <svg aria-hidden="true" viewBox="0 0 60 60" fill="none" stroke="currentColor" strokeWidth="1.4">
        {Array.from({ length: 6 }, (_, i) => (
          <path
            key={i}
            d={`M30 55 Q${1 + 7 * i} 43 ${11 + 6 * i} ${18 - 3 * i} Q${32 + 5 * i} ${31 - 3 * i} 30 55Z`}
          />
        ))}
        <circle cx="18" cy="9" r="3" fill="currentColor" stroke="none" />
      </svg>
      <span>
        {c.name}
        <br />
        <strong>{c.place}</strong>
      </span>
    </a>
  )
}
export function Header({ c, index }) {
  const [open, setOpen] = useState(false)
  const header = useRef(null),
    burger = useRef(null)
  useEffect(() => {
    if (!open) return
    const close = (e) => {
      if (e.key === 'Escape') {
        setOpen(false)
        burger.current.focus()
      }
    }
    const outside = (e) => {
      if (!header.current.contains(e.target)) setOpen(false)
    }
    document.addEventListener('keydown', close)
    document.addEventListener('click', outside)
    document.addEventListener('focusin', outside)
    header.current.querySelector('nav a').focus({ preventScroll: true })
    return () => {
      document.removeEventListener('keydown', close)
      document.removeEventListener('click', outside)
      document.removeEventListener('focusin', outside)
    }
  }, [open])
  return (
    <header ref={header} className={open ? 'expanded' : ''}>
      <Brand c={c} />
      <nav id="nav" aria-label="Menu principal">
        {routes.slice(0, 7).map(({ name }, i) => (
          <a
            key={i}
            href={paths[i]}
            aria-current={index === i ? 'page' : undefined}
            onClick={() => setOpen(false)}
          >
            {name}
          </a>
        ))}
      </nav>
      <a className="phone" href={telephone(c.phone)} aria-label={'Appeler le ' + c.phone}>
        <Icon id="phone" />
        <span>{c.phone}</span>
      </a>
      <button
        ref={burger}
        className="burger"
        aria-controls="nav"
        aria-label="Menu"
        aria-expanded={open}
        onClick={() => setOpen(!open)}
      >
        <Icon id="menu" />
      </button>
    </header>
  )
}
export function Cta({ href = paths[6], children = 'Prendre rendez-vous' }) {
  return (
    <div className="cta">
      <a href={href}>
        {children}
        <Icon />
      </a>
    </div>
  )
}
export function Location({ c }) {
  return (
    <p>
      {c.street}
      <br />
      {c.postal} {c.city}
    </p>
  )
}
export function Phone({ c }) {
  return <a href={telephone(c.phone)}>{c.phone}</a>
}
export function Hours({ hours, format }) {
  const lines = groups(hours)
  if (!lines.length) return 'Cabinet fermé'
  return lines.map(({ short, long, time }, i) => {
    const range = time.replace(' - ', ' à ')
    if (format === 'short')
      return (
        <Fragment key={time}>
          {i > 0 && (
            <>
              {' '}
              <u />{' '}
            </>
          )}
          {short} &nbsp; {time.replace(' - ', ' – ')}
        </Fragment>
      )
    if (format === 'footer')
      return (
        <Fragment key={time}>
          {i > 0 && <br />}
          {long} de {range}
        </Fragment>
      )
    return (
      <p key={time}>
        <b>{long}</b> de <b>{range}</b>
      </p>
    )
  })
}
export function Access({ c, children }) {
  const map = 'https://www.google.com/maps?q=' + encodeURIComponent(address(c))
  return (
    <section className="row" id="acces">
      <div>
        <h2>Accéder au cabinet</h2>
        {children}
      </div>
      <div>
        <iframe
          className="plan-acces"
          title={'Google Maps — ' + address(c)}
          src={map + '&hl=fr&z=16&output=embed'}
          loading="lazy"
          referrerPolicy="strict-origin-when-cross-origin"
          allowFullScreen
        />
        <a className="link" href={map} rel="noopener" target="_blank">
          Voir sur Google Maps ↗
        </a>
      </div>
    </section>
  )
}
export function Fees({ c, consultation = false }) {
  return (
    <>
      <p>
        Première {consultation ? 'visite' : 'consultation'} : {c.first}€
      </p>
      <p>Consultation de suivi : {c.follow}€</p>
    </>
  )
}
export function Footer({ c, hours }) {
  return (
    <footer>
      <div className="foot">
        <div>
          <Brand c={c} />
          <Location c={c} />
          <Phone c={c} />
        </div>
        <div>
          {routes.slice(1, 7).map(({ name, slug }) => (
            <a key={slug} href={'/' + slug}>
              {name}
            </a>
          ))}
        </div>
        <div>
          <p>
            <Hours hours={hours} format="footer" />
          </p>
          <Cta />
        </div>
      </div>
      <div className="fine">
        <a className="link" href={paths[7]}>
          Plan du site
        </a>
        <a className="link" href={paths[8]}>
          Mentions légales
        </a>
        <a href="https://www.chiropraxie.com/">Site partenaire de l’AFC ↗</a>
        <a href="#haut">Haut de page ↑</a>
      </div>
    </footer>
  )
}
