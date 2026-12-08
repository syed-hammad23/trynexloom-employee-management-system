import React from 'react'
import ReactDOM from 'react-dom/client'
import './styles.css'
import { missingFirebaseConfig } from './firebaseConfig'

const root = document.getElementById('root')
if (!root) throw new Error('Root element #root was not found')

const appRoot = ReactDOM.createRoot(root)

if (missingFirebaseConfig.length) {
  appRoot.render(
    <main className="config-error">
      <section>
        <h1>Firebase is not configured</h1>
        <p>This app needs Firebase settings to start. Add the following GitHub repository secrets, then rerun the “Deploy to GitHub Pages” workflow:</p>
        <ul>{missingFirebaseConfig.map(name => <li key={name}><code>{name}</code></li>)}</ul>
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
