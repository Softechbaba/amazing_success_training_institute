import { useEffect, useState } from 'react'
import { pauseScroll } from './motion.jsx'
import { programmes, PHONE, PHONE_LINK, EMAIL, ecosystem } from './content.js'

export const Drop = () => <svg className="drop" viewBox="0 0 24 32" aria-hidden="true"><path d="M12 0c6 10 12 14.5 12 21a12 11 0 0 1-24 0C0 14.500 6 10 12 0z" /></svg>
export const Arrow = () => <svg className="arrow" viewBox="0 0 20 20" aria-hidden="true"><path d="M3 10h13M11 4.500 16.500 10 11 15.500" fill="none" stroke="currentColor" strokeWidth="2" /></svg>
export const Btn = ({ href, children, kind = '' }) => <a className={'btn ' + kind} href={href}><span>{children}</span><Arrow /></a>

export function Nav({ page }) {
  const [open, setOpen] = useState(false), [solid, setSolid] = useState(false)
  useEffect(() => { const f = () => setSolid(scrollY > 40); f(); addEventListener('scroll', f, { passive: true }); return () => removeEventListener('scroll', f) }, [])
  useEffect(() => { pauseScroll(open); const k = (e) => e.key === 'Escape' && setOpen(false); addEventListener('keydown', k); return () => { removeEventListener('keydown', k); pauseScroll(false) } }, [open])
  const links = [...programmes.map((p) => [p.slug, p.nav]), ['about', 'About']]
  const close = () => setOpen(false)
  return (
    <header className={'nav' + (solid || page === 'corporate' ? ' solid' : '') + (open ? ' open' : '')}>
      <a className="logo" href="#home" onClick={close} aria-label="Amazing Success Training Institute, home"><Drop /><b>ASTI</b><span>Amazing Success<br />Training Institute</span></a>
      <nav aria-label="Main">{links.map(([h, t]) => <a key={h} href={'#' + h} aria-current={page === h ? 'page' : undefined}>{t}</a>)}</nav>
      <a className="btn small" href="#contact" onClick={close}><span>Book a strategy session</span></a>
      <button className="burger" aria-expanded={open} aria-controls="menu" aria-label={open ? 'Close menu' : 'Open menu'} onClick={() => setOpen(!open)}><i /><i /></button>
      <div id="menu" className="menu" inert={!open}>
        {[['home', 'Home'], ...links].map(([h, t], i) => <a key={h} href={'#' + h} style={{ '--i': i }} onClick={close}>{t}</a>)}
        <a className="tel" href={PHONE_LINK}>{PHONE}</a>
      </div>
    </header>
  )
}

export function Footer() {
  return (
    <footer>
      <p className="shout">Change your nazariya.<br />Unlock your amazing success.</p>
      <div className="foot">
        <div><b>Amazing Success Training Institute</b><p>A Dr. Satya Prakash Gupta initiative.<br />Challenges and problems are the fuel of life.</p></div>
        <div><b>Training</b>{programmes.map((p) => <a key={p.slug} href={'#' + p.slug}>{p.nav}</a>)}<a href="#rainmaker">Rainmaker programme</a></div>
        <div><b>Ecosystem</b>{ecosystem.map(([n, , u]) => <a key={n} href={'https://' + u}>{n}</a>)}</div>
        <div><b>Contact</b><a href={PHONE_LINK}>{PHONE}</a>{EMAIL && <a href={'mailto:' + EMAIL}>{EMAIL}</a>}<a href="#contact">Enquiry form</a></div>
      </div>
    </footer>
  )
}
