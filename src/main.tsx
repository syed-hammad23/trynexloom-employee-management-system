import React from 'react'
import ReactDOM from 'react-dom/client'
import './styles.css'

const root = document.getElementById('root')
if (!root) throw new Error('Root element #root was not found')

const firebaseConfig = [
  ['VITE_FIREBASE_API_KEY', import.meta.env.VITE_FIREBASE_API_KEY],
  ['VITE_FIREBASE_AUTH_DOMAIN', import.meta.env.VITE_FIREBASE_AUTH_DOMAIN],
  ['VITE_FIREBASE_PROJECT_ID', import.meta.env.VITE_FIREBASE_PROJECT_ID],
  ['VITE_FIREBASE_STORAGE_BUCKET', import.meta.env.VITE_FIREBASE_STORAGE_BUCKET],
  ['VITE_FIREBASE_MESSAGING_SENDER_ID', import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID],
  ['VITE_FIREBASE_APP_ID', import.meta.env.VITE_FIREBASE_APP_ID],
] as const

const appRoot = ReactDOM.createRoot(root)
const missingConfig = firebaseConfig.filter(([, value]) => !value).map(([name]) => name)

if (missingConfig.length) {
  appRoot.render(
    <main className="config-error">
      <section>
        <h1>Firebase is not configured</h1>
        <p>This app needs Firebase settings to start. Add the following GitHub repository secrets, then rerun the “Deploy to GitHub Pages” workflow:</p>
        <ul>{missingConfig.map(name => <li key={name}><code>{name}</code></li>)}</ul>
        <p>For local development, set these values in your <code>.env</code> file using <code>.env.example</code>.</p>
      </section>
    </main>,
  )
} else {
  appRoot.render(<div className="splash">Loading…</div>)
  import('./App')
    .then(({ default: App }) => appRoot.render(<React.StrictMode><App /></React.StrictMode>))
    .catch(error => {
      console.error('Failed to start the application', error)
      appRoot.render(
        <main className="config-error">
          <section>
            <h1>Unable to start the app</h1>
            <p>Check the browser console for details, then verify the Firebase configuration.</p>
          </section>
        </main>,
      )
    })
}
