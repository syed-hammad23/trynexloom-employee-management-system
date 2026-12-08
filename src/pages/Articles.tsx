import { useState } from 'react'
import { useStore } from '../store/useStore'
import { prettyDate } from '../utils'

export default function Articles() {
  const { profile, articles, addArticle, deleteArticle } = useStore()
  const admin = profile!.role === 'admin'
  const [f, setF] = useState({ title: '', topic: '', body: '' })
  const submit = async (e: React.FormEvent) => { e.preventDefault(); await addArticle(f); setF({ title: '', topic: '', body: '' }) }
  return (
    <>
      <header className="head"><div><h1>Articles</h1><p className="muted">{admin ? 'Write a daily article for your team on any topic.' : 'Daily reading from management.'}</p></div></header>
      {admin && (
        <form className="card form" onSubmit={submit}>
          <label className="wide">Title<input required value={f.title} onChange={e => setF({ ...f, title: e.target.value })} /></label>
          <label>Topic<input value={f.topic} onChange={e => setF({ ...f, topic: e.target.value })} placeholder="Safety, Quality, Motivation…" /></label>
          <label className="full">Article<textarea required rows={7} value={f.body} onChange={e => setF({ ...f, body: e.target.value })} /></label>
          <button className="btn primary">Publish today</button>
        </form>)}
      {articles.map(a => (
        <section key={a.id} className="card article">
          <div className="between"><span className="pill N">{a.topic || 'Article'}</span>{admin && <button className="btn sm" onClick={() => deleteArticle(a.id)}>Delete</button>}</div>
          <h2>{a.title}</h2><p className="muted tiny">{prettyDate(a.date)} · {a.author}</p><p className="body">{a.body}</p>
        </section>))}
      {!articles.length && <section className="card"><p className="muted">No articles yet.</p></section>}
    </>
  )
}
