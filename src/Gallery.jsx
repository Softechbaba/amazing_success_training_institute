import { useEffect, useRef, useState } from 'react'
import { gsap, pauseScroll, Rise, ScrollTrigger, useMotion } from './motion.jsx'
import { Arrow } from './Chrome.jsx'
import { gallery } from './content.js'

const src = (id, small) => `media/gallery/${small ? 't' : ''}${id}.webp`

export default function Gallery() {
  const [i, setI] = useState(-1), dlg = useRef(null), x0 = useRef(0), open = i >= 0
  const ref = useMotion((el) => {
    gsap.set(el.children, { opacity: 0, y: 60 })
    ScrollTrigger.batch(el.children, { start: 'top 92%', once: true, onEnter: (b) => gsap.to(b, { opacity: 1, y: 0, duration: 0.9, stagger: 0.08, ease: 'power3.out', clearProps: 'transform' }) })
  })
  const go = (d) => setI((k) => (k + d + gallery.length) % gallery.length)
  useEffect(() => { const d = dlg.current; if (open && !d.open) { d.showModal(); pauseScroll(true) } else if (!open && d.open) d.close() }, [open])
  useEffect(() => () => pauseScroll(false), [])
  const shut = () => { setI(-1); pauseScroll(false) }
  const key = (e) => { if (e.key === 'ArrowRight') go(1); if (e.key === 'ArrowLeft') go(-1) }
  const g = gallery[Math.max(i, 0)]
  return (
    <section className="gallery" id="gallery">
      <div className="wrap"><Rise>Moments, awards and certificates</Rise></div>
      <ul className="wall" ref={ref}>
        {gallery.map(([id, w, h, t], k) => <li key={id} style={{ '--r': w / h }}><button type="button" onClick={() => setI(k)} aria-label={'Open photo: ' + t}><img src={src(id, true)} alt={t} width={w} height={h} loading="lazy" /><span aria-hidden="true">{t}</span></button></li>)}
      </ul>
      <dialog ref={dlg} className="box" aria-label="Photo viewer" onClose={shut} onKeyDown={key} onClick={(e) => e.target === e.currentTarget && shut()} onPointerDown={(e) => (x0.current = e.clientX)} onPointerUp={(e) => { const d = e.clientX - x0.current; if (e.pointerType !== 'mouse' && Math.abs(d) > 50) go(d < 0 ? 1 : -1) }}>
        {open && <figure><img key={g[0]} src={src(g[0])} alt={g[3]} width={g[1]} height={g[2]} draggable="false" /><figcaption><span aria-live="polite">{g[3]}</span><small>{i + 1} of {gallery.length}</small></figcaption></figure>}
        <button type="button" className="round back" onClick={() => go(-1)} aria-label="Previous photo"><Arrow /></button>
        <button type="button" className="round" onClick={() => go(1)} aria-label="Next photo"><Arrow /></button>
        <button type="button" className="round shut" onClick={shut} aria-label="Close photo viewer"><svg viewBox="0 0 20 20" width="20" aria-hidden="true"><path d="m4 4 12 12M16 4 4 16" stroke="currentColor" strokeWidth="2" /></svg></button>
      </dialog>
    </section>
  )
}
