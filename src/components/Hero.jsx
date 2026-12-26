import { ArrowRight, CalendarCheck, Dumbbell, ShieldCheck, Trophy, Users } from 'lucide-react'
import { info } from '../exercises.js'
import { Count } from './ui.jsx'

const total = Object.keys(info).length
const lines = [['YOUR', 'silver'], ['TRANSFORMATION', 'lit'], ['STARTS HERE.', 'silver']]
const stats = [[180, 'Day plan'], [total, 'Exercises'], ['Free', 'For everyone']]
const features = [[Dumbbell, 'Gym and home', 'workouts'], [CalendarCheck, 'Your own', '6-month plan'], [Trophy, 'Track your', 'progress'], [Users, 'For men', 'and women'], [ShieldCheck, 'Private, saved', 'on your device']]
// Fixed positions, so the prerendered page and the browser agree.
const sparks = Array.from({ length: 16 }, (_, i) => ({ left: `${(i * 37 + 9) % 100}%`, '--s': `${3 + (i % 3) * 1.5}px`, '--t': `${6 + (i * 5) % 7}s`, '--w': `${-((i * 1.7) % 11)}s`, '--x': `${((i * 29) % 90) - 45}px` }))
const tilt = (e) => {
  if (e.pointerType !== 'mouse') return
  const r = e.currentTarget.getBoundingClientRect()
  e.currentTarget.style.setProperty('--mx', ((e.clientX - r.left) / r.width - 0.5).toFixed(3))
  e.currentTarget.style.setProperty('--my', ((e.clientY - r.top) / r.height - 0.5).toFixed(3))
}

export default function Hero() {
  return (
    <section id="home" onPointerMove={tilt} className="relative isolate overflow-hidden pt-[70px]">
      <div className="absolute inset-0 -z-20 bg-night lg:bg-[radial-gradient(42%_75%_at_76%_42%,#12330a,#030a01_55%,#000000)]" />
      <div className="photo-in absolute inset-x-0 top-[70px] -z-10 mx-auto aspect-square w-full max-w-[560px] lg:right-[max(0px,calc(50vw-720px))] lg:left-auto lg:mx-0 lg:h-[calc(100%-70px)] lg:max-h-[860px] lg:w-auto lg:max-w-none">
        <img src="/img/hero-duo.webp" srcSet="/img/hero-duo-sm.webp 480w, /img/hero-duo.webp 800w" sizes="(max-width: 700px) 240px, 800px" width="800" height="800" alt="Muscular man and athletic woman standing side by side in gym wear" fetchPriority="high" className="duo tilt size-full object-cover" />
        <div className="absolute inset-0 lg:hidden bg-[linear-gradient(0deg,#000000_4%,transparent_42%)]" />
      </div>
      <div className="absolute inset-0 -z-10 hidden bg-[linear-gradient(0deg,#000000_4%,transparent_42%)] lg:block" />
      <div className="absolute top-0 right-0 -z-10 h-[400px] w-full overflow-hidden lg:h-full lg:w-3/5" aria-hidden="true">{sparks.map((s, i) => <span key={i} className="spark" style={s} />)}</div>
      <div className="wrap flex flex-col pt-[330px] pb-8 lg:min-h-[min(860px,calc(100svh-70px))] lg:pt-12">
        <div className="my-auto">
          <h1 className="text-[clamp(30px,8.6vw,60px)] lg:text-[clamp(42px,4vw,62px)]">
            {lines.map(([t, c], i) => <span key={t} className="block"><span className={`word pad ${c}`} style={{ '--i': i * 1.5 }}>{t}</span>{' '}</span>)}
          </h1>
          <p className="mt-5 max-w-[40ch] text-xl text-[#dde2da]">Make your own 6-month plan. Tick off every workout, meal and habit, day by day.</p>
          <a href="/plan/" className="btn btn-neon mt-7 !min-h-14 text-lg"><span>Make my 6-month plan</span><ArrowRight size={20} /></a>
          <dl className="mt-8 flex divide-x divide-[#4a5348]">
            {stats.map(([n, t]) => <div key={t} className="flex flex-col-reverse justify-end px-5 first:pl-0 sm:px-7"><dt className="text-[15px] leading-tight text-soft">{t}</dt><dd className="display text-3xl text-neon">{typeof n === 'number' ? <Count to={n} /> : n}</dd></div>)}
          </dl>
        </div>
        <ul className="runner relative mt-10 grid grid-cols-2 gap-x-4 gap-y-6 rounded-2xl border border-[#34621a] bg-[#020302f2] p-6 shadow-[0_0_30px_#62c8121f] sm:grid-cols-3 lg:grid-cols-5 lg:gap-0 lg:divide-x lg:divide-[#39423a] lg:px-2 lg:py-5">
          {features.map(([Icon, a, b]) => <li key={a} className="flex items-center last:col-span-2 sm:last:col-span-1 gap-3.5 leading-snug lg:px-5"><Icon size={34} strokeWidth={1.8} className="shrink-0 text-neon drop-shadow-[0_0_8px_#62c81299]" aria-hidden="true" /><span className="font-medium">{a}<br />{b}</span></li>)}
        </ul>
      </div>
    </section>
  )
}
