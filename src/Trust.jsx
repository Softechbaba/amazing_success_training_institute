import { gsap, Rise, useMotion } from './motion.jsx'
import { clients } from './content.js'

export default function Trust() {
  const ref = useMotion((el) => {
    const q = gsap.utils.selector(el)
    gsap.timeline({ scrollTrigger: { trigger: el, start: 'top 80%' } })
      .from(q('li'), { y: 70, opacity: 0, duration: 1, stagger: 0.12, ease: 'power3.out', clearProps: 'transform' })
      .from(q('.plate img'), { scale: 0.8, opacity: 0, duration: 0.8, stagger: 0.12, ease: 'power3.out' }, 0.35)
      .from(q('.grow i'), { scaleX: 0, duration: 1.3, stagger: 0.25, ease: 'power3.inOut' }, 0.8)
  })
  return (
    <section className="trust" id="clients">
      <div className="wrap">
        <Rise>Companies that trust Amazing Success</Rise>
        <ul className="trust-g" ref={ref}>
          {clients.map((c) => (
            <li key={c.name}>
              <div className="plate">{c.logo ? <img src={c.logo} alt={c.name + ' logo'} loading="lazy" /> : <b>{c.short}</b>}</div>
              <h3>{c.name}</h3>
              <p className="role">{c.role}</p>
              <p className="fig">{c.figure} <span>{c.unit}</span></p>
              {c.grow && <div className="grow" aria-hidden="true">{c.grow.map(([t, w]) => <div key={t}><i style={{ width: w }} /><span>{t}</span></div>)}</div>}
              <p>{c.text}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}
