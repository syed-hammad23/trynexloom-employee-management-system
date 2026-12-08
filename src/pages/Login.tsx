import { useState } from 'react'
import { useStore } from '../store/useStore'

export default function Login() {
  const login = useStore(s => s.login)
  const [email, setEmail] = useState(''), [pw, setPw] = useState(''), [busy, setBusy] = useState(false)
  const submit = async (e: React.FormEvent) => {
    e.preventDefault(); setBusy(true)
    try { await login(email.trim(), pw) } catch { /* toast shown by store */ } finally { setBusy(false) }
  }
  return (
    <div className="login-wrap">
      <form className="login-card" onSubmit={submit}>
        <div className="brand dark"><span className="logo">T</span><div><b>Trynex Loom</b><small>Attendance · Tasks · Payroll</small></div></div>
        <h2>Welcome back</h2>
        <p className="muted">Sign in with your company account.</p>
        <label>Email<input type="email" required value={email} onChange={e => setEmail(e.target.value)} autoComplete="username" /></label>
        <label>Password<input type="password" required value={pw} onChange={e => setPw(e.target.value)} autoComplete="current-password" /></label>
        <button className="btn primary" disabled={busy}>{busy ? 'Signing in…' : 'Sign in'}</button>
      </form>
    </div>
  )
}
