const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY || 'AIzaSyAR1SyPN2SPjoV93NMehHX8saPwYslzP28',
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN || 'trynexloom-employee-management.firebaseapp.com',
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID || 'trynexloom-employee-management',
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET || 'trynexloom-employee-management.firebasestorage.app',
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID || '415644781093',
  appId: import.meta.env.VITE_FIREBASE_APP_ID || '1:415644781093:web:d3c08b65eb203f2f428dcc',
}

export const missingFirebaseConfig = [
  ['VITE_FIREBASE_API_KEY', firebaseConfig.apiKey],
  ['VITE_FIREBASE_AUTH_DOMAIN', firebaseConfig.authDomain],
  ['VITE_FIREBASE_PROJECT_ID', firebaseConfig.projectId],
  ['VITE_FIREBASE_STORAGE_BUCKET', firebaseConfig.storageBucket],
  ['VITE_FIREBASE_MESSAGING_SENDER_ID', firebaseConfig.messagingSenderId],
  ['VITE_FIREBASE_APP_ID', firebaseConfig.appId],
].filter(([, value]) => !value).map(([name]) => name)

export default firebaseConfig
