import { useState } from 'react'
import * as m from 'framer-motion/m'
import { ArrowLeft, ArrowRight, Plus, X } from 'lucide-react'
import { habits, iso, options } from '../plan.js'
import { Tick } from './ui.jsx'

const titles = ['About you', 'Your goal', 'Your training', 'Your daily list']

function Choice({ label, list, value, onChange }) {
  return (
    <fieldset className="mt-7">
      <legend className="mb-3 text-lg font-semibold">{label}</legend>
      <div className="flex flex-wrap gap-2">{list.map(([v, t]) => <button type="button" key={v} className="chip !min-h-12" aria-pressed={value === v} onClick={() => onChange(v)}>{t}</button>)}</div>
    </fieldset>
  )
}

export default function PlanForm({ initial, onSave, onCancel }) {
  const [step, setStep] = useState(0)
  const [custom, setCustom] = useState('')
  const [p, setP] = useState(() => initial || {
    name: '', who: { woman: 'woman', man: 'man' }[new URLSearchParams(location.search).get('for')] || 'skip', age: 'adult', goal: 'muscle', level: 'new', place: 'gym', perWeek: 3,
    habits: habits.map((h) => h[0]), custom: [], start: iso(),
  })
  const set = (k) => (v) => setP({ ...p, [k]: v })
  const withCustom = () => (custom.trim() ? { ...p, custom: [...p.custom, { id: Date.now(), name: custom.trim() }] } : p)
  const add = () => { setP(withCustom()); setCustom('') }
  const submit = (e) => {
    e.preventDefault()
    if (step < 3) { setStep(step + 1); scrollTo({ top: 0 }) }
    else onSave(withCustom())
  }

  return (
    <form onSubmit={submit} className="cut mx-auto max-w-[760px] bg-coal p-6 sm:p-10">
      <div className="flex gap-2" aria-hidden="true">{titles.map((t, i) => <span key={t} className={`h-2 flex-1 -skew-x-12 transition-colors duration-300 ${i <= step ? 'bg-neon' : 'bg-steel'}`} />)}</div>
      <m.div key={step} initial={{ opacity: 0, x: 24 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.25 }} className="min-h-[400px]">
        <h2 className="mt-7 !text-4xl"><span className="sr-only">Step {step + 1} of 4: </span>{titles[step]}</h2>
        {step === 0 && <>
          <label className="mt-6 block text-lg font-semibold" htmlFor="name">Your name (optional)</label>
          <input id="name" className="field mt-3" maxLength="30" autoComplete="given-name" value={p.name} onChange={(e) => set('name')(e.target.value)} />
          <Choice label="I am a" list={options.who} value={p.who} onChange={set('who')} />
          <Choice label="Age" list={options.age} value={p.age} onChange={set('age')} />
        </>}
        {step === 1 && <>
          <Choice label="What do you want most?" list={options.goal} value={p.goal} onChange={set('goal')} />
          <Choice label="Where are you now?" list={options.level} value={p.level} onChange={set('level')} />
        </>}
        {step === 2 && <>
          <Choice label="Where will you train?" list={options.place} value={p.place} onChange={set('place')} />
          <Choice label="Training days a week" list={options.perWeek} value={p.perWeek} onChange={set('perWeek')} />
          {!initial && <><label className="mt-7 block text-lg font-semibold" htmlFor="start">Start date</label>
            <input id="start" type="date" required min={iso()} className="field mt-3 max-w-[260px]" value={p.start} onChange={(e) => set('start')(e.target.value)} /></>}
        </>}
        {step === 3 && <>
          <p className="mt-2 text-soft">Your workout and water are always on the list. Choose the rest.</p>
          <div className="mt-4 grid gap-x-8 sm:grid-cols-2">
            {habits.map(([k, n, d]) => <Tick key={k} name={n} detail={d} checked={p.habits.includes(k)} onChange={() => set('habits')(p.habits.includes(k) ? p.habits.filter((x) => x !== k) : [...p.habits, k])} />)}
          </div>
          <label className="mt-6 block text-lg font-semibold" htmlFor="custom">Add your own goal</label>
          <div className="mt-3 flex gap-2">
            <input id="custom" className="field" maxLength="60" placeholder="Read 10 pages" value={custom} onChange={(e) => setCustom(e.target.value)} onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); add() } }} />
            <button type="button" className="chip !min-h-[50px]" onClick={add} aria-label="Add goal"><Plus /></button>
          </div>
          <ul className="mt-3 flex flex-wrap gap-2">
            {p.custom.map((c) => <li key={c.id} className="flex max-w-full items-center gap-1 bg-steel pl-4"><span className="min-w-0 break-words">{c.name}</span><button type="button" className="grid size-11 shrink-0 place-items-center" aria-label={`Remove ${c.name}`} onClick={() => set('custom')(p.custom.filter((x) => x.id !== c.id))}><X size={18} /></button></li>)}
          </ul>
        </>}
      </m.div>
      <div className="mt-8 flex flex-wrap justify-between gap-4">
        {step > 0 ? <button type="button" className="btn btn-line" onClick={() => setStep(step - 1)}><ArrowLeft size={19} /><span>Back</span></button>
          : onCancel ? <button type="button" className="btn btn-line" onClick={onCancel}><span>Cancel</span></button> : <span />}
        <button type="submit" className="btn btn-neon"><span>{step < 3 ? 'Next' : initial ? 'Save changes' : 'Create my 180 days'}</span><ArrowRight size={19} /></button>
      </div>
      {step === 0 && <p className="mt-6 text-[15px] text-soft">Under 18? Share your plan with a parent or coach. If you have a health condition, an injury or are pregnant, ask a doctor before you start.</p>}
    </form>
  )
}
