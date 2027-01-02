import { useEffect, useMemo, useRef, useState } from 'react'
import { calm, gsap, Rise, ScrollTrigger, useMotion } from './motion.jsx'
import { WORLD, INDIA, STATES } from './mapdata.js'

// A curve that always bows upwards, like a flight path.
function arc([x1, y1], [x2, y2], lift) {
  const dx = x2 - x1, dy = y2 - y1, s = dx < 0 ? -1 : 1
  return `M${x1} ${y1}Q${(x1 + x2) / 2 + dy * lift * s} ${(y1 + y2) / 2 - Math.abs(dx) * lift} ${x2} ${y2}`
}
const along = (path, dot) => { const o = { p: 0 }, n = path.getTotalLength(); return [o, () => { const a = path.getPointAtLength(o.p * n); dot.setAttribute('cx', a.x); dot.setAttribute('cy', a.y) }] }

function Home({ pos: [x, y], r, children }) {
  return <g className="home"><circle className="ring" cx={x} cy={y} r={r} /><circle className="ring b" cx={x} cy={y} r={r} /><circle className="core" cx={x} cy={y} r={r} />{children}</g>
}

// where each country's name sits around its pin: [dx, dy, anchor]
const SIDE = { Nepal: [14, -12, 'start'], Dubai: [-2, 38, 'middle'], China: [16, 2, 'start'], Malaysia: [-18, 14, 'end'], Singapore: [18, 24, 'start'] }

function World() {
  const ref = useMotion((el) => {
    const q = gsap.utils.selector(el)
    const t = gsap.timeline({ scrollTrigger: { trigger: el, start: 'top 68%' } })
    t.from(q('.sweep'), { attr: { width: 0 }, duration: 1.9, ease: 'power2.inOut' })
      .from(q('.home'), { opacity: 0, duration: 0.5 }, 0.9)
    q('.route').forEach((g, i) => {
      const at = 1.3 + i * 0.4
      t.fromTo(g.querySelector('.line'), { strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: 1.3, ease: 'power2.inOut' }, at)
        .from(g.querySelector('.pin'), { scale: 0, transformOrigin: '50% 50%', duration: 0.6, ease: 'back.out(2.5)' }, at + 1.05)
        .from(g.querySelector('text'), { opacity: 0, duration: 0.5 }, at + 1.15)
      const dot = g.querySelector('.fly'), [o, draw] = along(g.querySelector('.line'), dot)
      draw()
      const loop = gsap.timeline({ repeat: -1, repeatDelay: 1.2, delay: at + 1.6, scrollTrigger: { trigger: el, start: 'top 68%', end: 'bottom top', toggleActions: 'play pause resume pause' } })
      loop.set(dot, { opacity: 1 }).to(o, { p: 1, duration: 1.9 + i * 0.25, ease: 'sine.inOut', onUpdate: draw }).to(dot, { opacity: 0, duration: 0.3 })
    })
  })
  return (
    <div className="world" ref={ref}>
      <svg viewBox={`0 0 ${WORLD.w} ${WORLD.h}`} preserveAspectRatio="xMidYMid slice" role="img" aria-label="Map of Asia with routes from Lucknow to Nepal, Dubai, China, Malaysia and Singapore">
        <clipPath id="sweep-w"><rect className="sweep" width={WORLD.w} height={WORLD.h} /></clipPath>
        <g clipPath="url(#sweep-w)"><path className="land" d={WORLD.rest} /><path className="land seen" d={WORLD.visited} /></g>
        {WORLD.places.map(({ name, pos }) => {
          const [dx, dy, a] = SIDE[name]
          return <g className="route" key={name}><path className="line" pathLength="1" d={arc(WORLD.home, pos, 0.24)} /><circle className="halo" cx={pos[0]} cy={pos[1]} r="11" /><circle className="pin" cx={pos[0]} cy={pos[1]} r="5" /><text x={pos[0] + dx} y={pos[1] + dy} textAnchor={a}>{name}</text><circle className="fly" r="4" /></g>
        })}
        <Home pos={WORLD.home} r={6}><text x={WORLD.home[0] - 14} y={WORLD.home[1] - 12} textAnchor="end">Lucknow, India</text></Home>
      </svg>
    </div>
  )
}

const CITIES = STATES.flatMap(([state, list]) => list.map(([name, x, y]) => ({ name, state, pos: [x, y] }))).filter((c) => c.name !== 'Lucknow')
// Names that stay on the map. The rest appear as the route reaches them.
const FIXED = { Amritsar: 'start', Jaisalmer: 'middle', Mumbai: 'end', Goa: 'end', Kolkata: 'start', Siliguri: 'start', Delhi: 'end', Bhopal: 'middle', Surat: 'end', Udaipur: 'middle' }
const nameAt = (a) => (a === 'middle' ? [0, 27] : [a === 'end' ? -13 : 13, 6])

function India() {
  const [on, setOn] = useState(0), [auto, setAuto] = useState(false), hold = useRef(false)
  const hot = useRef(null), fly = useRef(null), box = useRef(null)
  // The tour visits far and near cities alternately, so the routes keep fanning out in new directions.
  const order = useMemo(() => { const far = CITIES.map((c, i) => [Math.hypot(c.pos[0] - INDIA.home[0], c.pos[1] - INDIA.home[1]), i]).sort((a, b) => b[0] - a[0]).map((x) => x[1]), n = far.length, o = []; for (let i = 0; i < n; i++) o.push(far[(i * 23) % n]); return o }, [])
  const ref = useMotion((el) => {
    const q = gsap.utils.selector(el)
    gsap.timeline({ scrollTrigger: { trigger: el, start: 'top 62%' } })
      .from(q('.sweep'), { attr: { height: 0 }, duration: 1.8, ease: 'power2.inOut' })
      .from(q('.edge'), { opacity: 0, duration: 1.2 }, 0.6)
      .from(q('.home'), { opacity: 0, duration: 0.5 }, 0.9)
      .fromTo(q('.line'), { strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: 1.1, stagger: 0.035, ease: 'power2.inOut' }, 1.1)
      .from(q('.pin'), { opacity: 0, duration: 0.3, stagger: 0.035 }, 2)
      .from(q('.fixed'), { opacity: 0, duration: 0.6 }, 3)
      .from([...q('.live'), ...q('.tag')], { opacity: 0, duration: 0.4 }, 3.2)
  })
  useEffect(() => {
    if (calm()) return
    let k = 0, id
    const step = () => { if (!hold.current) { k = (k + 1) % order.length; setAuto(true); setOn(order[k]) } }
    const st = ScrollTrigger.create({ trigger: box.current, start: 'top 55%', end: 'bottom 20%', onToggle: (s) => { clearInterval(id); if (s.isActive) id = setInterval(step, 2100) } })
    return () => { clearInterval(id); st.kill() }
  }, [order])
  useEffect(() => {
    if (calm()) return
    const line = hot.current, [o, draw] = along(line, fly.current)
    const t = gsap.timeline().set(fly.current, { opacity: 1 }).fromTo(line, { strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: 0.9, ease: 'power2.inOut' }, 0).to(o, { p: 1, duration: 0.9, ease: 'power2.inOut', onUpdate: draw }, 0).to(fly.current, { opacity: 0, duration: 0.2 })
    return () => t.kill()
  }, [on])
  const pick = (i) => { hold.current = true; setAuto(false); setOn(i) }
  const c = CITIES[on], left = c.pos[0] > 560
  return (
    <div className="india" ref={ref}>
      <div className="india-map" ref={box}>
        <svg viewBox={`0 0 ${INDIA.w} ${INDIA.h}`} role="img" aria-label="Map of India with routes from Lucknow to every city listed here">
          <clipPath id="sweep-i"><rect className="sweep" width={INDIA.w} height={INDIA.h} /></clipPath>
          <path className="edge" d={INDIA.outline} />
          <path className="land" d={INDIA.dots} clipPath="url(#sweep-i)" />
          {CITIES.map((x) => <path key={x.name} className="line" pathLength="1" d={arc(INDIA.home, x.pos, 0.16)} />)}
          {CITIES.map((x, i) => <circle key={x.name} className="pin" cx={x.pos[0]} cy={x.pos[1]} r="4.5" onMouseEnter={() => pick(i)} onMouseLeave={() => (hold.current = false)} onClick={() => pick(i)} />)}
          <g className="fixed">{CITIES.filter((x) => FIXED[x.name] && x.name !== c.name).map((x) => { const a = FIXED[x.name], [dx, dy] = nameAt(a); return <text key={x.name} x={x.pos[0] + dx} y={x.pos[1] + dy} textAnchor={a}>{x.name}</text> })}</g>
          <Home pos={INDIA.home} r={8} />
          <g className="live">
          <path ref={hot} className="hot" pathLength="1" d={arc(INDIA.home, c.pos, 0.16)} />
          <g className="now" key={on}><circle className="halo" cx={c.pos[0]} cy={c.pos[1]} r="17" /><circle className="pin" cx={c.pos[0]} cy={c.pos[1]} r="7.5" /></g>
          <circle ref={fly} className="fly" r="6" cx={INDIA.home[0]} cy={INDIA.home[1]} opacity="0" />
          </g>
        </svg>
        <p className={'tag' + (left ? ' l' : '')} aria-hidden="true" style={{ left: (c.pos[0] / INDIA.w) * 100 + '%', top: (c.pos[1] / INDIA.h) * 100 + '%' }}><span key={on}>{c.name}</span></p>
      </div>
      <div className="states" onMouseLeave={() => (hold.current = false)}>
        {STATES.map(([s, list]) => (
          <div key={s}><h4>{s}</h4><p>{list.map(([n]) => {
            const i = CITIES.findIndex((x) => x.name === n)
            return i < 0 ? <b key={n}>{n}</b> : <button key={n} type="button" className={i === on ? 'on' : ''} aria-pressed={!auto && i === on} onMouseEnter={() => pick(i)} onFocus={() => pick(i)} onBlur={() => (hold.current = false)} onClick={() => pick(i)}>{n}</button>
          })}</p></div>
        ))}
      </div>
    </div>
  )
}

export default function Reach() {
  return (
    <section className="reach" id="reach">
      <div className="wrap">
        <div className="reach-h"><Rise>From Lucknow to the world</Rise><p>Dr. Satya Prakash Gupta has conducted trainings across India and in countries around Asia.</p></div>
        <div className="reach-t"><h3>International</h3><p>India, Nepal, Dubai, China, Malaysia and Singapore</p></div>
        <World />
        <div className="reach-t"><h3>National</h3><p>{CITIES.length + 1} cities across India</p></div>
        <India />
      </div>
    </section>
  )
}
