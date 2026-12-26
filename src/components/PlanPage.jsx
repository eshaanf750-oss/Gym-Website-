import { useEffect, useRef, useState } from 'react'
import { AnimatePresence } from 'framer-motion'
import * as m from 'framer-motion/m'
import { ChevronLeft, ChevronRight, Crown, Droplets, Flame, Minus, Pause, Play, Plus } from 'lucide-react'
import { currentDay, dayPlan, DAYS, iso, KEY, percent, phaseOf, phases, resume, streak, valid, WATER } from '../plan.js'
import { hasLogin, markChanged, sync } from '../cloud.js'
import { loginOn } from '../config.js'
import { Choose } from './AccountPage.jsx'
import PlanForm from './PlanForm.jsx'
import { Ring, Tick } from './ui.jsx'

const moods = ['Low', 'Okay', 'Good', 'Great']
const read = () => { try { const s = JSON.parse(localStorage.getItem(KEY)); return valid(s) ? s : null } catch { return null } }
const shade = (pct) => (pct >= 80 ? '#62c812' : pct >= 50 ? '#458c12' : pct > 0 ? '#254d0d' : null)

export default function PlanPage() {
  const [state, setState] = useState(read)
  const [editing, setEditing] = useState(false)
  const [picked, setPicked] = useState(null)
  const [, tickClock] = useState(0)
  const [message, setMessage] = useState('')
  const [confirm, setConfirm] = useState(false)
  const [cloud, setCloud] = useState('out') // out, saving, saved, choose or failed
  const file = useRef(null)
  const timer = useRef(0)

  const syncNow = async (choice) => {
    if (!hasLogin()) return setCloud('out')
    setCloud('saving')
    try {
      const { status, changed } = await sync(choice)
      setCloud(status)
      if (changed) { setState(read()); setPicked(null) }
    } catch { setCloud('failed') }
  }
  useEffect(() => {
    const check = () => syncNow()
    check()
    document.addEventListener('visibilitychange', check)
    addEventListener('online', check)
    return () => { clearTimeout(timer.current); document.removeEventListener('visibilitychange', check); removeEventListener('online', check) }
  }, [])

  useEffect(() => {
    // Keeps "today" right past midnight, and follows changes made in another tab.
    const clock = () => tickClock((n) => n + 1)
    const sync = (e) => (e.key === KEY || e.key === null) && setState(read())
    const t = setInterval(clock, 60000)
    document.addEventListener('visibilitychange', clock)
    addEventListener('storage', sync)
    return () => { clearInterval(t); document.removeEventListener('visibilitychange', clock); removeEventListener('storage', sync) }
  }, [])

  const save = (next) => {
    setState(next)
    try {
      if (next) localStorage.setItem(KEY, JSON.stringify(next))
      else localStorage.removeItem(KEY)
      setMessage('')
      markChanged()
      if (hasLogin()) { clearTimeout(timer.current); timer.current = setTimeout(syncNow, 1500) }
    } catch { setMessage('This browser is blocking storage, so your plan will be lost when you close the page. Download a backup.') }
  }
  const restore = async (e) => {
    const f = e.target.files[0]
    e.target.value = ''
    if (!f) return
    let s = null
    try { s = JSON.parse(await f.text()) } catch { /* handled below */ }
    if (!valid(s)) return setMessage('That file is not a BODYNEX backup.')
    save(s)
    setPicked(null)
  }
  const notice = <><p role="status" className={message ? 'mb-6 border-l-4 border-neon bg-coal px-5 py-3' : ''}>{message}</p>{cloud === 'choose' && <div className="mb-6"><Choose onPick={syncNow} /></div>}</>
  const picker = <input ref={file} type="file" accept=".json,application/json" className="hidden" onChange={restore} aria-label="Backup file" />

  if (!state || editing) return (
    <section className="min-h-screen bg-[radial-gradient(60%_500px_at_50%_0,#0a1e05,transparent)] pt-28 pb-20">
      <div className="wrap">
        {notice}{picker}
        <div className="mx-auto mb-8 max-w-[760px]"><h1 className="silver pad pb-1 text-[clamp(34px,5vw,58px)]">{editing ? 'Change your plan' : 'Make your 6-month plan'}</h1></div>
        <PlanForm initial={editing ? state.plan : null} onCancel={editing ? () => setEditing(false) : null}
          onSave={(plan) => { save(editing ? { ...state, plan } : { plan, log: {}, pausedAt: null, pausedDays: 0 }); setEditing(false); scrollTo({ top: 0 }) }} />
        {!editing && <p className="mx-auto mt-6 max-w-[760px] text-soft">Have a backup? <button className="min-h-11 font-semibold text-chalk underline" onClick={() => file.current.click()}>Restore it</button>{loginOn && cloud === 'out' && <> Have an account? <a href="/account/" className="font-semibold text-chalk underline">Log in</a></>}</p>}
      </div>
    </section>
  )

  const { plan, log, pausedAt } = state
  const now = currentDay(state)
  const today = Math.min(DAYS, Math.max(1, now))
  const day = picked ?? today
  const list = dayPlan(plan, day)
  const rec = log[day] || { done: [], water: 0, mood: null, note: '' }
  const locked = day > now || !!pausedAt
  const pct = percent(plan, day, rec)
  const write = (change) => {
    const r = { ...rec, ...change }
    save({ ...state, log: { ...log, [day]: { ...r, pct: percent(plan, day, r) } } })
  }
  const toggle = (id) => write({ done: rec.done.includes(id) ? rec.done.filter((x) => x !== id) : [...rec.done, id] })
  const row = (i) => <Tick key={i.id} name={i.name} detail={i.detail} checked={rec.done.includes(i.id)} disabled={locked} onChange={() => toggle(i.id)} />
  const strong = Object.values(log).filter((r) => r.pct >= 60).length
  const backup = () => {
    const a = document.createElement('a')
    a.href = URL.createObjectURL(new Blob([JSON.stringify(state)], { type: 'application/json' }))
    a.download = `bodynex-backup-${iso()}.json`
    a.click()
    setTimeout(() => URL.revokeObjectURL(a.href), 1000)
  }
  const go = (d) => setPicked(d === today ? null : d)

  return (
    <section className="bg-[radial-gradient(70%_500px_at_70%_0,#0a1e05,transparent)] pt-24 pb-20">
      <div className="wrap">
        {notice}{picker}
        <div className="flex flex-wrap items-center justify-between gap-6 pb-8">
          <div>
            <p className="text-lg text-[#dde2da]">{plan.name ? `${plan.name}, this is your` : 'This is your'} {phases[phaseOf(today)].name} phase</p>
            <h1 className="silver pad text-[clamp(44px,8vw,92px)]">Day {today} <span className="text-[.45em]">of 180</span></h1>
          </div>
          <dl className="flex gap-8">
            <div><dt className="text-soft">Streak</dt><dd className="display flex items-center gap-2 text-4xl"><Flame className="text-neon" aria-hidden="true" />{streak(log, today)}</dd></div>
            <div><dt className="text-soft">Strong days</dt><dd className="display text-4xl">{strong}</dd></div>
          </dl>
        </div>
        {now < 1 && <p className="mb-6 bg-coal px-5 py-4">Your plan starts on {new Date(`${plan.start}T12:00`).toLocaleDateString('en', { weekday: 'long', day: 'numeric', month: 'long' })}. You can look through the days now.</p>}
        {now > DAYS && <p className="mb-6 bg-neon px-5 py-4 text-lg font-semibold text-night">180 days complete. You had {strong} strong days. Look back through your board, then start a new plan when you are ready.</p>}
        {pausedAt && <div className="mb-6 flex flex-wrap items-center justify-between gap-4 bg-coal px-5 py-4"><p>Your plan is paused at day {today}. Nothing is lost.</p><button className="btn btn-neon" onClick={() => save(resume(state))}><Play size={18} /><span>Resume</span></button></div>}

        <div className="grid items-start gap-5 lg:grid-cols-[1.35fr_1fr]">
          <div className="cut min-w-0 bg-coal p-5 sm:p-8">
            <div className="flex items-center justify-between gap-4">
              <div className="min-w-0">
                <div className="-ml-3 flex items-center">
                  <button className="grid size-11 place-items-center disabled:opacity-30" disabled={day <= 1} onClick={() => go(day - 1)} aria-label="Previous day"><ChevronLeft /></button>
                  <span className="text-lg font-semibold text-neon">{day === today && now >= 1 && now <= DAYS ? 'Today' : `Day ${day}`}</span>
                  <button className="grid size-11 place-items-center disabled:opacity-30" disabled={day >= DAYS} onClick={() => go(day + 1)} aria-label="Next day"><ChevronRight /></button>
                </div>
                <h2 className="!text-[clamp(26px,4vw,44px)]">{list.title}</h2>
                <p className="mt-2 text-soft">{list.rest ? 'Recovery is part of the plan.' : phases[phaseOf(day)].text}</p>
              </div>
              <Ring value={pct} size={110} label="of this day ticked" />
            </div>
            <AnimatePresence>
              {pct === 100 && <m.p initial={{ opacity: 0, scale: 0.8 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }} transition={{ type: 'spring', stiffness: 300, damping: 16 }} className="display mt-6 flex items-center gap-3 bg-neon px-5 py-3 text-2xl text-night"><Crown aria-hidden="true" />Day complete</m.p>}
            </AnimatePresence>
            {day > now && !pausedAt && now >= 1 && <p className="mt-5 text-soft">This day has not come yet. You can tick it on day {day}.</p>}

            <h3 className="mt-7 text-xl">Workout</h3>
            <div className="mt-1 divide-y divide-steel border-y border-steel">{list.exercises.map(row)}</div>

            <div className="mt-7 flex items-center justify-between gap-3">
              <h3 className="flex items-center gap-2 text-xl"><Droplets className="text-neon" aria-hidden="true" />Water</h3>
              <div className="flex items-center gap-2">
                <button className="chip !px-3 disabled:opacity-40" disabled={locked || !rec.water} onClick={() => write({ water: rec.water - 1 })} aria-label="Remove a glass"><Minus size={18} /></button>
                <span className="display w-16 text-center text-2xl" aria-live="polite">{rec.water}/{WATER}</span>
                <button className="chip !px-3 disabled:opacity-40" disabled={locked || rec.water >= WATER} onClick={() => write({ water: rec.water + 1 })} aria-label="Add a glass"><Plus size={18} /></button>
              </div>
            </div>
            <div className="mt-3 flex gap-1.5" aria-hidden="true">{Array.from({ length: WATER }, (_, i) => <span key={i} className={`h-4 flex-1 -skew-x-12 transition-colors duration-300 ${i < rec.water ? 'bg-neon' : 'bg-steel'}`} />)}</div>

            {list.habits.length > 0 && <><h3 className="mt-8 text-xl">Food and habits</h3>
              <div className="mt-1 grid gap-x-8 border-t border-steel sm:grid-cols-2">{list.habits.map(row)}</div></>}

            <h3 className="mt-7 text-xl">How did it feel?</h3>
            <div className="mt-3 flex flex-wrap gap-2">{moods.map((x) => <button key={x} className="chip disabled:opacity-40" disabled={locked} aria-pressed={rec.mood === x} onClick={() => write({ mood: rec.mood === x ? null : x })}>{x}</button>)}</div>
            <label htmlFor="note" className="mt-6 block text-xl font-bold">Note</label>
            <textarea id="note" rows="3" maxLength="500" disabled={locked} className="field mt-3 py-3 disabled:opacity-50" placeholder="Weights used, energy, anything to remember" value={rec.note || ''} onChange={(e) => write({ note: e.target.value })} />
          </div>

          <div className="min-w-0 space-y-5">
            <div className="cut bg-coal p-5 sm:p-7">
              <h2 className="!text-3xl">My 180 days</h2>
              <p className="mt-1 text-[15px] text-soft">Tap any day to open it. Brighter means more ticks.</p>
              {phases.map((p, r) => (
                <div key={p.name} className="mt-4">
                  <div className="mb-1 flex justify-between text-[15px]"><strong className={phaseOf(day) === r ? 'text-neon' : ''}>{p.name}</strong><span className="text-soft">{r * 30 + 1}–{r * 30 + 30}</span></div>
                  <div className="grid grid-cols-10 gap-1">
                    {Array.from({ length: 30 }, (_, i) => {
                      const d = r * 30 + i + 1
                      const c = shade(log[d]?.pct || 0)
                      return <button key={d} onClick={() => go(d)} aria-label={`Day ${d}${log[d] ? `, ${log[d].pct}%` : ''}`} aria-current={d === day ? 'date' : undefined}
                        className={`h-8 text-[13px] font-semibold transition-colors ${d === day ? 'outline-2 outline-offset-1 outline-white' : ''} ${c ? '' : d < now ? 'bg-[#2b312b] text-soft' : 'bg-[#121512] text-[#8d958b]'}`}
                        style={c ? { background: c, color: log[d].pct >= 50 ? '#000000' : '#fff' } : undefined}>{d}</button>
                    })}
                  </div>
                </div>
              ))}
            </div>
            <div className="bg-coal p-5 sm:p-7">
              <div className="flex flex-wrap gap-2">
                <button className="chip" onClick={() => { setEditing(true); scrollTo({ top: 0 }) }}>Change plan</button>
                {!pausedAt && now >= 1 && now <= DAYS && <button className="chip flex items-center gap-2" onClick={() => save({ ...state, pausedAt: iso() })}><Pause size={17} />Pause</button>}
                <button className="chip" onClick={backup}>Download backup</button>
                <button className="chip" onClick={() => file.current.click()}>Restore</button>
                <button className="chip" onClick={() => setConfirm(true)}>Delete plan</button>
              </div>
              {confirm && <div role="alertdialog" aria-label="Delete plan" className="mt-4 border border-[#ff7a6b] p-4"><p>Delete this plan and every tick? This cannot be undone.</p><div className="mt-3 flex flex-wrap gap-2"><button className="chip !border-[#ff7a6b]" onClick={() => { save(null); setConfirm(false); setPicked(null) }}>Yes, delete</button><button autoFocus className="chip" onClick={() => setConfirm(false)}>Keep it</button></div></div>}
              <p className="mt-4 text-[15px] text-soft">{{ saved: 'Saved to your account.', saving: 'Saving to your account.', choose: 'Choose which plan to keep at the top of this page.', failed: 'Saved in this browser. Your account will update when you are back online.' }[cloud] || <>Saved only in this browser. Download a backup now and then, because clearing browser data removes your plan. {loginOn && <><a href="/account/" className="text-chalk underline">Log in</a> to open it on every device.</>}</>} Stop any exercise that causes pain.</p>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
