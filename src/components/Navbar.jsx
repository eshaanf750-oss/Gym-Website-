import { useEffect, useState } from 'react'
import { AnimatePresence, domAnimation, LazyMotion, MotionConfig } from 'framer-motion'
import * as m from 'framer-motion/m'
import { Menu, X } from 'lucide-react'
import { loginOn } from '../config.js'
import { nav } from '../content.js'

export function Brand() {
  return (
    <a href="/" className="flex shrink-0 items-center gap-2" aria-label="BODYNEX home">
      <img src="/img/symbol-160.webp" width="160" height="86" alt="" className="h-11 w-auto" />
      <img src="/img/text-440.webp" width="440" height="59" alt="BODYNEX" className="h-[21px] w-auto sm:h-6" />
    </a>
  )
}

// The menu on its own, for the static pages.
export const Nav = () => <LazyMotion features={domAnimation}><MotionConfig reducedMotion="user"><a href="#main" className="absolute -top-20 left-4 z-[60] bg-neon px-4 py-2 font-bold text-night focus:top-3">Skip to content</a><Navbar /></MotionConfig></LazyMotion>

export default function Navbar() {
  const [open, setOpen] = useState(false)
  useEffect(() => {
    if (!open) return
    const onKey = (e) => e.key === 'Escape' && setOpen(false)
    addEventListener('keydown', onKey)
    return () => removeEventListener('keydown', onKey)
  }, [open])

  return (
    <header className="fixed inset-x-0 top-0 z-50 border-b border-white/10 bg-night/95">
      <div className="wrap flex h-[70px] items-center justify-between gap-4">
        <Brand />
        <nav aria-label="Main" className="hidden items-center gap-6 text-[15px] font-medium xl:flex">
          {nav.map(([label, href]) => (
            <a key={href} href={href} className="group relative py-2 text-soft transition-colors hover:text-chalk">
              {label}
              <span className="absolute inset-x-0 bottom-1 h-0.5 origin-left scale-x-0 bg-neon transition-transform duration-300 group-hover:scale-x-100" />
            </a>
          ))}
        </nav>
        <div className="flex items-center gap-3">
          {loginOn && <a href="/account/" className="hidden min-h-11 items-center px-2 font-semibold hover:text-neon sm:flex">Account</a>}
          <a href="/plan/" className="btn btn-neon !hidden !min-h-11 !px-5 sm:!inline-flex"><span>My plan</span></a>
          <button className="grid size-11 place-items-center xl:hidden" onClick={() => setOpen(!open)} aria-expanded={open} aria-controls="menu" aria-label={open ? 'Close menu' : 'Open menu'}>
            {open ? <X /> : <Menu />}
          </button>
        </div>
      </div>
      <span className="progress" aria-hidden="true" />
      <AnimatePresence>
        {open && (
          <m.nav id="menu" aria-label="Mobile" initial={{ opacity: 0, y: -12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -12 }} transition={{ duration: 0.2 }}
            className="wrap max-h-[calc(100dvh-70px)] overflow-y-auto border-t border-white/10 bg-night pb-6 xl:hidden">
            {[...nav, ...(loginOn ? [['Account', '/account/']] : []), ['My plan', '/plan/']].map(([label, href]) => (
              <a key={label} href={href} onClick={() => setOpen(false)} className={`display block border-b border-white/10 py-3 text-2xl ${label === 'My plan' ? 'text-neon' : ''}`}>{label}</a>
            ))}
          </m.nav>
        )}
      </AnimatePresence>
    </header>
  )
}
