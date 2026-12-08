export type Role = 'admin' | 'employee'
export type Code = 'P' | 'A' | 'H' | 'L'
export interface Profile { uid: string; name: string; title: string; email: string; role: Role; active: boolean }
export interface Salary { basic: number; allow: number }
export interface Day { s?: Code; in?: string; out?: string }
export interface AttDoc { uid: string; month: string; days: Record<string, Day> }
export interface Adj { ot?: number; bonus?: number; adv?: number }
export interface Task { id: string; title: string; desc: string; date: string; assignee: string; priority: 'low' | 'normal' | 'high' }
export interface Article { id: string; title: string; topic: string; body: string; date: string; author: string }
export interface Done { id: string; taskId: string; uid: string }
export type View = 'dashboard' | 'today' | 'leads' | 'employees' | 'attendance' | 'tasks' | 'articles' | 'payroll'

export const JOB_ROLES = ['Business Development and Sales', 'CTO', 'Project Manager', 'Developer', 'SQA', 'Accounts', 'HR'] as const
export const BD_ROLE = 'Business Development and Sales'
export const LEAD_STATUSES = ['Prospect', 'Contacted', 'Meeting', 'Proposal', 'Won', 'Lost'] as const
export type LeadStatus = typeof LEAD_STATUSES[number]
export const LEAD_SOURCES = ['LinkedIn', 'Referral', 'Cold call', 'Website', 'Event', 'Other'] as const
export interface LeadNote { at: string; text: string }
export interface Lead {
  id: string; ownerUid: string; ownerName: string; company: string; contact: string; phone: string; email: string
  source: string; value: number; status: LeadStatus; nextFollowUp: string; notes: LeadNote[]; createdAt: string
}
