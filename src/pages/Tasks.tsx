import { useState } from 'react'
import { useStore } from '../store/useStore'
import type { Task } from '../types'
import { prettyDate, today } from '../utils'

export default function Tasks() {
  const { profile, users, tasks, done, addTask, deleteTask, toggleDone } = useStore()
  const admin = profile!.role === 'admin', me = profile!.uid
  const [date, setDate] = useState(today())
  const [f, setF] = useState({ title: '', desc: '', assignee: 'all', priority: 'normal' as Task['priority'] })
  const staff = users.filter(u => u.role === 'employee' && u.active)
  const list = tasks.filter(t => t.date === date && (admin || t.assignee === 'all' || t.assignee === me))
  const nameOf = (uid: string) => users.find(u => u.uid === uid)?.name ?? 'Unknown'
  const isDone = (id: string, uid: string) => done.some(x => x.taskId === id && x.uid === uid)
  const submit = async (e: React.FormEvent) => { e.preventDefault(); await addTask({ ...f, date }); setF({ ...f, title: '', desc: '' }) }
  return (
    <>
      <header className="head"><div><h1>{admin ? 'Daily tasks' : 'My tasks'}</h1><p className="muted">{prettyDate(date)}</p></div><input type="date" value={date} onChange={e => e.target.value && setDate(e.target.value)} /></header>
      {admin && (
        <form className="card form" onSubmit={submit}>
          <label className="wide">Task<input required value={f.title} onChange={e => setF({ ...f, title: e.target.value })} /></label>
          <label className="wide">Details<input value={f.desc} onChange={e => setF({ ...f, desc: e.target.value })} /></label>
          <label>Assign to<select value={f.assignee} onChange={e => setF({ ...f, assignee: e.target.value })}>
            <option value="all">Everyone</option>{staff.map(u => <option key={u.uid} value={u.uid}>{u.name}</option>)}</select></label>
          <label>Priority<select value={f.priority} onChange={e => setF({ ...f, priority: e.target.value as Task['priority'] })}><option>low</option><option>normal</option><option>high</option></select></label>
          <button className="btn primary">Assign task</button>
        </form>)}
      <section className="card">
        {list.map(t => (
          <div key={t.id} className={'task ' + (!admin && isDone(t.id, me) ? 'done' : '')}>
            {!admin && <input type="checkbox" checked={isDone(t.id, me)} onChange={() => toggleDone(t.id)} />}
            <div><b>{t.title}</b>{t.desc && <p className="muted">{t.desc}</p>}
              {admin && <p className="tiny">{(t.assignee === 'all' ? staff : staff.filter(u => u.uid === t.assignee)).map(u =>
                <span key={u.uid} className={'chip ' + (isDone(t.id, u.uid) ? 'ok' : '')}>{isDone(t.id, u.uid) ? '✓ ' : ''}{u.name}</span>)}</p>}
              {admin && t.assignee !== 'all' && !staff.some(u => u.uid === t.assignee) && <p className="tiny muted">{nameOf(t.assignee)}</p>}
            </div>
            <span className={'pill pr-' + t.priority}>{t.priority}</span>
            {admin && <button className="btn sm" onClick={() => deleteTask(t.id)}>Delete</button>}
          </div>))}
        {!list.length && <p className="muted">No tasks for this date.</p>}
      </section>
    </>
  )
}
