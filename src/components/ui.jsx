import { useEffect, useRef } from 'react'
import { Check } from 'lucide-react'
import * as m from 'framer-motion/m'

export const ease = [0.2, 0.8, 0.2, 1]

export function Reveal({ children, delay = 0, className }) {
  return (
    <m.div data-reveal className={className} initial={{ opacity: 0, y: 28 }} whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '0px 0px -8% 0px' }} transition={{ duration: 0.6, delay, ease }}>
      {children}
    </m.div>
  )
}

// Counts up to a real number. The final value is what gets prerendered.
export function Count({ to }) {
  const ref = useRef(null)
  useEffect(() => {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const el = ref.current
    let frame
    const run = () => {
      const start = performance.now()
      const step = (now) => {
        const t = Math.min(1, Math.max(0, (now - start) / 1500))
        el.textContent = Math.round(to * (1 - (1 - t) ** 4))
        if (t < 1) frame = requestAnimationFrame(step)
      }
      frame = requestAnimationFrame(step)
    }
    if (document.documentElement.classList.contains('intro')) addEventListener('introdone', run, { once: true })
    else run()
    return () => { cancelAnimationFrame(frame); removeEventListener('introdone', run); el.textContent = to }
  }, [to])
  return <span ref={ref} className="inline-block tabular-nums" style={{ minWidth: `${String(to).length}ch` }}>{to}</span>
}

export function Tick({ name, detail, checked, onChange, disabled }) {
  return (
    <button type="button" role="checkbox" aria-checked={checked} disabled={disabled} onClick={onChange}
      className="flex min-h-14 w-full items-center gap-4 py-2.5 text-left disabled:cursor-default disabled:opacity-60">
      <span className="box"><Check size={20} strokeWidth={3.5} /></span>
      <span className="min-w-0"><span className="name block font-semibold break-words">{name}</span>{detail && <span className="block text-[15px] leading-snug text-soft">{detail}</span>}</span>
    </button>
  )
}

export function Ring({ value, size = 150, label }) {
  return (
    <div className="relative shrink-0" style={{ width: size, height: size }} role="img" aria-label={`${value}% ${label}`}>
      <svg viewBox="0 0 120 120" className="size-full -rotate-90">
        <circle cx="60" cy="60" r="52" fill="none" stroke="#1a1e1a" strokeWidth="11" />
        <circle cx="60" cy="60" r="52" fill="none" stroke="#62c812" strokeWidth="11" pathLength="100" strokeDasharray={`${value} 100`} opacity={value ? 1 : 0} style={{ transition: 'stroke-dasharray .5s cubic-bezier(.2,.8,.2,1)' }} />
      </svg>
      <span className="display absolute inset-0 grid place-items-center" style={{ fontSize: size * 0.25 }}>{value}%</span>
    </div>
  )
}
