import { useRef, useState } from 'react'
import { AnimatePresence } from 'framer-motion'
import * as m from 'framer-motion/m'
import { ArrowRight, Dumbbell, House, Plus, ShieldCheck } from 'lucide-react'
import { workouts } from '../content.js'
import { dose, groups, info, total } from '../exercises.js'
import Photo from './Photo.jsx'
import { ease, Reveal } from './ui.jsx'

const stepFiles = import.meta.glob('../steps/*.json', { import: 'default' })
const PAGE = 12
const places = [['gym', 'Gym', Dumbbell], ['home', 'Home', House]]
function Card({ id, group, place, index }) {
  const [steps, setSteps] = useState(null)
  const [name, kit] = info[id]
  const load = () => steps || stepFiles[`../steps/${group}.json`]().then((x) => setSteps(x[id])).catch(() => setSteps(['The steps could not load. Check your connection and reload the page.']))
  return (
    <m.li initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.35, delay: (index % PAGE) * 0.04, ease }} className="group border border-[#25301f] bg-night transition-colors hover:border-neon">
      <div className="relative">
        <Photo id={id} name={name} />
        <span className="absolute top-3 left-3 bg-night/85 px-2.5 py-0.5 text-[15px] font-semibold">{place === 'home' && kit === 'Dumbbells' ? 'Dumbbells or bottles' : kit}</span>
      </div>
      <div className="p-4 pb-1">
        <h4 className="text-xl leading-tight font-bold">{name}</h4>
        <p className="mt-1 text-neon">{dose(group, place, id)}</p>
      </div>
      <details onToggle={(e) => e.currentTarget.open && load()}>
        <summary className="flex min-h-12 items-center justify-between px-4 font-semibold text-soft hover:text-chalk">How to do it<Plus size={20} className="plus text-neon" aria-hidden="true" /></summary>
        <ol className="list-decimal space-y-2 pr-4 pb-5 pl-9 text-[15px] leading-relaxed text-[#dde2da] marker:font-bold marker:text-neon">
          {(steps || ['Loading']).map((s, i) => <li key={i}>{s}</li>)}
        </ol>
      </details>
    </m.li>
  )
}

export default function Exercises() {
  const [i, setI] = useState(0)
  const [place, setPlace] = useState('gym')
  const [shown, setShown] = useState(PAGE)
  const panel = useRef(null)
  const w = workouts[i]
  const list = groups[w.key][place]
  const open = (j) => {
    setI(j)
    setShown(PAGE)
    panel.current.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'start' })
  }
  return (
    <section id="workouts" className="py-20 lg:py-28">
      <div className="wrap">
        <Reveal><h2 className="silver pad pb-1">What are you training today?</h2><p className="mt-3 text-lg text-soft">{total} exercises with photos. Tap a muscle to see its moves for the gym or for home.</p></Reveal>
        <div className="mt-9 grid grid-cols-2 gap-2 sm:grid-cols-5 sm:gap-3" role="group" aria-label="Muscle groups">
          {workouts.map((x, j) => (
            <m.button key={x.key} data-reveal initial={{ opacity: 0, y: 50 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: '0px 0px -5% 0px' }} transition={{ duration: 0.6, delay: (j % 5) * 0.07, ease }} aria-pressed={i === j} onClick={() => open(j)} className="group relative aspect-[4/5] overflow-hidden text-left">
              <img src={`/img/w-${x.key}.webp`} width="640" height="800" alt="" loading="lazy" className={`size-full object-cover transition duration-500 group-hover:scale-105 ${i === j ? '' : ''}`} />
              <span className="absolute inset-0 bg-linear-to-t from-night to-transparent to-50%" />
              <span className={`absolute inset-0 border-3 transition-colors ${i === j ? 'border-neon' : 'border-transparent group-hover:border-white/40'}`} />
              <span className={`display absolute bottom-3 left-4 text-2xl lg:text-3xl ${i === j ? 'text-neon' : ''}`}>{x.name}</span>
            </m.button>
          ))}
        </div>

        <div ref={panel} className="mt-3 scroll-mt-20 border border-[#34621a] bg-[radial-gradient(80%_700px_at_70%_0,#12330a,#050805)] p-4 sm:p-8">
          <div className="flex flex-wrap items-center justify-between gap-5">
            <h3 className="display text-4xl sm:text-5xl" aria-live="polite">{w.name} <span className="text-neon">{list.length} {place} exercises</span></h3>
            <div className="flex" role="group" aria-label="Where you train">
              {places.map(([k, t, Icon]) => <button key={k} aria-pressed={place === k} onClick={() => { setPlace(k); setShown(PAGE) }} className="chip flex !min-h-14 items-center gap-2.5 !px-7 text-xl"><Icon size={22} aria-hidden="true" />{t}</button>)}
            </div>
          </div>
          <AnimatePresence mode="wait" initial={false}>
            <m.ul key={w.key + place} exit={{ opacity: 0, transition: { duration: 0.12 } }} className="mt-7 grid items-start gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {list.slice(0, shown).map((id, n) => <Card key={id} id={id} group={w.key} place={place} index={n} />)}
            </m.ul>
          </AnimatePresence>
          {list.length > shown && <button onClick={() => setShown(shown + PAGE)} className="chip mt-6 !min-h-14 w-full text-lg">Show more ({list.length - shown} left)</button>}
          <p className="mt-7 flex gap-3"><ShieldCheck className="mt-0.5 shrink-0 text-neon" aria-hidden="true" /><span><strong>Stay safe:</strong> {w.safe}</span></p>
          <a href={`/exercises/${w.key}/`} className="mt-5 inline-flex min-h-11 items-center gap-2 text-lg font-bold text-neon hover:underline">Read the full {w.noun.toLowerCase()} guide <ArrowRight size={20} aria-hidden="true" /></a>
        </div>
      </div>
    </section>
  )
}
