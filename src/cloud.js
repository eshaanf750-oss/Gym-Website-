// Optional account copy of the plan. The browser copy always comes first, so the site works without login or internet.
import { cloudKey, cloudUrl, loginOn } from './config.js'
import { KEY, valid } from './plan.js'

const AUTH = 'bodynex-auth'
const META = 'bodynex-sync' // { user, rev, dirty }: which account copy this browser last matched
const parse = (text) => { try { return JSON.parse(text) } catch { return null } }
const meta = () => parse(localStorage.getItem(META))
const setMeta = (m) => (m ? localStorage.setItem(META, JSON.stringify(m)) : localStorage.removeItem(META))
const raw = () => localStorage.getItem(KEY)
const put = (data) => (data ? localStorage.setItem(KEY, JSON.stringify(data)) : localStorage.removeItem(KEY))

let loading
export const client = () => (loading ||= import('@supabase/supabase-js').then(({ createClient }) => createClient(cloudUrl, cloudKey, { auth: { storageKey: AUTH } })).catch((e) => { loading = null; throw e }))

// Cheap check, so visitors who never log in do not download the login code.
export const hasLogin = () => { try { return loginOn && !!localStorage.getItem(AUTH) } catch { return false } }

export async function getUser() {
  const { data, error } = await (await client()).auth.getSession()
  if (error) throw error
  return data.session?.user || null
}

export async function logIn() {
  const { error } = await (await client()).auth.signInWithOAuth({ provider: 'google', options: { redirectTo: `${location.origin}/account/` } })
  if (error) throw error
}

// Returns { status: 'off' | 'out' | 'saved' | 'choose', changed }. Throws when the account cannot be reached.
async function run(choice) {
  if (!hasLogin()) return { status: loginOn ? 'out' : 'off' }
  const user = await getUser()
  if (!user) return { status: 'out' }
  const db = (await client()).from('plans')
  const { data: row, error } = await db.select('data,rev').eq('user_id', user.id).maybeSingle()
  if (error) throw error
  if (row?.data && !valid(row.data)) throw new Error('The account copy cannot be read')

  const local = raw()
  const m = meta()
  const linked = m?.user === user.id ? m : null
  const rev = row?.rev || 0
  const mine = linked ? linked.dirty : !!local
  const theirs = linked ? rev !== linked.rev : !!row?.data

  const same = JSON.stringify(sorted(parse(local))) === JSON.stringify(sorted(row?.data ?? null))
  if (same && row) { setMeta({ user: user.id, rev, dirty: false }); return { status: 'saved' } }
  if (mine && theirs && !choice) return { status: 'choose' }
  if ((theirs && !mine) || choice === 'account') {
    put(row?.data)
    setMeta({ user: user.id, rev, dirty: false })
    return { status: 'saved', changed: true }
  }
  if (!mine && !choice) { setMeta({ user: user.id, rev, dirty: false }); return { status: 'saved' } }

  // Only writes if nobody else has saved since we read the row.
  const next = { data: parse(local), rev: rev + 1, updated_at: new Date().toISOString() }
  const write = row ? db.update(next).eq('user_id', user.id).eq('rev', rev).select('rev') : db.insert({ user_id: user.id, ...next }).select('rev')
  const { data: wrote, error: failed } = await write
  if (failed && failed.code !== '23505') throw failed
  if (failed || !wrote.length) return run()
  setMeta({ user: user.id, rev: rev + 1, dirty: raw() !== local })
  return raw() === local ? { status: 'saved' } : run()
}
// The database may return object keys in another order.
const sorted = (v) => (Array.isArray(v) ? v.map(sorted) : v && typeof v === 'object' ? Object.fromEntries(Object.keys(v).sort().map((k) => [k, sorted(v[k])])) : v)

let queue = Promise.resolve()
export const sync = (choice) => {
  const job = queue.then(() => run(choice))
  queue = job.catch(() => {})
  return job
}

export const markChanged = () => { const m = meta(); if (m && !m.dirty) setMeta({ ...m, dirty: true }) }

// The plan leaves this device only after the account has it.
export async function logOut() {
  const { status } = await sync()
  if (status === 'choose') return false
  const { error } = await (await client()).auth.signOut({ scope: 'local' })
  if (error) throw error
  if (status === 'saved') { put(null); setMeta(null) }
  return true
}

export async function deleteAccount() {
  const c = await client()
  const { error } = await c.rpc('delete_my_account')
  if (error) throw error
  await c.auth.signOut({ scope: 'local' })
  setMeta(null)
}
