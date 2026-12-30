import { useEffect, useRef } from 'react'
import { calm, useStage } from './motion.jsx'

export const SEQ = { tower: [40, 1280, 800], network: [40, 1280, 800], nazariya: [60, 1280, 720], rain: [48, 1280, 720], door: [32, 1280, 800] }
const pad = (i) => String(i).padStart(2, '0') // each file holds four frames, two by two
const cache = {}

/**
 * Draws a rendered 3D sequence on a canvas.
 * Inside a <Stage> it follows the scroll; with `play` it runs once by itself.
 * focus: [x, y] point of the picture that must stay visible when it is cropped.
 * zoom: >1 enlarges on wide screens; phone: { focus, fit } overrides for portrait screens.
 */
export default function Frames({ name, focus = [0.5, 0.5], phone = {}, play = false, until = 1, label }) {
  const ref = useRef(null)
  const subs = useStage()
  useEffect(() => {
    const cv = ref.current, cx = cv.getContext('2d')
    const [n, w, h] = SEQ[name]
    const im = (cache[name] ||= Array(n / 4))
    let cur = calm() || (play && false) ? n - 1 : 0, target = cur, raf = 0, dead = false
    const near = (i) => { for (let d = 0; d < n; d++) for (const k of [i - d, i + d]) if (k >= 0 && k < n && im[k >> 2]?.ok) return k; return -1 }
    const draw = () => {
      const k = near(Math.round(cur)); if (k < 0) return
      const g = im[k >> 2], sw = g.naturalWidth / 2, sh = g.naturalHeight / 2
      const W = cv.width, H = cv.height, tall = W / H < 0.9
      const f = (tall && phone.focus) || focus
      let s = Math.max(W / w, H / h)
      if (tall && phone.fit) s = Math.max(W / w, Math.min((W / w) * phone.fit, (H * (phone.max || 0.72)) / h))
      const dw = w * s, dh = h * s
      const x = Math.min(0, Math.max(W - dw, W / 2 - f[0] * dw))
      let y = Math.min(0, Math.max(H - dh, H / 2 - f[1] * dh))
      if (dh < H) y = (H - dh) * (phone.y ?? 0.5)
      cx.clearRect(0, 0, W, H)
      cx.drawImage(g, (k & 1) * sw + 1, ((k >> 1) & 1) * sh + 1, sw - 2, sh - 2, x, y, dw, dh)
      if (dh < H) { // melt the picture into its own sky above and ground below
        const [up, down] = phone.sky || ['#d3dce6', '#d3dce6'], m = dh * 0.16
        const melt = (c, y0, y1, from, to) => { const k = cx.createLinearGradient(0, from, 0, to); k.addColorStop(0, c); k.addColorStop(1, c + '00'); cx.fillStyle = k; cx.fillRect(0, y0, W, y1 - y0) }
        if (y > 1) melt(up, 0, y + m, y + 1, y + m)
        if (y + dh < H - 1) melt(down, y + dh - m, H, y + dh - 1, y + dh - m)
      }
    }
    const tick = () => { raf = 0; cur += (target - cur) * 0.22; if (Math.abs(target - cur) < 0.05) cur = target; draw(); if (cur !== target) ask() }
    const ask = () => { if (!raf && !dead) raf = requestAnimationFrame(tick) }
    const go = (p) => { target = Math.min(1, p / until) * (n - 1); ask() }
    const size = () => { const r = cv.getBoundingClientRect(), d = Math.min(devicePixelRatio || 1, 2); cv.width = Math.max(1, Math.round(r.width * d)); cv.height = Math.max(1, Math.round(r.height * d)); draw() }
    const ro = new ResizeObserver(size); ro.observe(cv)
    const load = (i) => new Promise((res) => {
      if (im[i]) { if (im[i].ok) return res(); im[i].addEventListener('ready', () => { draw(); res() }); return }
      const g = (im[i] = new Image()); g.decoding = 'async'
      g.onload = async () => { try { await g.decode() } catch { /* draw anyway */ } g.ok = true; g.dispatchEvent(new Event('ready')); if (!dead) draw(); res() }
      g.onerror = () => { im[i] = undefined; res() }
      g.src = `media/${name}/${pad(i)}.webp`
    })
    let started = false, seen = false, full = false, t0
    const all = async () => {
      if (started) return; started = true
      await Promise.all([load(0), load(n / 4 - 1)])
      for (const step of [4, 2, 1]) await Promise.all(Array.from({ length: n / 4 }, (_, i) => i).filter((i) => i % step === 0).map(load))
      full = true; run()
    }
    const run = () => {
      if (!play || !seen || !full || dead || t0) return
      if (calm()) { cur = target = n - 1; draw(); return }
      t0 = performance.now(); const D = n * 48
      const step = (t) => { if (dead) return; const u = Math.min(1, (t - t0) / D), e = 1 - (1 - u) ** 2.4; cur = target = e * (n - 1); draw(); if (u < 1) requestAnimationFrame(step) }
      requestAnimationFrame(step)
    }
    const io = new IntersectionObserver((es) => { if (es.some((e) => e.isIntersecting)) { all() } }, { rootMargin: '180% 0px' }); io.observe(cv)
    const io2 = new IntersectionObserver((es) => { seen = es.some((e) => e.isIntersecting); run() }, { threshold: 0.3 }); io2.observe(cv)
    if (!play) subs?.add(go)
    return () => { dead = true; cancelAnimationFrame(raf); ro.disconnect(); io.disconnect(); io2.disconnect(); subs?.delete(go) }
  }, [name])
  return <canvas ref={ref} className="frames" role="img" aria-label={label} />
}

/** Seamless looping clip that only plays while on screen. */
export function Loop({ name, label, className = '', videoRef }) {
  const own = useRef(null), ref = videoRef || own
  useEffect(() => {
    const v = ref.current; v.muted = true
    if (calm()) return
    const io = new IntersectionObserver(([e]) => { e.isIntersecting ? v.play().catch(() => {}) : v.pause() }); io.observe(v)
    return () => io.disconnect()
  }, [])
  return <video ref={ref} className={'loop ' + className} src={`media/${name}.mp4`} poster={`media/${name}.webp`} muted loop playsInline preload="auto" aria-label={label} />
}
