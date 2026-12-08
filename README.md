# Trynex Loom – Attendance, Tasks, Articles & Payroll

React + TypeScript + Zustand frontend, Firebase (Auth + Firestore) backend.

## 1. Firebase setup
1. Create a project at console.firebase.google.com.
2. **Authentication → Sign-in method**: enable *Email/Password*.
3. **Firestore Database**: create a database, then paste `firestore.rules` into the Rules tab and publish.
4. Copy `.env.example` to `.env` for local development. It contains the current Firebase web app config; replace the values to use another Firebase project.
5. For GitHub Pages, set **Settings → Pages → Build and deployment → Source** to **GitHub Actions**, then rerun the **Deploy to GitHub Pages** workflow.

## 2. Create the admin (one time)
1. Firebase console → Project settings → Service accounts → *Generate new private key*. Save the file as `serviceAccountKey.json` in the project root (never commit it).
2. Run `npm install` then `npm run seed:admin`.
3. Sign in with **admin@yopmail.com / admin123**, then change the password in Firebase Authentication (it is weak and is written in the seed script).

## 3. Run
```
npm install
npm run dev        # local
npm run build      # production build in dist/
firebase deploy    # if you use Firebase Hosting (firebase init hosting, public dir = dist)
```

## How it works
- **Admin**: dashboard, add employees (creates their login + salary), edit attendance grid, assign daily tasks, publish daily articles, run payroll and print payslips.
- **Employee**: check in / check out, see today's tasks and tick them off, read articles, view own attendance.
- Salaries live in a separate admin-only collection, so employees can never read them.
- Office hours 11:00 AM – 6:00 PM, Saturday and Sunday off. Check-in after 11:30 is **late**; every 5 lates in a month deducts 1 day's pay.
- Other pay rules (divisor 26, 7-hour shift for overtime, 2x overtime) are in `RULES` in `src/utils.ts`.
- The interface uses a light theme regardless of the device's color-scheme preference.
