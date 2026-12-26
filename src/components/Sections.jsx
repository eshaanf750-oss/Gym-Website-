import { useState } from 'react'
import * as m from 'framer-motion/m'
import { ArrowRight, Plus } from 'lucide-react'
import { contactEmail, loginOn } from '../config.js'
import { faqs, nav, workouts } from '../content.js'
import { phases } from '../plan.js'
import { Brand } from './Navbar.jsx'
import { ease, Reveal, Ring, Tick } from './ui.jsx'

const steps = [['Make your plan', 'Goal, level, gym or home, training days. Add your own goals too.'], ['Tick every day', 'Exercises, meals, water, sleep. One tap each.'], ['Fill the board', 'Six phases, 180 squares. Watch them turn green.']]

const demo = [['Chest and shoulders', '5 exercises'], ['Breakfast', 'Eggs, roti and fruit'], ['8 glasses of water', ''], ['20-minute walk', ''], ['Slept 7 hours', '']]

function DemoList() {
  const [done, setDone] = useState([0, 1])
  return (
    <div className="cut bg-night p-6">
      <div className="flex items-center justify-between gap-4">
        <div><h3 className="display text-3xl">Today</h3><p className="text-[15px] text-soft">Example list. Tap to tick.</p></div>
        <Ring value={done.length * 20} size={88} label="of the example list ticked" />
      </div>
      <div className="mt-3 divide-y divide-steel">
        {demo.map(([n, d], i) => <Tick key={n} name={n} detail={d} checked={done.includes(i)} onChange={() => setDone(done.includes(i) ? done.filter((x) => x !== i) : [...done, i])} />)}
      </div>
    </div>
  )
}

export function Board() {
  return (
    <section id="about" className="relative overflow-hidden bg-[radial-gradient(60%_80%_at_80%_50%,#0a1e05,#000000_75%)] py-20 lg:py-28">
      <div className="wrap">
        <Reveal><h2 className="silver pad pb-1">180 days. One tick at a time.</h2></Reveal>
        <ol className="mt-8 grid gap-6 md:grid-cols-3 md:gap-10">
          {steps.map(([t, d], i) => <li key={t}><Reveal delay={i * 0.08}><h3 className="text-2xl text-neon">{t}</h3><p className="mt-1 text-lg text-[#dde2da]">{d}</p></Reveal></li>)}
        </ol>
        <div className="mt-12 grid items-center gap-10 lg:grid-cols-[390px_1fr] lg:gap-16">
        <DemoList />
        <div className="space-y-3">
          {phases.map((p, r) => (
            <m.div key={p.name} initial="off" whileInView="on" viewport={{ once: true, amount: 0.4 }} transition={{ staggerChildren: 0.018, delayChildren: r * 0.12 }}>
              <div className="mb-1.5 flex justify-between text-[15px]"><strong>{p.name}</strong><span className="text-soft">Days {r * 30 + 1}–{r * 30 + 30}</span></div>
              <div className="grid grid-cols-[repeat(15,minmax(0,1fr))] gap-1 sm:grid-cols-[repeat(30,minmax(0,1fr))]" aria-hidden="true">
                {Array.from({ length: 30 }, (_, i) => {
                  const d = r * 30 + i + 1
                  const c = d > 74 ? '#2a302a' : d % 13 === 0 ? '#254d0d' : d % 5 === 0 ? '#458c12' : '#62c812'
                  return <m.span key={d} className="aspect-square" style={{ background: c }} variants={{ off: { opacity: 0.15, scale: 0.4 }, on: { opacity: 1, scale: 1, transition: { duration: 0.3, ease } } }} />
                })}
              </div>
            </m.div>
          ))}
          <p className="text-[15px] text-soft">Example progress on day 74. Brighter squares mean more ticks that day.</p>
        </div>
        </div>
      </div>
    </section>
  )
}

const people = [['man', 'men', 'Men', 'Bodybuilder from behind in a double biceps pose'], ['woman', 'women', 'Women', 'Female lifter from behind with a barbell across her strong back']]

export function Programs() {
  return (
    <section id="programs" className="grid gap-1 overflow-hidden lg:grid-cols-2">
      <h2 className="sr-only">Programs for men and women</h2>
      {people.map(([who, img, t, alt], i) => (
        <m.a key={who} data-reveal initial={{ opacity: 0, x: i ? 90 : -90 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true, amount: 0.15 }} transition={{ duration: 0.9, ease }} href={`/plan/?for=${who}`} className="group relative isolate flex min-h-[500px] flex-col justify-end overflow-hidden p-7 sm:p-12 lg:min-h-[640px]">
          <m.div data-reveal className="absolute inset-0 -z-20" initial={{ scale: 1.2 }} whileInView={{ scale: 1 }} viewport={{ once: true, amount: 0.15 }} transition={{ duration: 1.6, ease }}><img src={`/img/${img}.webp`} width="1100" height="1100" alt={alt} loading="lazy" className="size-full object-cover transition-transform duration-700 group-hover:scale-105" /></m.div>
          <div className="absolute inset-0 -z-10 bg-linear-to-t from-night via-night/20 via-55% to-transparent" />
          <div className="absolute inset-0 -z-10 bg-linear-to-t from-[#3c910acc] to-transparent to-50% opacity-0 transition-opacity duration-500 group-hover:opacity-100" />
          <h3 className="display silver pad text-7xl sm:text-8xl">{t}</h3>
          <p className="mt-2 max-w-[40ch] text-lg">Strength, stamina and confidence, at your level, in the gym or at home.</p>
          <span className="mt-5 flex items-center gap-2 text-lg font-bold text-neon">Make my plan <ArrowRight className="transition-transform group-hover:translate-x-2" /></span>
        </m.a>
      ))}
    </section>
  )
}

export function Faq() {
  return (
    <section id="faq" className="py-20 lg:py-28">
      <div className="wrap grid gap-8 lg:grid-cols-[1fr_1.7fr] lg:gap-16">
        <h2 className="silver pad self-start pb-1">Good to know</h2>
        <div className="divide-y divide-steel border-y border-steel">
          {faqs.map(([q, a]) => (
            <details key={q}>
              <summary className="flex items-center justify-between gap-4 py-5 hover:text-neon"><h3 className="text-xl">{q}</h3><Plus className="plus shrink-0 text-neon" aria-hidden="true" /></summary>
              <p className="max-w-[64ch] pb-6 text-soft">{a}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  )
}

export function Finish() {
  const [seen, setSeen] = useState(false) // the shine needs the large logo file, so it waits until the logo is on screen
  return (
    <section className="bg-[radial-gradient(60%_80%_at_50%_45%,#0b2205,#000000)] py-16 text-center lg:py-24">
      <Reveal className="wrap">
        <m.div data-reveal onViewportEnter={() => setSeen(true)} className={`relative mx-auto max-w-[820px] ${seen ? 'logo-shine' : ''}`} initial={{ scale: 0.8 }} whileInView={{ scale: 1 }} viewport={{ once: true }} transition={{ duration: 1, ease }}><img src="/img/logo-full.webp" width="1200" height="675" alt="BODYNEX. Transform your body. Elevate your life." loading="lazy" className="w-full" /></m.div>
        <a href="/plan/" className="btn btn-neon mt-8 !min-h-14 text-lg"><span>Start day one</span><ArrowRight size={20} /></a>
      </Reveal>
    </section>
  )
}

export function Footer() {
  return (
    <footer className="border-t border-steel py-10">
      <div className="wrap flex flex-wrap items-center justify-between gap-6"><Brand />
        <nav aria-label="Footer" className="flex flex-wrap gap-x-6">{[...nav.slice(1), ['My plan', '/plan/'], ...(loginOn ? [['My account', '/account/']] : []), ...(contactEmail ? [['Contact', '/contact/']] : []), ['Privacy', '/privacy/']].map(([l, h]) => <a key={l} href={h} className="py-2 text-soft hover:text-neon">{l}</a>)}</nav>
      </div>
      <nav aria-label="Exercise guides" className="wrap mt-6 flex flex-wrap gap-x-6 border-t border-steel pt-5">{[['All exercises', ''], ...workouts.map((w) => [`${w.noun} exercises`, `${w.key}/`])].map(([l, k]) => <a key={l} href={`/exercises/${k}`} className="py-2 text-[15px] text-soft hover:text-neon">{l}</a>)}</nav>
      <p className="wrap mt-6 text-[15px] text-soft">General fitness education, not medical advice. Speak to a qualified professional about injuries, health conditions or pregnancy before you start. © {new Date().getFullYear()} BODYNEX</p>
    </footer>
  )
}
