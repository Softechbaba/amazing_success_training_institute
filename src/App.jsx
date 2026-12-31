import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { ScrollTrigger, scrollToEl, startSmooth } from './motion.jsx'
import { programmes } from './content.js'
import { Nav, Footer } from './Chrome.jsx'
import Home from './Home.jsx'
import Programme from './Programme.jsx'
import About from './About.jsx'
import Contact from './Contact.jsx'

// Links shared before the programme was renamed still open it.
const OLD = '#network-marketing'
const read = () => { if (location.hash === OLD) history.replaceState(null, '', '#direct-selling'); try { return decodeURIComponent(location.hash.slice(1)) } catch { return '' } }
const pageOf = (h) => (h === 'about' || programmes.some((p) => p.slug === h) ? h : 'home')

export default function App() {
  const [hash, setHash] = useState(read)
  const last = useRef('home')
  const page = hash === 'contact' ? last.current : pageOf(hash) // every page has its own enquiry form
  last.current = page
  useEffect(() => {
    startSmooth()
    const on = () => setHash(read())
    addEventListener('hashchange', on)
    document.fonts?.ready.then(() => ScrollTrigger.refresh())
    return () => removeEventListener('hashchange', on)
  }, [])
  // A click on the link of the section already in the address bar should still scroll there.
  useEffect(() => {
    const on = (e) => { const a = e.target.closest?.('a[href^="#"]'); if (a && a.getAttribute('href').slice(1) === read()) { e.preventDefault(); go(read()) } }
    addEventListener('click', on); return () => removeEventListener('click', on)
  }, [])
  const go = (h, instant) => { const el = h && document.getElementById(h); scrollToEl(el || 0, instant) }
  useLayoutEffect(() => { ScrollTrigger.refresh(); go(hash, !(hash && hash !== page)) }, [hash])
  const p = programmes.find((x) => x.slug === page)
  return (
    <>
      <a className="skip" href="#contact">Skip to enquiry form</a>
      <Nav page={page} />
      <main key={page}>{p ? <Programme p={p} /> : page === 'about' ? <About /> : <Home />}<Contact industry={p?.industry} /></main>
      <Footer />
    </>
  )
}
