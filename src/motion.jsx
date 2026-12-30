import { createContext, useContext, useEffect, useLayoutEffect, useRef } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import Lenis from 'lenis'
gsap.registerPlugin(ScrollTrigger)
ScrollTrigger.config({ ignoreMobileResize: true })
export { gsap, ScrollTrigger }

export const calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches
let lenis
export function startSmooth() {
  if (calm() || matchMedia('(pointer: coarse)').matches) return
  lenis = new Lenis({ lerp: 0.11 })
  lenis.on('scroll', ScrollTrigger.update)
  gsap.ticker.add((t) => lenis.raf(t * 1000))
  gsap.ticker.lagSmoothing(0)
}
export function scrollToEl(target, instant) {
  if (lenis) lenis.scrollTo(target, { immediate: instant, offset: target === 0 ? 0 : -70, force: true })
  else if (target === 0) window.scrollTo(0, 0)
  else target.scrollIntoView({ behavior: instant || calm() ? 'auto' : 'smooth' })
}
export const pauseScroll = (p) => { if (lenis) p ? lenis.stop() : lenis.start(); document.documentElement.classList.toggle('locked', p) }

/** Runs gsap code scoped to an element and cleans it up. Skipped for reduced motion. */
export function useMotion(fn, deps = []) {
  const ref = useRef(null)
  useLayoutEffect(() => {
    if (calm()) return
    const ctx = gsap.context(() => fn(ref.current), ref)
    return () => ctx.revert()
  }, deps)
  return ref
}

/** Headline whose lines rise into place word by word. */
export function Rise({ as: T = 'h2', children, className = '', delay = 0, now = false }) {
  const ref = useMotion((el) => {
    gsap.from(el.querySelectorAll('.w > span'), {
      yPercent: 110, rotate: 4, duration: 1.1, stagger: 0.045, delay, ease: 'power4.out',
      scrollTrigger: now ? undefined : { trigger: el, start: 'top 88%' },
    })
  })
  return (
    <T ref={ref} className={className} aria-label={children}>
      {children.split(' ').map((w, i) => <span key={i} aria-hidden="true"><span className="w"><span>{w}</span></span>{' '}</span>)}
    </T>
  )
}

/** Children slide up in sequence as the group arrives. */
export function Stagger({ as: T = 'div', className, children, y = 46, each = 0.07 }) {
  const ref = useMotion((el) => {
    gsap.from(el.children, { y, opacity: 0, duration: 0.95, stagger: each, ease: 'power3.out', scrollTrigger: { trigger: el, start: 'top 86%' } })
  })
  return <T ref={ref} className={className}>{children}</T>
}

/** Sentence that inks itself in, word by word, with the scroll. */
export function Ink({ as: T = 'p', children, className }) {
  const ref = useMotion((el) => {
    gsap.fromTo(el.querySelectorAll('i'), { opacity: 0.16 }, { opacity: 1, stagger: 0.1, ease: 'none', scrollTrigger: { trigger: el, start: 'top 82%', end: 'bottom 45%', scrub: true } })
  })
  return <T ref={ref} className={className}>{children.split(' ').map((w, i) => <i key={i}>{w} </i>)}</T>
}

const ProgressCtx = createContext(null)
/** A tall section whose stage stays on screen while `onProgress(0..1)` follows the scroll. */
export function Stage({ id, className = '', length = 3, children, onProgress }) {
  const ref = useRef(null), subs = useRef(new Set()), cb = useRef(onProgress)
  cb.current = onProgress
  useEffect(() => {
    const emit = (p) => { subs.current.forEach((f) => f(p)); cb.current?.(p, ref.current) }
    if (calm()) { emit(1); return }
    const st = ScrollTrigger.create({ trigger: ref.current, start: 'top top', end: 'bottom bottom', onUpdate: (s) => emit(s.progress), onRefresh: (s) => emit(s.progress) })
    return () => st.kill()
  }, [])
  return (
    <section id={id} ref={ref} className={'stage ' + className} style={{ '--len': length }}>
      <ProgressCtx.Provider value={subs.current}><div className="stage-in">{children}</div></ProgressCtx.Provider>
    </section>
  )
}
export const useStage = () => useContext(ProgressCtx)
