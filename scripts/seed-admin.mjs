// One-time script: creates the admin login and its Firestore profile.
// Usage: npm run seed:admin   (needs serviceAccountKey.json in the project root)
import admin from 'firebase-admin'
import { readFileSync } from 'node:fs'

const EMAIL = 'admin@yopmail.com'
const PASSWORD = 'admin123'

const key = JSON.parse(readFileSync(new URL('../serviceAccountKey.json', import.meta.url)))
admin.initializeApp({ credential: admin.credential.cert(key) })

let user
try { user = await admin.auth().getUserByEmail(EMAIL); await admin.auth().updateUser(user.uid, { password: PASSWORD }) }
catch { user = await admin.auth().createUser({ email: EMAIL, password: PASSWORD, displayName: 'Administrator' }) }

await admin.firestore().collection('users').doc(user.uid).set({
  uid: user.uid, name: 'Administrator', title: 'Admin', email: EMAIL, role: 'admin', active: true,
})
console.log('Admin ready:', EMAIL, user.uid)
