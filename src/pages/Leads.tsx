import { useState } from 'react'
import { useStore } from '../store/useStore'
import { LEAD_SOURCES, LEAD_STATUSES, type LeadStatus } from '../types'
import { money, today } from '../utils'

const blank = { company: '', contact: '', phone: '', email: '', source: 'LinkedIn' as string, value: '', status: 'Prospect' as LeadStatus, nextFollowUp: '' }

export default function Leads() {
  const { profile, leads, addLead, updateLead, addLeadNote, deleteLead } = useStore()
  const admin = profile!.role === 'admin'
  const [f, setF] = useState(blank), [filter, setFilter] = useState<'All' | LeadStatus>('All'), [open, setOpen] = useState<string | null>(null), [note, setNote] = useState('')
  const t = today()
  const active = leads.filter(l => l.status !== 'Won' && l.status !== 'Lost')
  const due = active.filter(l => l.nextFollowUp && l.nextFollowUp <= t)
  const list = leads.filter(l => filter === 'All' || l.status === filter).sort((a, b) => (a.nextFollowUp || '9') < (b.nextFollowUp || '9') ? -1 : 1)
  const submit = async (e: React.FormEvent) => { e.preventDefault(); await addLead({ ...f, value: Number(f.value) || 0 }); setF(blank) }
  const set = (k: keyof typeof blank) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => setF({ ...f, [k]: e.target.value })
  return (
    <>
      <header className="head"><div><h1>{admin ? 'Leads & clients' : 'Leads & client hunting'}</h1><p className="muted">Track prospects from first research to a signed client.</p></div></header>
      <section className="stats">
        <div className="stat"><span>Total leads</span><b>{leads.length}</b></div>
        <div className="stat"><span>In pipeline</span><b>{active.length}</b></div>
        <div className="stat"><span>Pipeline value</span><b>{money(active.reduce((s, l) => s + l.value, 0))}<small> PKR</small></b></div>
        <div className="stat"><span>Won</span><b>{leads.filter(l => l.status === 'Won').length}</b></div>
        <div className="stat"><span>Follow-ups due</span><b style={{ color: due.length ? 'var(--bad)' : undefined }}>{due.length}</b></div>
      </section>
      {!admin && (
        <form className="card form" onSubmit={submit}>
          <label>Company<input required value={f.company} onChange={set('company')} /></label>
          <label>Contact person<input value={f.contact} onChange={set('contact')} /></label>
          <label>Phone<input value={f.phone} onChange={set('phone')} /></label>
          <label>Email<input type="email" value={f.email} onChange={set('email')} /></label>
          <label>Source<select value={f.source} onChange={set('source')}>{LEAD_SOURCES.map(s => <option key={s}>{s}</option>)}</select></label>
          <label>Deal value (PKR)<input type="number" min={0} value={f.value} onChange={set('value')} /></label>
          <label>Stage<select value={f.status} onChange={set('status')}>{LEAD_STATUSES.map(s => <option key={s}>{s}</option>)}</select></label>
          <label>Next follow-up<input type="date" value={f.nextFollowUp} onChange={set('nextFollowUp')} /></label>
          <button className="btn primary">Add lead</button>
        </form>)}
      <div className="row" style={{ marginBottom: 14 }}>
        {(['All', ...LEAD_STATUSES] as const).map(s => <button key={s} className={'btn sm' + (filter === s ? ' primary' : '')} onClick={() => setFilter(s)}>{s}{s !== 'All' && ` (${leads.filter(l => l.status === s).length})`}</button>)}
      </div>
      <section className="card scroll"><table><thead><tr><th>Company</th>{admin && <th>Owner</th>}<th>Contact</th><th className="n">Value</th><th>Stage</th><th>Follow-up</th><th></th></tr></thead><tbody>
        {list.map(l => [
          <tr key={l.id}>
            <td><b>{l.company}</b><small className="muted">{l.source}</small></td>{admin && <td>{l.ownerName}</td>}
            <td>{l.contact || '–'}<small className="muted">{[l.phone, l.email].filter(Boolean).join(' · ')}</small></td>
            <td className="n">{money(l.value)}</td>
            <td><select value={l.status} onChange={e => updateLead(l.id, { status: e.target.value as LeadStatus })}>{LEAD_STATUSES.map(s => <option key={s}>{s}</option>)}</select></td>
            <td><input type="date" value={l.nextFollowUp} onChange={e => updateLead(l.id, { nextFollowUp: e.target.value })} style={l.nextFollowUp && l.nextFollowUp <= t && l.status !== 'Won' && l.status !== 'Lost' ? { borderColor: 'var(--bad)' } : undefined} /></td>
            <td className="n"><button className="btn sm" onClick={() => { setOpen(open === l.id ? null : l.id); setNote('') }}>Notes ({l.notes?.length ?? 0})</button></td>
          </tr>,
          open === l.id && <tr key={l.id + 'n'}><td colSpan={admin ? 7 : 6}>
            {(l.notes ?? []).map((n, i) => <p key={i} className="tiny"><span className="muted">{n.at}</span> — {n.text}</p>)}
            {!admin && <div className="row" style={{ marginTop: 8 }}><input style={{ flex: 1 }} placeholder="Add a call / meeting note…" value={note} onChange={e => setNote(e.target.value)} />
              <button className="btn sm primary" onClick={async () => { if (note.trim()) { await addLeadNote(l.id, note.trim()); setNote('') } }}>Add note</button>
              <button className="btn sm" onClick={() => deleteLead(l.id)}>Delete lead</button></div>}
          </td></tr>,
        ])}
        {!list.length && <tr><td colSpan={7} className="muted">No leads here yet.</td></tr>}
      </tbody></table></section>
    </>
  )
}
