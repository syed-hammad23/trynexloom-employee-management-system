import { create } from 'zustand'
import { onAuthStateChanged, signInWithEmailAndPassword, signOut, createUserWithEmailAndPassword, getAuth } from 'firebase/auth'
import {
  collection, doc, getDoc, onSnapshot, query, where, orderBy, limit, setDoc, deleteDoc, addDoc, deleteField, arrayUnion, Unsubscribe,
} from 'firebase/firestore'
import { initializeApp, deleteApp } from 'firebase/app'
import { auth, db, firebaseConfig } from '../firebase'
import { BD_ROLE } from '../types'
import type { Adj, AttDoc, Article, Code, Done, Lead, Profile, Salary, Task, View } from '../types'
import { monthOf, nowTime, today } from '../utils'

interface State {
  ready: boolean
  profile: Profile | null
  noProfile: boolean
  view: View
  month: string
  users: Profile[]
  salaries: Record<string, Salary>
  attendance: Record<string, AttDoc>
  adjustments: Record<string, Adj>
  tasks: Task[]
  articles: Article[]
  done: Done[]
  leads: Lead[]
  toast: string
  setView: (v: View) => void
  setMonth: (m: string) => void
  notify: (m: string) => void
  init: () => void
  login: (email: string, pw: string) => Promise<void>
  logout: () => Promise<void>
  checkIn: () => Promise<void>
  checkOut: () => Promise<void>
  setDay: (uid: string, day: number, code: Code | '') => Promise<void>
  addEmployee: (p: { name: string; title: string; email: string; password: string; basic: number; allow: number }) => Promise<void>
  setActive: (uid: string, active: boolean) => Promise<void>
  setTitle: (uid: string, title: string) => Promise<void>
  addTask: (t: Omit<Task, 'id'>) => Promise<void>
  deleteTask: (id: string) => Promise<void>
  toggleDone: (taskId: string) => Promise<void>
  addArticle: (a: Omit<Article, 'id' | 'author' | 'date'>) => Promise<void>
  deleteArticle: (id: string) => Promise<void>
  saveAdj: (uid: string, a: Adj) => Promise<void>
  addLead: (l: Pick<Lead, 'company' | 'contact' | 'phone' | 'email' | 'source' | 'value' | 'status' | 'nextFollowUp'>) => Promise<void>
  updateLead: (id: string, patch: Partial<Lead>) => Promise<void>
  addLeadNote: (id: string, text: string) => Promise<void>
  deleteLead: (id: string) => Promise<void>
}

let unsubs: Unsubscribe[] = []
const stop = () => { unsubs.forEach(u => u()); unsubs = [] }
const mapDocs = <T,>(s: { docs: { id: string; data: () => unknown }[] }) => s.docs.map(d => ({ id: d.id, ...(d.data() as object) }) as T)

export const useStore = create<State>((set, get) => {
  const fail = (e: unknown) => set({ toast: e instanceof Error ? e.message : 'Something went wrong' })

  function subscribe(p: Profile, month: string) {
    stop()
    const admin = p.role === 'admin'
    const err = (e: Error) => fail(e)
    unsubs.push(onSnapshot(collection(db, 'users'), s => set({ users: s.docs.map(d => d.data() as Profile) }), err))
    unsubs.push(onSnapshot(query(collection(db, 'tasks'), orderBy('date', 'desc'), limit(200)), s => set({ tasks: mapDocs<Task>(s) }), err))
    unsubs.push(onSnapshot(query(collection(db, 'articles'), orderBy('date', 'desc'), limit(60)), s => set({ articles: mapDocs<Article>(s) }), err))
    const attQ = admin
      ? query(collection(db, 'attendance'), where('month', '==', month))
      : query(collection(db, 'attendance'), where('uid', '==', p.uid), where('month', '==', month))
    unsubs.push(onSnapshot(attQ, s => set({ attendance: Object.fromEntries(s.docs.map(d => [d.id, d.data() as AttDoc])) }), err))
    const doneQ = admin ? collection(db, 'taskdone') : query(collection(db, 'taskdone'), where('uid', '==', p.uid))
    unsubs.push(onSnapshot(doneQ, s => set({ done: mapDocs<Done>(s) }), err))
    if (admin || p.title === BD_ROLE) {
      const lq = admin ? collection(db, 'leads') : query(collection(db, 'leads'), where('ownerUid', '==', p.uid))
      unsubs.push(onSnapshot(lq, s => set({ leads: mapDocs<Lead>(s) }), err))
    }
    if (admin) {
      unsubs.push(onSnapshot(collection(db, 'salaries'), s => set({ salaries: Object.fromEntries(s.docs.map(d => [d.id, d.data() as Salary])) }), err))
      unsubs.push(onSnapshot(query(collection(db, 'adjustments'), where('month', '==', month)), s =>
        set({ adjustments: Object.fromEntries(s.docs.map(d => [d.data().uid as string, d.data() as Adj])) }), err))
    }
  }

  return {
    ready: false, profile: null, noProfile: false, view: 'today', month: monthOf(today()),
    users: [], salaries: {}, attendance: {}, adjustments: {}, tasks: [], articles: [], done: [], leads: [], toast: '',
    setView: view => set({ view }),
    notify: toast => set({ toast }),
    setMonth: month => { set({ month, attendance: {}, adjustments: {} }); const p = get().profile; if (p) subscribe(p, month) },

    init: () => {
      onAuthStateChanged(auth, async u => {
        if (!u) { stop(); set({ ready: true, profile: null, noProfile: false }); return }
        const snap = await getDoc(doc(db, 'users', u.uid))
        if (!snap.exists()) { set({ ready: true, profile: null, noProfile: true }); return }
        const profile = snap.data() as Profile
        set({ ready: true, profile, noProfile: false, view: profile.role === 'admin' ? 'dashboard' : 'today' })
        subscribe(profile, get().month)
      })
    },
    login: async (email, pw) => { try { await signInWithEmailAndPassword(auth, email, pw) } catch (e) { fail(e); throw e } },
    logout: async () => { stop(); await signOut(auth); set({ profile: null, noProfile: false }) },

    checkIn: async () => {
      const p = get().profile; if (!p) return
      const t = today(), m = monthOf(t)
      try { await setDoc(doc(db, 'attendance', `${p.uid}_${m}`), { uid: p.uid, month: m, days: { [Number(t.slice(8))]: { s: 'P', in: nowTime() } } }, { merge: true }); set({ toast: 'Checked in' }) } catch (e) { fail(e) }
    },
    checkOut: async () => {
      const p = get().profile; if (!p) return
      const t = today(), m = monthOf(t)
      try { await setDoc(doc(db, 'attendance', `${p.uid}_${m}`), { uid: p.uid, month: m, days: { [Number(t.slice(8))]: { out: nowTime() } } }, { merge: true }); set({ toast: 'Checked out' }) } catch (e) { fail(e) }
    },
    setDay: async (uid, day, code) => {
      const m = get().month
      try { await setDoc(doc(db, 'attendance', `${uid}_${m}`), { uid, month: m, days: { [day]: { s: code === '' ? deleteField() : code } } }, { merge: true }) } catch (e) { fail(e) }
    },

    addEmployee: async ({ name, title, email, password, basic, allow }) => {
      // Secondary app so the admin stays signed in while the account is created.
      const sec = initializeApp(firebaseConfig, 'secondary-' + Date.now())
      try {
        const sa = getAuth(sec)
        const cred = await createUserWithEmailAndPassword(sa, email, password)
        await signOut(sa)
        const uid = cred.user.uid
        await setDoc(doc(db, 'users', uid), { uid, name, title, email, role: 'employee', active: true })
        await setDoc(doc(db, 'salaries', uid), { basic, allow })
        set({ toast: `${name} added` })
      } catch (e) { fail(e); throw e } finally { await deleteApp(sec) }
    },
    setActive: async (uid, active) => { try { await setDoc(doc(db, 'users', uid), { active }, { merge: true }) } catch (e) { fail(e) } },

    setTitle: async (uid, title) => { try { await setDoc(doc(db, 'users', uid), { title }, { merge: true }); set({ toast: 'Role updated' }) } catch (e) { fail(e) } },

    addTask: async t => { try { await addDoc(collection(db, 'tasks'), t); set({ toast: 'Task assigned' }) } catch (e) { fail(e) } },
    deleteTask: async id => { try { await deleteDoc(doc(db, 'tasks', id)) } catch (e) { fail(e) } },
    toggleDone: async taskId => {
      const p = get().profile; if (!p) return
      const ref = doc(db, 'taskdone', `${taskId}_${p.uid}`)
      try {
        if (get().done.some(d => d.taskId === taskId && d.uid === p.uid)) await deleteDoc(ref)
        else await setDoc(ref, { taskId, uid: p.uid, at: Date.now() })
      } catch (e) { fail(e) }
    },

    addArticle: async a => {
      const p = get().profile; if (!p) return
      try { await addDoc(collection(db, 'articles'), { ...a, date: today(), author: p.name }); set({ toast: 'Article published' }) } catch (e) { fail(e) }
    },
    deleteArticle: async id => { try { await deleteDoc(doc(db, 'articles', id)) } catch (e) { fail(e) } },
    saveAdj: async (uid, a) => {
      const m = get().month
      try { await setDoc(doc(db, 'adjustments', `${uid}_${m}`), { uid, month: m, ...a }, { merge: true }) } catch (e) { fail(e) }
    },
    addLead: async l => {
      const p = get().profile; if (!p) return
      try { await addDoc(collection(db, 'leads'), { ...l, ownerUid: p.uid, ownerName: p.name, notes: [], createdAt: today() }); set({ toast: 'Lead added' }) } catch (e) { fail(e) }
    },
    updateLead: async (id, patch) => { try { await setDoc(doc(db, 'leads', id), patch, { merge: true }) } catch (e) { fail(e) } },
    addLeadNote: async (id, text) => {
      try { await setDoc(doc(db, 'leads', id), { notes: arrayUnion({ at: new Date().toISOString().slice(0, 16).replace('T', ' '), text }) }, { merge: true }) } catch (e) { fail(e) }
    },
    deleteLead: async id => { try { await deleteDoc(doc(db, 'leads', id)) } catch (e) { fail(e) } },
  }
})
