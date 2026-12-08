import { useEffect } from 'react'
import { useStore } from './store/useStore'
import Layout from './components/Layout'
import Login from './pages/Login'
import Dashboard from './pages/Dashboard'
import Today from './pages/Today'
import Employees from './pages/Employees'
import Attendance from './pages/Attendance'
import Tasks from './pages/Tasks'
import Articles from './pages/Articles'
import Payroll from './pages/Payroll'
import Leads from './pages/Leads'

export default function App() {
  const { ready, profile, noProfile, view, init, toast, notify, logout } = useStore()
  useEffect(() => { init() }, [init])
  useEffect(() => { if (!toast) return; const t = setTimeout(() => notify(''), 3500); return () => clearTimeout(t) }, [toast, notify])

  if (!ready) return <div className="splash">Loading…</div>
  if (noProfile) return (
    <div className="login-wrap"><div className="login-card">
      <h2>No profile found</h2>
      <p className="muted">Your account exists but has no profile in Firestore. Ask the administrator to set it up (see README).</p>
      <button className="btn" onClick={logout}>Sign out</button>
    </div></div>
  )
  if (!profile) return <><Login />{toast && <div className="toast">{toast}</div>}</>

  const admin = profile.role === 'admin'
  const pages = { dashboard: Dashboard, today: Today, employees: Employees, attendance: Attendance, tasks: Tasks, articles: Articles, payroll: Payroll, leads: Leads }
  const Page = pages[view]
  return <Layout admin={admin}><Page />{toast && <div className="toast">{toast}</div>}</Layout>
}
