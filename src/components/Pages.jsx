import { ArrowRight, ChevronRight, Plus, ShieldCheck } from 'lucide-react'
import { contactEmail, loginOn } from '../config.js'
import { workouts } from '../content.js'
import { dose, groups, info } from '../exercises.js'
import { guides } from '../guides.js'
import Photo from './Photo.jsx'

// These pages are built ahead of time, so the steps never reach the browser as a bundle.
const steps = import.meta.glob('../steps/*.json', { import: 'default', eager: true })

const glow = 'bg-[radial-gradient(70%_560px_at_75%_0,#0b2205,transparent)]'

function Trail({ list }) {
  return (
    <nav aria-label="Breadcrumb"><ol className="flex flex-wrap items-center gap-1 text-[15px] text-soft">
      {list.map(([name, href], i) => <li key={name} className="flex items-center gap-1">{i > 0 && <ChevronRight size={16} aria-hidden="true" />}{href ? <a href={href} className="py-2 hover:text-neon">{name}</a> : <span aria-current="page">{name}</span>}</li>)}
    </ol></nav>
  )
}

function Tile({ w, small }) {
  return (
    <a href={`/exercises/${w.key}/`} className="group relative block aspect-[4/5] overflow-hidden">
      <img src={`/img/w-${w.key}.webp`} width="640" height="800" alt="" loading="lazy" className="size-full object-cover transition duration-500 group-hover:scale-105" />
      <span className="absolute inset-0 bg-linear-to-t from-night to-transparent to-50%" />
      <span className="absolute inset-0 border-3 border-transparent transition-colors group-hover:border-neon" />
      <span className={`display absolute bottom-3 ${small ? 'left-2 text-[15px] sm:left-4 sm:text-2xl' : 'left-4 text-2xl lg:text-3xl'}`}>{w.name}</span>
    </a>
  )
}

function Start() {
  return (
    <section className="bg-[radial-gradient(60%_80%_at_50%_45%,#0b2205,#000000)] py-16 text-center lg:py-24">
      <div className="wrap"><h2 className="silver pad pb-1">Put it in your 6-month plan</h2>
        <p className="mx-auto mt-3 max-w-[48ch] text-lg text-[#dde2da]">Choose your goal and training days. BODYNEX builds 180 days that you tick off one by one.</p>
        <a href="/plan/" className="btn btn-neon mt-7 !min-h-14 text-lg"><span>Make my 6-month plan</span><ArrowRight size={20} /></a></div>
    </section>
  )
}

export function GuideIndex() {
  return (
    <>
      <section className={`${glow} pt-28 pb-20`}><div className="wrap">
        <Trail list={[['Home', '/'], ['Exercises']]} />
        <h1 className="silver pad mt-3 pb-1 text-[clamp(36px,6vw,72px)]">Exercises for every muscle</h1>
        <p className="mt-4 max-w-[60ch] text-xl text-[#dde2da]">Open a muscle to see how it works, the best moves for the gym and for home, and the mistakes to avoid.</p>
        <div className="mt-10 grid grid-cols-2 gap-2 sm:grid-cols-3 sm:gap-3 lg:grid-cols-5">{workouts.map((w) => <Tile key={w.key} w={w} />)}</div>
      </div></section>
      <Start />
    </>
  )
}

function Move({ id, group, place, open }) {
  const [name, kit] = info[id]
  const list = <ol className="mt-3 max-w-[70ch] list-decimal space-y-2 pl-5 text-[#dde2da] marker:font-bold marker:text-neon">{steps[`../steps/${group}.json`][id].map((s, i) => <li key={i}>{s}</li>)}</ol>
  return (
    <li className="grid gap-5 border-t border-steel py-8 md:grid-cols-[minmax(0,460px)_1fr] md:gap-8">
      <div className="self-start"><Photo id={id} name={name} /></div>
      <div>
        <h3 className="text-2xl">{name}</h3>
        <p className="mt-1 font-semibold text-neon">{dose(group, place, id)}</p>
        <p className="text-[15px] text-soft">Equipment: {place === 'home' && kit === 'Dumbbells' ? 'dumbbells or bottles' : kit.toLowerCase()}</p>
        {open ? list : <details><summary className="flex min-h-11 items-center gap-2 font-semibold hover:text-neon">How to do it<Plus size={20} className="plus text-neon" aria-hidden="true" /></summary>{list}</details>}
      </div>
    </li>
  )
}

const places = [['gym', 'at the gym'], ['home', 'at home']]
const List = ({ title, items }) => <div><h2 className="!text-3xl">{title}</h2><ul className="mt-4 list-disc space-y-2 pl-5 text-[#dde2da] marker:text-neon">{items.map((t) => <li key={t}>{t}</li>)}</ul></div>

export function GuidePage({ w }) {
  const g = guides[w.key]
  return (
    <>
      <section className={`${glow} pt-28 pb-14`}><div className="wrap grid items-center gap-10 lg:grid-cols-[1.5fr_1fr]">
        <div>
          <Trail list={[['Home', '/'], ['Exercises', '/exercises/'], [w.name]]} />
          <h1 className="silver pad mt-3 pb-1 text-[clamp(36px,6vw,72px)]">{w.noun} exercises</h1>
          <p className="mt-5 max-w-[58ch] text-xl text-[#dde2da]">{g.intro}</p>
          <div className="mt-7 flex flex-wrap gap-3">{places.map(([p, t]) => <a key={p} href={`#${p}`} className="chip flex items-center !px-6 text-lg">{groups[w.key][p].length} {t}</a>)}</div>
        </div>
        <img src={`/img/w-${w.key}.webp`} width="640" height="800" alt={`${w.noun} training`} fetchPriority="high" className="cut hidden aspect-[4/5] w-full max-w-[380px] justify-self-end object-cover lg:block" />
      </div></section>
      <section className="wrap grid gap-10 pb-16 md:grid-cols-3">
        <List title="What it trains" items={g.works} /><List title="Do this" items={g.tips} /><List title="Avoid this" items={g.mistakes} />
      </section>
      <p className="wrap flex gap-3 pb-16"><ShieldCheck className="mt-0.5 shrink-0 text-neon" aria-hidden="true" /><span><strong>Stay safe:</strong> {w.safe}</span></p>
      {places.map(([p, t]) => (
        <section key={p} id={p} className="wrap pb-16">
          <h2 className="silver pad pb-5">{w.noun} exercises {t}</h2>
          <ol>{groups[w.key][p].map((id, n) => <Move key={id} open={n < 6} id={id} group={w.key} place={p} />)}</ol>
        </section>
      ))}
      <section className="wrap pb-20"><h2 className="silver pad pb-5">Common questions</h2>
        <dl className="max-w-[70ch] divide-y divide-steel border-y border-steel">{g.faqs.map(([q, a]) => <div key={q} className="py-5"><dt className="text-xl font-bold">{q}</dt><dd className="mt-2 text-[#dde2da]">{a}</dd></div>)}</dl>
      </section>
      <section className="wrap pb-20"><h2 className="silver pad pb-5">Train these next</h2>
        <div className="grid grid-cols-3 gap-2 sm:gap-3 lg:max-w-[760px]">{g.related.map((k) => <Tile key={k} small w={workouts.find((x) => x.key === k)} />)}</div>
      </section>
      <Start />
    </>
  )
}

const Part = ({ title, children }) => <section className="mt-10"><h2 className="!text-3xl">{title}</h2><div className="mt-3 space-y-3 text-[#dde2da]">{children}</div></section>

export function Privacy() {
  return (
    <div className={`${glow} pt-28 pb-24`}><div className="wrap"><div className="max-w-[70ch]">
      <h1 className="silver pad pb-1 text-[clamp(36px,6vw,64px)]">Privacy policy</h1>
      <p className="mt-3 text-soft">Last updated 20 December 2026</p>
      <p className="mt-6 text-xl">{loginOn ? 'You can use BODYNEX without an account. Your plan then stays in your own browser. If you log in, a copy is kept in your account so you can open it on another device.' : 'Your plan stays in your own browser. BODYNEX has no accounts, so we never receive it.'}</p>
      <Part title="What is saved in your browser">
        <p>When you make a plan, your browser saves the name you typed, your age group, goal, level, training place and days, your habits, your daily ticks, water, mood and notes. It also remembers that you have seen the logo intro.</p>
        <p>You can remove your plan at any time with "Delete plan" on the plan page, or by clearing your browser data.</p>
      </Part>
      {loginOn && <Part title="If you log in with Google">
        <p>Google tells us your email address, your name and your profile picture. We never see your Google password. We store these details with your plan, using Supabase as our database and login provider.</p>
        <p>Your plan is only readable by your own account and by the people who run the BODYNEX database. Some of it, such as mood and notes, may be personal. Do not write medical details in your notes.</p>
        <p>"Delete account" on the account page removes your login and your saved plan from our database. Copies in routine backups can remain for a short time.</p>
      </Part>}
      <Part title="Cookies, ads and tracking"><p>BODYNEX does not show ads, does not use tracking cookies and does not sell personal data.</p></Part>
      <Part title="Hosting"><p>Like any website, our hosting provider can process technical details such as your IP address and browser type to deliver pages and keep the service secure.</p></Part>
      <Part title="Children"><p>BODYNEX is not meant for children under 13. Younger teenagers should use it with a parent or guardian.</p></Part>
      <Part title="Changes"><p>If this policy changes, the new version will appear on this page with a new date.</p></Part>
      {contactEmail && <Part title="Questions"><p>Write to us through the <a href="/contact/" className="text-neon underline">contact page</a>.</p></Part>}
    </div></div></div>
  )
}

export function Contact() {
  return (
    <div className={`${glow} min-h-[70vh] pt-28 pb-24`}><div className="wrap">
      <h1 className="silver pad pb-1 text-[clamp(36px,6vw,72px)]">Contact BODYNEX</h1>
      <p className="mt-4 max-w-[54ch] text-xl text-[#dde2da]">Found a problem, have a question or want to suggest an exercise? Send an email.</p>
      <a href={`mailto:${contactEmail}`} className="btn btn-neon mt-8 !min-h-14 text-lg"><span className="break-all">{contactEmail}</span></a>
      <p className="mt-8 max-w-[54ch] text-soft">We cannot give medical advice by email. For pain, injuries or health conditions, speak to a doctor.</p>
    </div></div>
  )
}
