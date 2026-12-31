import { gsap, Rise, Stage, Stagger, useMotion } from './motion.jsx'
import Frames from './Frames.jsx'
import { Btn, Arrow } from './Chrome.jsx'
import * as C from './content.js'

const fmt = (n) => Math.round(n).toLocaleString('en-IN')
function Count({ n, plus }) {
  const ref = useMotion((el) => {
    if (n < 10) return // too small to count up to
    const o = { v: 0 }, t = el.firstChild
    gsap.to(o, { v: n, duration: 2.2, ease: 'power3.out', onUpdate: () => (t.textContent = fmt(o.v)), scrollTrigger: { trigger: el, start: 'top 90%' } })
  })
  return <b ref={ref}><span>{fmt(n)}</span>{plus}</b>
}

export function Founder({ full = false }) {
  return (
    <>
      <Stage id="founder" className="naz" length={3}>
        <Frames name="nazariya" focus={[0.5, 0.5]} until={0.8} phone={{ fit: 1.04, y: 0.55, sky: ['#e6eaed', '#eaecee'] }} label="Scattered blue and red fragments. As the viewpoint moves they line up and spell the word Nazariya." />
        <div className="wrap over"><Rise>Change your nazariya. Change your life.</Rise><p>Nazariya means perspective. Nothing here moves except where you stand.</p></div>
      </Stage>
      <section className="founder">
        <div className="wrap">
          <Stagger className="np" y={36} each={0.15}>
            <img src="media/nazariya-purush-logo.webp" alt="Nazariya Purush logo" width="622" height="432" />
            <blockquote lang="hi"><span className="ph">“अपना <b>नज़रिया</b> बदलें,</span> <span className="ph"><b>अच्छा</b> बोलें,</span> <span className="ph"><b>अच्छा</b> सुनें,</span> <span className="ph"><b>अच्छा</b> देखें”<sup>©</sup></span></blockquote>
          </Stagger>
        </div>
        <div className="wrap founder-g">
          <div className="founder-h">
            {C.FOUNDER_PHOTO && <img src={C.FOUNDER_PHOTO} alt="Dr. Satya Prakash Gupta" />}
            <h2>Dr. Satya Prakash Gupta</h2>
            <p>Founder and CMD. Known as Nazariya Purush. International trainer, motivational speaker and real estate sales expert.</p>
            <Btn href="#contact">Invite Dr. Gupta</Btn>
          </div>
          <div className="founder-b">{C.founderBio.map((t) => <p key={t}>{t}</p>)}{full && <ul>{C.founderMore.map((t) => <li key={t}>{t}</li>)}</ul>}{!full && <a className="link" href="#about">More about the founder <Arrow /></a>}</div>
        </div>
        <div className="wrap"><dl className="proof">{C.proof.map(([n, p, l], i) => <div key={i}><dt>{l}</dt><dd><Count n={n} plus={p} /></dd></div>)}</dl>
          <Stagger as="ul" className="awards">{C.awards.map(([y, t]) => <li key={y}><b>{y}</b><span>{t}</span></li>)}</Stagger>
          <p className="fine">Figures and awards as presented in Dr. Gupta’s professional profile.</p></div>
      </section>
    </>
  )
}

export default function About() {
  return (
    <>
      <section className="about-h wrap"><Rise as="h1" now>An institute business owners hire to upgrade their people and their sales.</Rise><p>We transform sales capability into business growth. A company does not grow merely by hiring more salespeople. It grows when its people know how to create opportunities, understand customers, communicate value, negotiate confidently and close high-value deals.</p></section>
      <Founder full />
      <section className="mission"><div className="wrap">
        <div className="mv"><div><h2>Our mission</h2><p>{C.mission}</p></div><div><h2>Our vision</h2><p>{C.vision}</p></div></div>
        <Stagger className="vals">{C.values.map(([t, d]) => <div key={t}><h3>{t}</h3><p>{d}</p></div>)}</Stagger>
      </div></section>
      <section className="eco wrap"><Rise>Three platforms. One vision of amazing success.</Rise>
        <Stagger className="eco-l">{C.ecosystem.map(([n, d, u]) => <a key={n} href={'https://' + u}><h3>{n}</h3><p>{d}</p><span>{u}</span></a>)}</Stagger></section>
    </>
  )
}
