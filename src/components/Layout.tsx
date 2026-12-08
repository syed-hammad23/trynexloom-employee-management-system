import type { ReactNode } from 'react'
import { useStore } from '../store/useStore'
import Icon from './Icon'
import type { View } from '../types'
import { initials } from '../utils'
import { BD_ROLE } from '../types'

const ADMIN: [View, string][] = [['dashboard', 'Dashboard'], ['employees', 'Employees'], ['leads', 'Leads'], ['attendance', 'Attendance'], ['tasks', 'Tasks'], ['articles', 'Articles'], ['payroll', 'Payroll']]
const STAFF: [View, string][] = [['today', 'My day'], ['attendance', 'My attendance'], ['tasks', 'My tasks'], ['articles', 'Articles']]

export default function Layout({ admin, children }: { admin: boolean; children: ReactNode }) {
  const { view, setView, profile, logout } = useStore()
  return (
    <div className="shell">
      <aside className="side">
        <div className="brand"><span className="logo">T</span><div><b>Trynex Loom</b><small>Workforce</small></div></div>
        <nav>
          {(admin ? ADMIN : profile!.title === BD_ROLE ? [...STAFF.slice(0, 3), ['leads', 'Leads & clients'] as [View, string], STAFF[3]] : STAFF).map(([v, label]) => (
            <button key={v} className={view === v ? 'on' : ''} onClick={() => setView(v)}><Icon name={v} />{label}</button>
          ))}
        </nav>
        <div className="me">
          <span className="avatar">{initials(profile!.name)}</span>
          <div><b>{profile!.name}</b><small>{admin ? 'Administrator' : profile!.title}</small></div>
          <button className="ghost" title="Sign out" onClick={logout}><Icon name="logout" /></button>
        </div>
      </aside>
      <main className="main">{children}</main>
    </div>
  )
}
