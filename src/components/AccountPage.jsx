import { useEffect, useState } from 'react'
import { ArrowRight } from 'lucide-react'
import { deleteAccount, getUser, logIn, logOut, sync } from '../cloud.js'
import { loginOn } from '../config.js'

const offline = 'We could not reach your account. Check your connection and try again. Your plan on this device is safe.'

export function Choose({ onPick, busy }) {
  return (
    <div className="border-l-4 border-neon bg-coal p-5" role="alert">
      <h2 className="!text-2xl">Which plan do you want to keep?</h2>
      <p className="mt-2 text-soft">This device and your account have different plans. The one you do not choose is replaced.</p>
      <div className="mt-4 flex flex-wrap gap-2"><button className="chip" disabled={busy} onClick={() => onPick('device')}>Keep this device</button><button className="chip" disabled={busy} onClick={() => onPick('account')}>Keep my account</button></div>
    </div>
  )
}

export default function AccountPage() {
  const [user, setUser] = useState(undefined)
  const [status, setStatus] = useState('')
  const [message, setMessage] = useState('')
  const [busy, setBusy] = useState(false)
  const [confirm, setConfirm] = useState(false)
  const act = async (job) => {
    setBusy(true)
    setMessage('')
    try { await job() } catch { setMessage(offline) } finally { setBusy(false) }
  }
  const save = (choice) => act(async () => setStatus((await sync(choice)).status))

  useEffect(() => {
    if (!loginOn) return setUser(null)
    const back = new URLSearchParams(location.hash.slice(1) || location.search)
    if (back.get('error')) setMessage(back.get('error') === 'access_denied' ? 'Login was cancelled.' : 'Google login did not work. Please try again.')
    getUser().then((u) => { setUser(u); if (u) save() }).catch(() => { setUser(null); setMessage(offline) })
  }, [])

  return (
    <section className="min-h-[75vh] bg-[radial-gradient(60%_500px_at_50%_0,#0a1e05,transparent)] pt-28 pb-20">
      <div className="wrap"><div className="mx-auto max-w-[560px]">
        <h1 className="silver pad pb-1 text-[clamp(34px,5vw,58px)]">{user ? 'My account' : 'Log in'}</h1>
        <p role="status" className={message ? 'mt-5 border-l-4 border-neon bg-coal px-5 py-3' : ''}>{message}</p>

        {!loginOn && <><p className="mt-5 text-lg text-[#dde2da]">Login is not open yet. You can make and use your plan without it.</p><a href="/plan/" className="btn btn-neon mt-7"><span>Go to my plan</span><ArrowRight size={20} /></a></>}
        {loginOn && user === undefined && <p className="mt-5 text-soft">Loading your account</p>}

        {loginOn && user === null && <>
          <p className="mt-5 text-lg text-[#dde2da]">Open the same plan on your phone and computer. Login is free and optional.</p>
          <button disabled={busy} onClick={() => act(logIn)} className="mt-7 flex min-h-14 w-full items-center justify-center gap-3 bg-white px-6 text-lg font-semibold text-[#1f1f1f] transition-colors hover:bg-[#e8eae6] disabled:opacity-60">
            <svg width="22" height="22" viewBox="0 0 48 48" aria-hidden="true"><path fill="#EA4335" d="M24 9.5c3.5 0 6.7 1.2 9.2 3.6l6.9-6.9C35.9 2.4 30.5 0 24 0 14.6 0 6.5 5.4 2.6 13.2l8 6.2C12.4 13.7 17.7 9.5 24 9.5z" /><path fill="#4285F4" d="M47 24.6c0-1.6-.2-3.1-.4-4.6H24v9h12.9c-.6 3-2.2 5.5-4.8 7.2l7.7 6C44.4 38 47 31.8 47 24.6z" /><path fill="#FBBC05" d="M10.5 28.6a14.5 14.5 0 0 1 0-9.2l-8-6.2a24 24 0 0 0 0 21.6z" /><path fill="#34A853" d="M24 48c6.5 0 11.9-2.1 15.9-5.8l-7.7-6c-2.2 1.5-5 2.3-8.2 2.3-6.3 0-11.6-4.2-13.5-9.9l-8 6.2C6.5 42.6 14.6 48 24 48z" /></svg>
            Continue with Google
          </button>
          <p className="mt-5 text-[15px] text-soft">By continuing you accept our <a href="/privacy/" className="text-chalk underline">privacy policy</a>. Do you want to stay without an account? <a href="/plan/" className="text-chalk underline">Go to my plan</a>.</p>
        </>}

        {user && <div className="mt-6 space-y-5">
          <p className="text-lg break-words">Logged in as <strong>{user.email}</strong></p>
          {status === 'choose' ? <Choose onPick={save} busy={busy} /> : status === 'saved' && <p className="text-neon">Your plan is saved to your account.</p>}
          {status !== 'saved' && status !== 'choose' && !busy && <button className="chip" onClick={() => save()}>Try again</button>}
          <a href="/plan/" className="btn btn-neon"><span>Go to my plan</span><ArrowRight size={20} /></a>
          <div className="border-t border-steel pt-5">
            <div className="flex flex-wrap gap-2">
              <button className="chip" disabled={busy} onClick={() => act(async () => { if (await logOut()) { setUser(null); setStatus('') } else setStatus('choose') })}>Log out</button>
              <button className="chip" disabled={busy} onClick={() => setConfirm(true)}>Delete account</button>
            </div>
            <p className="mt-3 text-[15px] text-soft">Logging out removes the plan from this device. It stays in your account.</p>
            {confirm && <div role="alertdialog" aria-label="Delete account" className="mt-4 border border-[#ff7a6b] p-4"><p>Delete your account and the plan saved in it? This cannot be undone. The copy in this browser stays until you delete it.</p><div className="mt-3 flex flex-wrap gap-2"><button className="chip !border-[#ff7a6b]" disabled={busy} onClick={() => act(async () => { await deleteAccount(); setConfirm(false); setUser(null); setMessage('Your account is deleted.') })}>Yes, delete</button><button autoFocus className="chip" onClick={() => setConfirm(false)}>Keep it</button></div></div>}
          </div>
        </div>}
      </div></div>
    </section>
  )
}
