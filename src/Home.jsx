import { useEffect, useRef, useState } from 'react'
import { calm, gsap, ScrollTrigger, Ink, Rise, Stage, Stagger, useMotion } from './motion.jsx'
import Frames, { Loop } from './Frames.jsx'
import Dots from './Dots.jsx'
import { Arrow, Btn } from './Chrome.jsx'
import { Founder } from './About.jsx'
import Trust from './Trust.jsx'
import Reach from './Reach.jsx'
import Gallery from './Gallery.jsx'
import * as C from './content.js'

// colours the pictures fade into on tall phone screens: [sky, ground]
const PHONE_SKY = { tower: ['#afbfd3', '#b4bfcc'], door: ['#c0cad8', '#abb8c7'], rain: ['#d4dce5', '#8c99b5'], network: ['#dde1e7', '#dde1e6'] }
const [estate, network, corporate, individual] = C.programmes

/** The opening film plays once (the chart grows), then hands over to a seamless loop. */
function HallFilm() {
  const intro = useRef(null), loop = useRef(null)
  const [live, setLive] = useState(calm)
  useEffect(() => {
    if (calm()) return
    const a = intro.current, b = loop.current
    a.muted = b.muted = true
    let onLoop = false
    const swap = () => { if (onLoop) return; onLoop = true; b.play().catch(() => {}); setLive(true) }
    a.addEventListener('ended', swap); a.addEventListener('error', swap)
    a.play().catch(swap)
    const io = new IntersectionObserver(([e]) => { const v = onLoop ? b : a; e.isIntersecting ? v.play().catch(() => {}) : v.pause() }); io.observe(a.parentNode)
    return () => { io.disconnect(); a.removeEventListener('ended', swap); a.removeEventListener('error', swap) }
  }, [])
  return (
    <div className="film" role="img" aria-label="A sales training hall. A trainer in a red tie stands on stage beside white and red towers that form a rising sales chart, in front of a full audience.">
      <video ref={loop} className="loop" src="media/hall-loop.mp4" poster="media/hall.webp" muted loop playsInline preload="auto" aria-hidden="true" />
      <video ref={intro} className={'loop intro' + (live ? ' done' : '')} src="media/hall-intro.mp4" poster="media/hall-start.webp" muted playsInline preload="auto" aria-hidden="true" />
    </div>
  )
}

function Hero() {
  const ref = useMotion((el) => {
    const q = gsap.utils.selector(el)
    gsap.from(q('.hero-copy > :not(h1)'), { y: 30, opacity: 0, duration: 1, stagger: 0.12, delay: 0.7, ease: 'power3.out' })
    gsap.from(q('.hero-facts > *'), { y: 26, opacity: 0, duration: 0.9, stagger: 0.1, delay: 1.1, ease: 'power3.out' })
    gsap.to(q('.film'), { yPercent: 7, scale: 1.06, ease: 'none', scrollTrigger: { trigger: el, start: 'top top', end: 'bottom top', scrub: true } })
  })
  const [years, companies, people] = C.proof
  return (
    <section className="hero" ref={ref} id="top">
      <div className="hero-main">
        <HallFilm />
        <div className="hero-copy">
          <Rise as="h1" now delay={0.15}>We turn sales teams into rainmakers.</Rise>
          <p>High-ticket sales training for real estate companies, direct selling organisations and corporate teams that want more revenue from every salesperson.</p>
          <div className="btns"><Btn href="#contact">Book a sales strategy session</Btn><Btn href="#programmes" kind="ghost">Explore programmes</Btn></div>
        </div>
      </div>
      <div className="hero-facts">
        <a href="#about"><b>Dr. Satya Prakash Gupta</b><span>Founder and CMD, Nazariya Purush</span></a>
        {[[years, 'years of experience'], [companies, 'real estate companies trained'], [people, 'people trained online in 15 days']].map(([[n, plus], t]) => <p key={t}><b>{n.toLocaleString('en-IN')}{plus}</b><span>{t}</span></p>)}
      </div>
    </section>
  )
}

function Difference() {
  return (
    <section className="diff wrap">
      <Rise>We don’t deliver training. We engineer sales performance.</Rise>
      <div className="diff-b">
        <Ink>Your business doesn’t need more salespeople. It needs more rainmakers. Most organisations invest in products, infrastructure, technology, marketing and manpower. But how much do they invest in the knowledge, psychology, confidence and selling capability of the people responsible for generating their revenue?</Ink>
        <Stagger as="ul" className="rows">{C.outcomes.map((o) => <li key={o}><span>{o}</span></li>)}</Stagger>
      </div>
    </section>
  )
}

function Index() {
  return (
    <section id="programmes" className="index">
      <div className="wrap">
        <Rise>Specialised training for high-performance industries</Rise>
        <Stagger className="index-l">{C.programmes.map((p) => <a key={p.slug} href={'#' + p.slug}><img src={`media/thumb-${p.media}.webp`} alt="" loading="lazy" width="640" height="400" /><span>{p.name}</span><Arrow /></a>)}</Stagger>
      </div>
    </section>
  )
}

/** Tower: each topic lands as its floors land. */
function Estate() {
  const list = useRef(null)
  const on = (p) => { const li = list.current?.children; if (li) for (let i = 0; i < li.length; i++) { const k = p * 1.16 * li.length - 0.6; li[i].classList.toggle('on', k > i); li[i].classList.toggle('old', k > i + 5) } }
  return (
    <Stage className="estate" length={3.4} onProgress={on}>
      <Frames name="tower" focus={[0.5, 0.5]} until={0.86} phone={{ focus: [0.67, 0.5], fit: 2.15, max: 0.63, y: 1, sky: PHONE_SKY.tower }} label="A residential tower assembling itself floor by floor, with one red floor near the top" />
      <div className="wrap over">
        <div className="over-t"><Rise>{estate.title}</Rise><p>{estate.lead}</p><Btn href="#real-estate">See the real estate programme</Btn></div>
        <ol ref={list} className="floors" aria-label="Programme topics, building up floor by floor">{estate.topics.map((t) => <li key={t}>{t}</li>)}</ol>
      </div>
    </Stage>
  )
}

function Network() {
  return (
    <Stage className="network" length={3}>
      <Frames name="network" focus={[0.5, 0.5]} until={0.88} phone={{ focus: [0.6, 0.5], fit: 1.5, y: 0.86, sky: PHONE_SKY.network }} label="One leader in a red tie branching into a team of leaders, level by level" />
      <div className="wrap over"><div className="over-t"><Rise>{network.title}</Rise><p>{network.body}</p><Btn href="#direct-selling">See the direct selling programme</Btn></div></div>
    </Stage>
  )
}

/** Engine: the faster you scroll, the faster it turns. */
function Corporate() {
  const v = useRef(null)
  const ref = useMotion((el) => {
    const s = { r: 0.7 }
    const set = () => { if (v.current) v.current.playbackRate = s.r }
    ScrollTrigger.create({ trigger: el, start: 'top bottom', end: 'bottom top', onUpdate: (t) => { s.r = Math.min(3, 0.7 + Math.abs(t.getVelocity()) / 700); set(); gsap.to(s, { r: 0.7, duration: 1.8, ease: 'power2.out', onUpdate: set, overwrite: true }) } })
    gsap.fromTo(el.querySelector('.engine'), { scale: 1.16 }, { scale: 1, ease: 'none', scrollTrigger: { trigger: el, start: 'top bottom', end: 'center center', scrub: true } })
  })
  return (
    <section className="corp" ref={ref}>
      <div className="engine"><Loop name="turbine" videoRef={v} label="A jet engine with blue blades and a red core, turning" /></div>
      <div className="wrap corp-c">
        <Rise>{corporate.title}</Rise>
        <p>{corporate.lead}</p>
        <ul className="plain">{corporate.topics.map((t) => <li key={t}>{t}</li>)}</ul>
        <Btn href="#corporate">See the corporate programme</Btn>
      </div>
    </section>
  )
}

function Individual() {
  return (
    <Stage className="person" length={2.4}>
      <Frames name="door" focus={[0.5, 0.5]} until={0.9} phone={{ focus: [0.64, 0.5], fit: 2.15, max: 0.63, y: 1, sky: PHONE_SKY.door }} label="A figure climbing a white staircase towards a red door that opens into bright light" />
      <div className="wrap over"><div className="over-t"><Rise>{individual.title}</Rise><p>{individual.lead}</p><Btn href="#individual">Explore individual coaching</Btn></div></div>
    </Stage>
  )
}

function Science() {
  const rail = useRef(null)
  const move = (d) => { const r = rail.current; r.scrollBy({ left: d * r.firstElementChild.getBoundingClientRect().width * (innerWidth > 900 ? 2 : 1), behavior: 'smooth' }) }
  const key = (e) => { if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') { e.preventDefault(); move(e.key === 'ArrowRight' ? 1 : -1) } }
  const ref = useMotion((el) => {
    gsap.from(el.querySelectorAll('.rail li'), { x: 160, opacity: 0, duration: 1.2, stagger: 0.09, ease: 'power3.out', scrollTrigger: { trigger: el, start: 'top 65%' } })
  })
  return (
    <section className="science" ref={ref} id="science">
      <div className="wrap science-h">
        <Rise>The science and art of selling</Rise>
        <div className="btns"><button className="round back" onClick={() => move(-1)} aria-label="Previous disciplines"><Arrow /></button><button className="round" onClick={() => move(1)} aria-label="Next disciplines"><Arrow /></button></div>
      </div>
      <ul className="rail" ref={rail} tabIndex={0} aria-label="Twelve disciplines" onKeyDown={key} data-lenis-prevent-horizontal>
        {C.disciplines.map(([k, t, d], i) => <li key={k}><div className="obj" style={{ '--d': `${-i * 0.9}s` }}><img src={`media/${k}.webp`} alt="" loading="lazy" width="720" height="720" /></div><h3>{t}</h3><p>{d}</p></li>)}
      </ul>
    </section>
  )
}

function Philosophy() {
  return <section className="philo wrap"><Ink as="h2">Knowledge creates capability. Capability creates performance. Performance creates amazing success.</Ink></section>
}

function Method() {
  const [k, setK] = useState(0)
  return (
    <Stage className="method" length={5} onProgress={(p, el) => { setK(Math.min(4, Math.floor(p * 5))); el?.style.setProperty('--p', p) }}>
      <div className="wrap method-g">
        <h2>From knowledge to know-how. From know-how to results.</h2>
        <Dots />
        <ol>{C.stages.map(([t, s, d], i) => <li key={t} className={i === k ? 'on' : ''}><h3>{t}</h3><div><p><b>{s}</b> {d}</p></div></li>)}</ol>
        <div className="bar" aria-hidden="true"><i /></div>
      </div>
    </Stage>
  )
}

function Rainmaker() {
  const { rainmaker: R } = C
  return (
    <>
      <Stage id="rainmaker" className="rain" length={3.2}>
        <Frames name="rain" focus={[0.5, 0.5]} until={0.92} phone={{ focus: [0.5, 0.6], fit: 2.7, y: 1, sky: PHONE_SKY.rain }} label="Rain sweeps over the crowd and every white figure turns blue and gains a red tie" />
        <div className="wrap over"><Rise>{R.title}</Rise></div>
      </Stage>
      <section className="rain-b">
        <div className="wrap">
          <div><h3>The Rainmaker Development Programme</h3><p>{R.lead}</p><p className="goal">{R.goal}</p><Btn href="#contact" kind="light">Build my team of rainmakers</Btn></div>
          <Stagger as="ul" className="rows">{R.topics.map((t) => <li key={t}><span>{t}</span></li>)}</Stagger>
        </div>
      </section>
    </>
  )
}

function Solutions() {
  return (
    <section className="solutions wrap" id="solutions">
      <Rise>Your business challenge. Our capability-building response.</Rise>
      <div className="sol-g">
        <div><h3>We customise programmes for</h3><Stagger as="ul" className="big" each={0.04} y={30}>{C.solutions.map((s) => <li key={s}>{s}</li>)}</Stagger></div>
        <div><h3>Delivered as</h3><Stagger as="ul" className="chips" each={0.04} y={20}>{C.formats.map((s) => <li key={s}>{s}</li>)}</Stagger></div>
      </div>
    </section>
  )
}

export function Reasons() {
  return (
    <section className="reasons wrap">
      <Rise>Training that understands business</Rise>
      <Stagger className="reasons-g">{C.reasons.map(([t, d]) => <div key={t}><h3>{t}</h3><p>{d}</p></div>)}</Stagger>
    </section>
  )
}

export default function Home() {
  return <><Hero /><Difference /><Index /><Estate /><Network /><Corporate /><Individual /><Science /><Philosophy /><Method /><Rainmaker /><Solutions /><Trust /><Reach /><Founder /><Gallery /><Reasons /></>
}
