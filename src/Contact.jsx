import { useEffect, useRef, useState } from 'react'
import { Rise } from './motion.jsx'
import { Arrow } from './Chrome.jsx'
import { PHONE, PHONE_LINK, WHATSAPP, EMAIL } from './content.js'

const KEY = 'asti-enquiry'
const industries = ['Real estate', 'Direct selling', 'Corporate / B2B', 'Individual coaching', 'Other']
const sizes = ['Just me', '2 to 10', '11 to 50', '51 to 200', 'More than 200']
const needs = ['Corporate sales audit', 'Real estate sales workshop', 'Direct selling leadership convention', 'Rainmaker Development Programme', 'Founder strategy session', 'Something else']
const blank = { name: '', company: '', role: '', phone: '', email: '', industry: '', size: '', need: '', challenge: '' }
const labels = { name: 'Name', company: 'Company', role: 'Designation', phone: 'Phone', email: 'Email', industry: 'Industry', size: 'Team size', need: 'Training requirement', challenge: 'Business challenge' }

export default function Contact({ industry }) {
  const [f, setF] = useState(() => { try { const d = { ...blank, ...JSON.parse(localStorage.getItem(KEY)) }; return { ...d, industry: industries.includes(d.industry) ? d.industry : '', need: needs.includes(d.need) ? d.need : '' } } catch { return blank } })
  const [err, setErr] = useState({}), [ready, setReady] = useState(false), [copied, setCopied] = useState('')
  const done = useRef(null)
  useEffect(() => { try { localStorage.setItem(KEY, JSON.stringify(f)) } catch { /* private mode */ } }, [f])
  useEffect(() => { if (industry) setF((x) => ({ ...x, industry: x.industry || industry })) }, [industry])
  useEffect(() => { if (ready) done.current?.focus() }, [ready])
  const set = (k) => (e) => { setF({ ...f, [k]: e.target.value }); setErr({ ...err, [k]: '' }) }
  const text = 'Enquiry for Amazing Success Training Institute\n\n' + Object.keys(blank).filter((k) => f[k].trim()).map((k) => `${labels[k]}: ${f[k].trim()}`).join('\n')
  // To collect enquiries on a server instead, POST `f` to your own endpoint here.
  const submit = (e) => {
    e.preventDefault()
    const x = {}
    if (!f.name.trim()) x.name = 'Please enter your name.'
    if (f.phone.replace(/\D/g, '').length < 10) x.phone = 'Please enter a phone number with at least 10 digits.'
    if (f.email && !/^\S+@\S+\.\S+$/.test(f.email)) x.email = 'Please check the email address.'
    setErr(x)
    const first = Object.keys(x)[0]
    if (first) document.getElementById('f-' + first)?.focus(); else setReady(true)
  }
  const copy = async () => { try { await navigator.clipboard.writeText(text); setCopied('Copied') } catch { setCopied('Select the text above to copy it') } }
  const input = (k, props = {}) => (
    <label className="field" htmlFor={'f-' + k}><span>{labels[k]}</span>
      <input id={'f-' + k} value={f[k]} onChange={set(k)} aria-invalid={!!err[k]} aria-describedby={err[k] ? 'e-' + k : undefined} {...props} />{err[k] && <em id={'e-' + k}>{err[k]}</em>}</label>)
  const select = (k, o) => (
    <label className="field" htmlFor={'f-' + k}><span>{labels[k]}</span><select id={'f-' + k} value={f[k]} onChange={set(k)}><option value="">Choose</option>{o.map((x) => <option key={x}>{x}</option>)}</select></label>)
  return (
    <section className="contact" id="contact">
      <div className="wrap contact-g">
        <div className="contact-l">
          <Rise>Let’s discuss how we can transform your sales performance</Rise>
          <p>Your competitors may have similar products and similar budgets. But what if your people could communicate better, influence more intelligently and close more confidently?</p>
          <a className="call" href={PHONE_LINK}>{PHONE}</a>{EMAIL && <a className="call" href={'mailto:' + EMAIL}>{EMAIL}</a>}
        </div>
        {ready ? (
          <div className="panel ready" ref={done} tabIndex={-1}><h3>Your enquiry is ready to send</h3><pre>{text}</pre>
            <a className="btn" href={`https://wa.me/${WHATSAPP}?text=${encodeURIComponent(text)}`} target="_blank" rel="noopener noreferrer"><span>Send on WhatsApp</span><Arrow /></a>
            <button className="btn ghost" type="button" onClick={copy}><span aria-live="polite">{copied || 'Copy the message'}</span></button>
            <button className="link" type="button" onClick={() => setReady(false)}>Change my answers</button></div>
        ) : (
          <form className="panel" onSubmit={submit} noValidate><h3>Tell us what you want to transform</h3>
            <div className="fields">
              {input('name', { autoComplete: 'name' })}{input('phone', { type: 'tel', autoComplete: 'tel', inputMode: 'tel' })}
              {input('company', { autoComplete: 'organization' })}{input('role', { autoComplete: 'organization-title' })}
              {input('email', { type: 'email', autoComplete: 'email' })}{select('industry', industries)}{select('size', sizes)}{select('need', needs)}
              <label className="field full" htmlFor="f-challenge"><span>{labels.challenge}</span><textarea id="f-challenge" rows="3" value={f.challenge} onChange={set('challenge')} /></label>
            </div>
            <button className="btn" type="submit"><span>Request a callback</span><Arrow /></button></form>
        )}
      </div>
    </section>
  )
}
