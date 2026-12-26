// Plan rules. Everything here is pure so the schedule is the same every time it is opened.
export const DAYS = 180
export const KEY = 'bodynex-plan-v1'
export const WATER = 8

export const phases = [
  { name: 'Foundation', text: 'Learn the moves and settle into the routine.', sets: 2 },
  { name: 'Consistency', text: 'Keep the weekly rhythm steady.', sets: 3 },
  { name: 'Development', text: 'Add a little weight or a few reps.', sets: 3 },
  { name: 'Progress', text: 'Train with more focus and compare your notes.', sets: 4 },
  { name: 'Improvement', text: 'Work on weak points and cleaner form.', sets: 4 },
  { name: 'Review', text: 'Repeat your first tests and see the change.', sets: 3 },
]

export const options = {
  who: [['man', 'Man'], ['woman', 'Woman'], ['skip', 'Prefer not to say']],
  age: [['teen', '13–17'], ['adult', '18–39'], ['mid', '40–59'], ['senior', '60+']],
  goal: [['muscle', 'Build muscle'], ['strength', 'Get stronger'], ['stamina', 'More stamina'], ['health', 'Healthy routine']],
  level: [['new', 'New to training'], ['some', 'Some experience'], ['regular', 'Train regularly']],
  place: [['gym', 'Gym'], ['home', 'Home']],
  perWeek: [[2, '2 days'], [3, '3 days'], [4, '4 days'], [5, '5 days'], [6, '6 days']],
}

export const habits = [
  ['sleep', 'Slept well', '7 to 9 hours'], ['breakfast', 'Breakfast', ''], ['lunch', 'Lunch', ''], ['dinner', 'Dinner', ''],
  ['walk', 'Walk or run', '20 minutes or more'], ['stretch', 'Stretch', '5 to 10 minutes'], ['fruit', 'Fruit and vegetables', 'With at least two meals'],
]

const meals = {
  breakfast: ['Eggs, roti and fruit', 'Yogurt, oats and banana', 'Omelette with vegetables and toast', 'Chana, roti and yogurt'],
  lunch: ['Daal, rice and salad', 'Chicken, roti and vegetables', 'Biryani with raita and salad', 'Lobia or chana with rice', 'Fish or eggs, rice and salad'],
  dinner: ['Chicken karahi, roti and salad', 'Daal, roti and sabzi', 'Grilled chicken, potatoes and vegetables', 'Keema with peas, roti and salad', 'Vegetable soup, eggs and toast', 'Chicken pulao and yogurt'],
}

// [gym version, home version, timed]
const moves = {
  squat: ['Goblet squat', 'Chair squat'], hinge: ['Romanian deadlift', 'Glute bridge'], step: ['Step-up', 'Stair step-up'], calf: ['Calf raise', 'Calf raise'],
  press: ['Dumbbell press', 'Push-up or wall push-up'], shoulder: ['Seated shoulder press', 'Pike push-up or bottle press'], side: ['Lateral raise', 'Bottle side raise'], tri: ['Cable pushdown', 'Close-hand wall push-up'],
  pull: ['Lat pulldown', 'Towel or band pull'], row: ['Seated row', 'Backpack row'], face: ['Face pull', 'Lying W raise'], curl: ['Dumbbell curl', 'Backpack curl'],
  plank: ['Plank', 'Plank', 1], bug: ['Dead bug', 'Dead bug'], sidePlank: ['Side plank', 'Side plank', 1],
}
const sessions = {
  fullA: ['Full body A', ['squat', 'press', 'row', 'plank']], fullB: ['Full body B', ['hinge', 'pull', 'shoulder', 'bug']], fullC: ['Full body C', ['step', 'press', 'pull', 'sidePlank']],
  upper: ['Upper body', ['press', 'row', 'shoulder', 'pull', 'curl']], lower: ['Legs and core', ['squat', 'hinge', 'step', 'calf', 'plank']],
  push: ['Chest, shoulders, triceps', ['press', 'shoulder', 'side', 'tri', 'bug']], pull: ['Back and biceps', ['pull', 'row', 'face', 'curl', 'sidePlank']],
  cardio: ['Cardio and core', ['cardio', 'plank', 'bug']],
}
// Position in each 7-day block, counted from the start day, to session.
const weeks = {
  2: { 0: 'fullA', 3: 'fullB' }, 3: { 0: 'fullA', 2: 'fullB', 4: 'fullC' }, 4: { 0: 'upper', 1: 'lower', 3: 'upper', 4: 'lower' },
  5: { 0: 'push', 1: 'pull', 2: 'lower', 4: 'upper', 5: 'cardio' }, 6: { 0: 'push', 1: 'pull', 2: 'lower', 3: 'cardio', 4: 'upper', 5: 'fullB' },
}
const reps = { muscle: '8 to 12', strength: '6 to 8', stamina: '12 to 15', health: '10 to 12' }

export const phaseOf = (day) => Math.min(5, Math.max(0, Math.floor((day - 1) / 30)))

export function dayPlan(plan, day) {
  const id = weeks[plan.perWeek][(day - 1) % 7]
  const gentle = plan.level === 'new' || plan.age === 'teen' || plan.age === 'senior'
  const base = phases[phaseOf(day)].sets
  const sets = gentle ? Math.min(3, base) : base
  const count = gentle && plan.goal === 'strength' ? '10 to 12' : reps[plan.goal]
  const exercises = id
    ? sessions[id][1].map((k) => {
        if (k === 'cardio') return { id: 'x-cardio', name: plan.place === 'gym' ? 'Bike or treadmill' : 'Brisk walk or marching', detail: `${15 + phaseOf(day) * 2} minutes, able to talk` }
        const m = moves[k]
        return { id: `x-${k}`, name: m[plan.place === 'gym' ? 0 : 1], detail: m[2] ? `${sets} sets, 20 to 40 seconds` : `${sets} sets, ${count} reps` }
      })
    : [{ id: 'x-rest', name: 'Rest and recover', detail: 'Easy movement only' }]
  const list = habits.filter(([k]) => plan.habits.includes(k)).map(([k, name, detail]) => ({
    id: `h-${k}`, name,
    detail: meals[k] ? `Idea: ${meals[k][(day - 1) % meals[k].length]}` : k === 'sleep' && plan.age === 'teen' ? '8 to 10 hours' : detail,
  }))
  return { title: id ? sessions[id][0] : 'Rest day', rest: !id, exercises, habits: [...list, ...plan.custom.map((c) => ({ id: `c-${c.id}`, name: c.name, detail: 'My own goal' }))] }
}

export function percent(plan, day, rec = {}) {
  const p = dayPlan(plan, day)
  const items = [...p.exercises, ...p.habits]
  const done = items.filter((i) => rec.done?.includes(i.id)).length
  return Math.round((100 * (done + Math.min(WATER, rec.water || 0) / WATER)) / (items.length + 1))
}

export const iso = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
const utc = (s) => { const [y, m, d] = s.split('-').map(Number); return Date.UTC(y, m - 1, d) }
export const diffDays = (a, b) => Math.round((utc(b) - utc(a)) / 864e5)

// Below 1 means the plan has not started; above 180 means it is finished.
export const currentDay = (s, today = iso()) => diffDays(s.plan.start, s.pausedAt || today) - s.pausedDays + 1
export const resume = (s, today = iso()) => ({ ...s, pausedAt: null, pausedDays: s.pausedDays + diffDays(s.pausedAt, today) })

// Days in a row at 60% or more. Today only counts once it gets there.
export function streak(log, day) {
  let n = 0
  for (let d = (log[day]?.pct || 0) >= 60 ? day : day - 1; d > 0 && (log[d]?.pct || 0) >= 60; d--) n++
  return n
}

export function valid(s) {
  const p = s?.plan
  return !!p && /^\d{4}-\d\d-\d\d$/.test(p.start) && ['who', 'age', 'goal', 'level', 'place', 'perWeek'].every((k) => options[k].some(([v]) => v === p[k])) &&
    Array.isArray(p.habits) && Array.isArray(p.custom) && p.custom.every((c) => typeof c?.name === 'string' && c.id != null) && typeof s.log === 'object' && s.log !== null &&
    Number.isInteger(s.pausedDays) && s.pausedDays >= 0 && (s.pausedAt === null || /^\d{4}-\d\d-\d\d$/.test(s.pausedAt)) && Object.values(s.log).every((r) => r && Array.isArray(r.done))
}
