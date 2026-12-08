import { useState } from 'react'
import { useStore } from '../store/useStore'
import { calc, money, RULES } from '../utils'

function NumInput({ value, onSave }: { value?: number; onSave: (n: number) => void }) {
  const [v, setV] = useState<string | null>(null)
  return <input className="num" type="number" min={0} value={v ?? (value ? String(value) : '')} onChange={e => setV(e.target.value)}
    onBlur={() => { if (v !== null) { onSave(Number(v) || 0); setV(null) } }} />
}

export default function Payroll() {
  const { users, salaries, attendance, adjustments, month, setMonth, saveAdj } = useStore()
  const staff = users.filter(u => u.role === 'employee' && u.active)
  const rows = staff.map(u => ({ u, c: calc(month, salaries[u.uid]?.basic ?? 0, salaries[u.uid]?.allow ?? 0, attendance[`${u.uid}_${month}`]?.days, adjustments[u.uid]), basic: salaries[u.uid]?.basic ?? 0, allow: salaries[u.uid]?.allow ?? 0 }))
  const total = rows.reduce((s, r) => s + r.c.net, 0)
  return (
    <>
      <header className="head noprint"><div><h1>Payroll</h1><p className="muted">Daily rate = basic ÷ {RULES.divisor}. Weekends off. Unmarked working days count as absent. Every {RULES.latesPerDayOff} lates (check-in after {RULES.lateAfter}) = 1 day deducted. Overtime at {RULES.otMultiplier}× on a {RULES.shiftHours}-hour day.</p></div>
        <div className="row"><input type="month" value={month} onChange={e => e.target.value && setMonth(e.target.value)} /><button className="btn primary" onClick={() => window.print()}>Print payslips</button></div></header>
      <section className="card scroll noprint"><table><thead><tr><th>Employee</th><th className="n">P</th><th className="n">H</th><th className="n">L</th><th className="n">A</th><th className="n">Late</th><th>OT hrs</th><th>Bonus</th><th>Advance</th><th className="n">Gross</th><th className="n">Deductions</th><th className="n">Net pay</th></tr></thead><tbody>
        {rows.map(({ u, c }) => { const a = adjustments[u.uid]; return (
          <tr key={u.uid}><td>{u.name}</td><td className="n">{c.P}</td><td className="n">{c.H}</td><td className="n">{c.L}</td><td className="n">{c.A}</td><td className="n">{c.late}</td>
            <td><NumInput value={a?.ot} onSave={n => saveAdj(u.uid, { ot: n })} /></td><td><NumInput value={a?.bonus} onSave={n => saveAdj(u.uid, { bonus: n })} /></td><td><NumInput value={a?.adv} onSave={n => saveAdj(u.uid, { adv: n })} /></td>
            <td className="n">{money(c.gross)}</td><td className="n">{money(c.deduction + c.adv)}</td><td className="n"><b>{money(c.net)}</b></td></tr>) })}
        <tr><td colSpan={11}><b>Total payroll</b></td><td className="n"><b>{money(total)}</b></td></tr>
      </tbody></table></section>
      <section className="slips">
        {rows.map(({ u, c, basic, allow }) => (
          <div key={u.uid} className="slip card">
            <h3>Trynex Loom — Payslip · {month}</h3>
            <p className="muted">{u.name} · {u.title}</p>
            <table><tbody>
              <tr><td>Basic salary</td><td className="n">{money(basic)}</td></tr><tr><td>Allowances</td><td className="n">{money(allow)}</td></tr>
              <tr><td>Overtime</td><td className="n">{money(c.ot)}</td></tr><tr><td>Bonus</td><td className="n">{money(c.bonus)}</td></tr>
              <tr><td>Absence / late deduction ({c.A + c.H / 2 + c.lateDays} days)</td><td className="n">− {money(c.deduction)}</td></tr><tr><td>Late arrivals</td><td className="n">{c.late} ({c.lateDays} day off)</td></tr><tr><td>Advance recovered</td><td className="n">− {money(c.adv)}</td></tr>
              <tr className="net"><td>Net pay</td><td className="n">PKR {money(c.net)}</td></tr>
            </tbody></table>
          </div>))}
      </section>
    </>
  )
}
