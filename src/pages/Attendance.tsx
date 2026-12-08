import { useStore } from '../store/useStore'
import type { Code } from '../types'
import { daysIn, isOff, isLate, initials, calc, RULES } from '../utils'

const CYCLE: (Code | '')[] = ['', 'P', 'A', 'H', 'L']
const LABEL: Record<string, string> = { P: 'Present', A: 'Absent', H: 'Half-day', L: 'Leave' }

export default function Attendance() {
  const { profile, users, attendance, month, setMonth, setDay } = useStore()
  const admin = profile!.role === 'admin'
  const n = daysIn(month)
  const days = Array.from({ length: n }, (_, i) => i + 1)
  const picker = <input type="month" value={month} onChange={e => e.target.value && setMonth(e.target.value)} />

  if (!admin) {
    const rec = attendance[`${profile!.uid}_${month}`]?.days ?? {}
    return (
      <>
        <header className="head"><div><h1>My attendance</h1></div>{picker}</header>
        <section className="card"><table><thead><tr><th>Date</th><th>Status</th><th>In</th><th>Out</th></tr></thead><tbody>
          {days.map(d => { const r = rec[d]; const sun = isOff(month, d); return (
            <tr key={d}><td>{d}</td><td>{sun ? <span className="pill N">Weekend off</span> : <><span className={'pill ' + (r?.s ?? 'N')}>{r?.s ? LABEL[r.s] : '–'}</span>{isLate(r?.in) && <span className="pill late">Late</span>}</>}</td><td>{r?.in ?? '–'}</td><td>{r?.out ?? '–'}</td></tr>) })}
        </tbody></table></section>
      </>
    )
  }
  const staff = users.filter(u => u.role === 'employee' && u.active)
  return (
    <>
      <header className="head"><div><h1>Attendance</h1><p className="muted">Click a cell to cycle: Present → Absent → Half-day → Leave → blank. Weekends are off. Late = check-in after {RULES.lateAfter} (hover a cell for times).</p></div>{picker}</header>
      <section className="card scroll"><table className="grid"><thead><tr><th className="nm">Employee</th>{days.map(d => <th key={d}>{d}</th>)}<th>Late</th></tr></thead><tbody>
        {staff.map(u => { const rec = attendance[`${u.uid}_${month}`]?.days ?? {}; return (
          <tr key={u.uid}><td className="nm"><span className="avatar sm">{initials(u.name)}</span> {u.name}</td>
            {days.map(d => {
              if (isOff(month, d)) return <td key={d}><span className="cell off">–</span></td>
              const s = rec[d]?.s ?? ''
              const next = CYCLE[(CYCLE.indexOf(s) + 1) % CYCLE.length]
              return <td key={d}><button className={'cell ' + (s || 'N')} title={rec[d]?.in ? `In ${rec[d]?.in} · Out ${rec[d]?.out ?? '–'}` : ''} onClick={() => setDay(u.uid, d, next)}>{s || '·'}</button></td>
            })}<td><b>{calc(month, 0, 0, rec, undefined).late}</b></td></tr>) })}
        {!staff.length && <tr><td className="muted">No employees yet.</td></tr>}
      </tbody></table></section>
    </>
  )
}
