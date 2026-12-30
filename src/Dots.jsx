import { useEffect, useRef } from 'react'
import { calm, useStage } from './motion.jsx'

// 420 people-as-dots rearrange themselves for each of the five training stages.
const N = 420, TAU = Math.PI * 2
const NAVY = [150, 172, 210], WHITE = [243, 245, 248], RED = [240, 70, 78], GOLD = [226, 184, 92]
const rnd = (i) => { const x = Math.sin(i * 127.1 + 3.7) * 43758.5453; return x - Math.floor(x) }
const shapes = [
  (i) => { // Diagnose: a full team grid with the gaps marked in red
    const c = i % 21, r = Math.floor(i / 21), gap = Math.hypot(c - 15, r - 6) < 2.700 || Math.hypot(c - 5, r - 13) < 2.300 || Math.hypot(c - 12, r - 17) < 1.500
    return [0.04 + c * 0.046, 0.05 + r * 0.047, gap ? 4.2 : 3, gap ? RED : NAVY]
  },
  (i) => { // Design: a roadmap with milestones
    const m = i % 7 === 0
    if (m) { const k = Math.floor(i / 7) % 5, a = (Math.floor(i / 35) / 12) * TAU, t = k / 4; return [0.1 + t * 0.8 + Math.cos(a) * 0.055, 0.5 - Math.sin(t * TAU) * 0.3 + Math.sin(a) * 0.055, 3.2, GOLD] }
    const t = (i / N); return [0.1 + t * 0.8, 0.5 - Math.sin(t * TAU) * 0.3 + (rnd(i) - 0.5) * 0.018, 2.2, WHITE]
  },
  (i) => { // Develop: knowledge expanding outwards from a core
    const a = i * 2.39996, r = Math.sqrt(i / N) * 0.46
    return [0.5 + Math.cos(a) * r, 0.5 + Math.sin(a) * r, 2 + (i / N) * 3, i < 60 ? GOLD : i < 190 ? WHITE : NAVY]
  },
  (i) => { // Deploy: teams at work around the room
    const g = i % 7, k = Math.floor(i / 7), n = 60, a = (k / n) * TAU, c = g === 6 ? [0.5, 0.5] : [0.5 + Math.cos((g / 6) * TAU - Math.PI / 2) * 0.34, 0.5 + Math.sin((g / 6) * TAU - Math.PI / 2) * 0.34]
    const r = k % 3 === 0 ? 0.045 : k % 3 === 1 ? 0.085 : 0.122
    return [c[0] + Math.cos(a) * r, c[1] + Math.sin(a) * r, 3, g === 6 ? GOLD : k % 3 === 0 ? RED : WHITE]
  },
  (i) => { // Measure: rising columns with a golden line across the top
    if (i >= 380) { const t = (i - 380) / 39; return [0.06 + t * 0.88, 0.7 - t ** 1.6 * 0.62, 4, GOLD] }
    const cols = 10, c = i % cols, k = Math.floor(i / cols), h = 0.2 + (c / 9) ** 1.6 * 0.62, max = Math.max(4, Math.round(h * 46)), row = k % max
    return [0.08 + (c / 9) * 0.84 + (k >= max ? 0.014 : 0) - 0.007, 0.95 - row * 0.0205, 3, c > 7 ? WHITE : NAVY]
  },
]
const mix = (a, b, t) => a + (b - a) * t

export default function Dots() {
  const ref = useRef(null), subs = useStage()
  useEffect(() => {
    const cv = ref.current, cx = cv.getContext('2d'); let p = 0, cur = 0, raf = 0, on = false
    const pts = Array.from({ length: N }, (_, i) => shapes.map((f) => f(i)))
    const draw = (time) => {
      raf = on ? requestAnimationFrame(draw) : 0
      cur += (p - cur) * 0.12
      const d = Math.min(devicePixelRatio || 1, 2), W = cv.width, H = cv.height, s = Math.min(W, H), ox = (W - s) / 2, oy = (H - s) / 2
      const v = Math.min(3.9999, cur * 5 - 0.5 < 0 ? 0 : cur * 5 - 0.5), a = Math.floor(v), f = v - a
      cx.clearRect(0, 0, W, H)
      for (let i = 0; i < N; i++) {
        const A = pts[i][a], B = pts[i][a + 1] || A, q = Math.min(1, Math.max(0, (f - 0.28 - rnd(i) * 0.2) / 0.5)), e = q * q * (3 - 2 * q), arc = Math.sin(e * Math.PI) * 0.09 * (rnd(i + 9) - 0.5)
        const w = calm() ? 0 : Math.sin(time / 900 + i) * 0.0016
        const x = mix(A[0], B[0], e) + arc, y = mix(A[1], B[1], e) + arc + w, r = mix(A[2], B[2], e) * d * (s / d / 560)
        cx.fillStyle = `rgb(${A[3].map((c, k) => mix(c, B[3][k], e) | 0)})`
        cx.beginPath(); cx.arc(ox + x * s, oy + y * s, Math.max(1, r), 0, TAU); cx.fill()
      }
    }
    const f = (x) => { p = x }
    subs?.add(f)
    const ro = new ResizeObserver(() => { const r = cv.getBoundingClientRect(), d = Math.min(devicePixelRatio || 1, 2); cv.width = r.width * d; cv.height = r.height * d; if (!on) draw(0) }); ro.observe(cv)
    const io = new IntersectionObserver(([e]) => { const w = on; on = e.isIntersecting; if (on && !w) raf = requestAnimationFrame(draw) }); io.observe(cv)
    return () => { on = false; cancelAnimationFrame(raf); ro.disconnect(); io.disconnect(); subs?.delete(f) }
  }, [])
  return <canvas ref={ref} className="dots" aria-hidden="true" />
}
