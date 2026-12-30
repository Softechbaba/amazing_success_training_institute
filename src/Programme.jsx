import { Rise, Stagger } from './motion.jsx'
import Frames, { Loop } from './Frames.jsx'
import { Arrow, Btn } from './Chrome.jsx'
import { programmes } from './content.js'
import { Reasons } from './Home.jsx'

const focus = { tower: [0.67, 0.5], network: [0.6, 0.5], door: [0.64, 0.5] }
export default function Programme({ p }) {
  const i = programmes.indexOf(p), next = programmes[(i + 1) % programmes.length]
  return (
    <>
      <section className={'p-hero ' + p.media}>
        <div className="p-scene">{p.media === 'turbine' ? <Loop name="turbine" label="A jet engine with navy blades and a golden core, turning" /> : <Frames name={p.media} play focus={[0.5, 0.5]} phone={{ focus: focus[p.media] }} label="" />}</div>
        <div className="wrap"><Rise as="h1" now>{p.title}</Rise><p>{p.lead}</p><Btn href="#contact">{p.cta}</Btn></div>
      </section>
      <section className="p-body wrap">
        <div><h2>What the programme covers</h2>{p.body && <p>{p.body}</p>}<div className="who"><h3>Who it is for</h3><p>{p.who}</p></div></div>
        <Stagger as="ul" className="rows" each={0.04}>{p.topics.map((t) => <li key={t}><span>{t}</span></li>)}</Stagger>
      </section>
      <Reasons />
      <a className="next" href={'#' + next.slug}><img src={`media/thumb-${next.media}.webp`} alt="" loading="lazy" /><span className="wrap"><small>Next programme</small><b>{next.name}</b><Arrow /></span></a>
    </>
  )
}
