import { useState } from 'react'
import { useStore } from '../store/useStore'
import { initials, money } from '../utils'
import { JOB_ROLES } from '../types'

const empty = { name: '', title: JOB_ROLES[0] as string, email: '', password: '', basic: '', allow: '0' }

export default function Employees() {
  const { users, salaries, addEmployee, setActive, setTitle } = useStore()
  const [f, setF] = useState(empty), [busy, setBusy] = useState(false)
  const set = (k: keyof typeof empty) => (e: React.ChangeEvent<HTMLInputElement>) => setF({ ...f, [k]: e.target.value })
  const submit = async (e: React.FormEvent) => {
    e.preventDefault(); setBusy(true)
    try { await addEmployee({ ...f, basic: Number(f.basic), allow: Number(f.allow) || 0 }); setF(empty) } catch { /* toast */ } finally { setBusy(false) }
  }
  const staff = users.filter(u => u.role === 'employee')
  return (
    <>
      <header className="head"><div><h1>Employees</h1><p className="muted">Create login accounts and set salaries.</p></div></header>
      <form className="card form" onSubmit={submit}>
        <label>Full name<input required value={f.name} onChange={set('name')} /></label>
        <label>Role<select value={f.title} onChange={e => setF({ ...f, title: e.target.value })}>{JOB_ROLES.map(r => <option key={r}>{r}</option>)}</select></label>
        <label>Email<input type="email" required value={f.email} onChange={set('email')} /></label>
        <label>Temporary password<input type="text" required minLength={6} value={f.password} onChange={set('password')} /></label>
        <label>Monthly basic (PKR)<input type="number" required min={0} value={f.basic} onChange={set('basic')} /></label>
        <label>Allowances (PKR)<input type="number" min={0} value={f.allow} onChange={set('allow')} /></label>
        <button className="btn primary" disabled={busy}>{busy ? 'Creating…' : 'Add employee'}</button>
      </form>
      <section className="card"><table><thead><tr><th>Employee</th><th>Role</th><th>Email</th><th className="n">Basic</th><th className="n">Allowances</th><th></th></tr></thead><tbody>
        {staff.map(u => (
          <tr key={u.uid} className={u.active ? '' : 'off'}>
            <td><span className="avatar sm">{initials(u.name)}</span> {u.name}</td>
            <td><select value={u.title} onChange={e => setTitle(u.uid, e.target.value)}>{[...JOB_ROLES, ...(JOB_ROLES.some(r => r === u.title) ? [] : [u.title])].map(r => <option key={r}>{r}</option>)}</select></td>
            <td>{u.email}</td><td className="n">{money(salaries[u.uid]?.basic ?? 0)}</td><td className="n">{money(salaries[u.uid]?.allow ?? 0)}</td>
            <td className="n"><button className="btn sm" onClick={() => setActive(u.uid, !u.active)}>{u.active ? 'Deactivate' : 'Activate'}</button></td>
          </tr>))}
        {!staff.length && <tr><td colSpan={6} className="muted">No employees yet.</td></tr>}
      </tbody></table></section>
    </>
  )
}
