import { useStore } from '../store/useStore'
import { isLate, isOff, monthOf, prettyDate, today, RULES } from '../utils'

export default function Today() {
  const { profile, attendance, tasks, done, articles, checkIn, checkOut, toggleDone } = useStore()
  const t = today(), d = Number(t.slice(8)), p = profile!
  const rec = attendance[`${p.uid}_${monthOf(t)}`]?.days?.[d]
  const weekend = isOff(monthOf(t), d)
  const mine = tasks.filter(x => x.date === t && (x.assignee === 'all' || x.assignee === p.uid))
  const isDone = (id: string) => done.some(x => x.taskId === id && x.uid === p.uid)
  const art = articles.find(a => a.date === t) ?? articles[0]
  return (
    <>
      <header className="head"><div><h1>Hello, {p.name.split(' ')[0]}</h1><p className="muted">{prettyDate(t)}</p></div></header>
      <section className="grid2">
        <div className="card">
          <h3>Attendance</h3>
          <div className="times">
            <div><span>Check in</span><b>{rec?.in ?? '–'}</b></div>
            <div><span>Check out</span><b>{rec?.out ?? '–'}</b></div>
          </div>
          <div className="row">
            <button className="btn primary" disabled={weekend || !!rec?.in} onClick={checkIn}>Check in</button>
            <button className="btn" disabled={weekend || !rec?.in || !!rec?.out} onClick={checkOut}>Check out</button>
          </div>
          <p className="muted tiny" style={{ marginTop: 12 }}>{weekend ? 'Weekend – office closed.' : `Office ${RULES.officeStart}–${RULES.officeEnd}. Check-in after ${RULES.lateAfter} counts as late.`} {isLate(rec?.in) && <span className="pill late">Late today</span>}</p>
        </div>
        <div className="card">
          <h3>Today’s tasks <span className="count">{mine.filter(x => isDone(x.id)).length}/{mine.length}</span></h3>
          {mine.map(x => (
            <label key={x.id} className={'task ' + (isDone(x.id) ? 'done' : '')}>
              <input type="checkbox" checked={isDone(x.id)} onChange={() => toggleDone(x.id)} />
              <div><b>{x.title}</b>{x.desc && <p className="muted">{x.desc}</p>}</div>
              <span className={'pill pr-' + x.priority}>{x.priority}</span>
            </label>))}
          {!mine.length && <p className="muted">No tasks assigned for today.</p>}
        </div>
      </section>
      {art && <section className="card article"><span className="pill N">{art.topic || 'Article'}</span><h2>{art.title}</h2><p className="muted tiny">{prettyDate(art.date)} · {art.author}</p><p className="body">{art.body}</p></section>}
    </>
  )
}
