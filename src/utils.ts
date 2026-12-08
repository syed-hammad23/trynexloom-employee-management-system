import type { Adj, Day } from './types'

const pad = (n: number) => String(n).padStart(2, '0')
export const today = () => { const d = new Date(); return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}` }
export const nowTime = () => { const d = new Date(); return `${pad(d.getHours())}:${pad(d.getMinutes())}` }
export const monthOf = (date: string) => date.slice(0, 7)
export const daysIn = (m: string) => { const [y, mo] = m.split('-').map(Number); return new Date(y, mo, 0).getDate() }
export const isOff = (m: string, d: number) => { const [y, mo] = m.split('-').map(Number); const w = new Date(y, mo - 1, d).getDay(); return w === 0 || w === 6 } // Saturday & Sunday off
export const isLate = (inTime?: string) => !!inTime && inTime > RULES.lateAfter
export const money = (n: number) => Math.round(n).toLocaleString('en-PK')
export const initials = (n: string) => n.split(' ').map(w => w[0]).slice(0, 2).join('').toUpperCase()
export const prettyDate = (d: string) => new Date(d + 'T00:00').toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })

// Pay rules
export const RULES = { divisor: 26, shiftHours: 7, otMultiplier: 2, officeStart: '11:00', officeEnd: '18:00', lateAfter: '11:30', latesPerDayOff: 5 }

export function calc(month: string, basic: number, allow: number, days: Record<string, Day> | undefined, adj: Adj | undefined) {
  const cur = monthOf(today())
  const last = month < cur ? daysIn(month) : month === cur ? Number(today().slice(8)) : 0
  let P = 0, A = 0, H = 0, L = 0, late = 0
  for (let d = 1; d <= last; d++) {
    if (isOff(month, d)) continue
    const s = days?.[d]?.s
    if (s === 'P') P++; else if (s === 'H') H++; else if (s === 'L') L++; else A++
    if ((s === 'P' || s === 'H') && isLate(days?.[d]?.in)) late++
  }
  const daily = basic / RULES.divisor
  const lateDays = Math.floor(late / RULES.latesPerDayOff)
  const deduction = (A + H * 0.5 + lateDays) * daily
  const ot = (adj?.ot ?? 0) * (daily / RULES.shiftHours) * RULES.otMultiplier
  const bonus = adj?.bonus ?? 0, adv = adj?.adv ?? 0
  const gross = basic + allow + bonus + ot
  return { P, A, H, L, late, lateDays, deduction, ot, bonus, adv, gross, net: Math.max(0, gross - deduction - adv) }
}
