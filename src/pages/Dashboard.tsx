import { useStore } from '../store/useStore'
import { daysIn, initials, isLate, monthOf, prettyDate, today } from '../utils'

export default function Dashboard() {
  const { users, attendance, tasks, done } = useStore()
  const staff = users.filter(u => u.role === 'employee' && u.active)
  const t = today(), d = Number(t.slice(8)), m = monthOf(t)
  const rec = (uid: string) => attendance[`${uid}_${m}`]?.days?.[d]
  const present = staff.filter(u => rec(u.uid)?.s === 'P' || rec(u.uid)?.s === 'H').length
  const todays = tasks.filter(x => x.date === t)
  const slots = todays.reduce((n, x) => n + (x.assignee === 'all' ? staff.length : 1), 0)
  const doneToday = done.filter(x => todays.some(k => k.id === x.taskId)).length
  const pct = slots ? Math.round((doneToday / slots) * 100) : 0
  return (
    <>
      <header className="head"><div><h1>Dashboard</h1><p className="muted">{prettyDate(t)}</p></div></header>
      <section className="stats">
        <div className="stat"><span>Active employees</span><b>{staff.length}</b></div>
        <div className="stat"><span>Present today</span><b>{present}<small>/{staff.length}</small></b></div>
        <div className="stat"><span>Tasks today</span><b>{todays.length}</b></div>
        <div className="stat"><span>Task completion</span><b>{pct}%</b><div className="bar"><i style={{ width: pct + '%' }} /></div></div>
      </section>
      <section className="card">
        <h3>Today’s attendance</h3>
        <table><thead><tr><th>Employee</th><th>Status</th><th>Check in</th><th>Check out</th></tr></thead><tbody>
          {staff.map(u => { const r = rec(u.uid); return (
            <tr key={u.uid}><td><span className="avatar sm">{initials(u.name)}</span> {u.name}<small className="muted"> · {u.title}</small></td>
              <td><span className={'pill ' + (r?.s ?? 'N')}>{r?.s === 'P' ? 'Present' : r?.s === 'H' ? 'Half-day' : r?.s === 'L' ? 'Leave' : r?.s === 'A' ? 'Absent' : 'Not marked'}</span>{isLate(r?.in) && <span className="pill late">Late</span>}</td>
              <td>{r?.in ?? '–'}</td><td>{r?.out ?? '–'}</td></tr>) })}
          {!staff.length && <tr><td colSpan={4} className="muted">No employees yet. Add some in the Employees tab.</td></tr>}
        </tbody></table>
        <p className="muted tiny">Month has {daysIn(m)} days.</p>
      </section>
    </>
  )
}
