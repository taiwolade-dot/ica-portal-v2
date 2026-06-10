# InChristAlone Portal v2
## Faith · Innovation · Impact

Production-ready, harmonized, security-hardened vanilla HTML/CSS/JS portal.
Zero build tools. Works on Acode + Termux. Deploys to Netlify or Firebase Hosting.

---

## FILE STRUCTURE

```
ica-portal-v2/
├── index.html              Entry point + all screen templates
├── manifest.json           PWA manifest
├── sw.js                   Service Worker (offline)
├── netlify.toml            Netlify config + security headers
├── firebase.json           Firebase Hosting + rules config
├── .firebaserc             Firebase project alias
├── firestore.rules         Firestore security rules
├── storage.rules           Storage security rules
├── ARCHITECTURE.md         System design + Firestore schemas
├── README.md               This file
├── css/
│   └── style.css           Complete stylesheet + dark mode
└── js/
    ├── app.js              Root router + auth + portal shells
    ├── ui.js               Shared DOM component builders
    ├── lib/
    │   ├── firebase.js     Firebase init + config + mock data
    │   └── db.js           Firestore + cache + validator + auth + storage
    └── views/
        └── views.js        All screen renderers
```

---

## WHAT WAS UPGRADED IN v2

| Area        | v1                  | v2                              |
|-------------|---------------------|---------------------------------|
| JS structure| Flat files          | Modular lib/ + views/           |
| Duplicates  | Repeated logic      | Single source in ui.js          |
| CSS         | No tokens           | Design tokens + dark mode       |
| Security    | Basic rules         | Production RBAC rules           |
| Storage     | No validation       | MIME type + size enforced       |
| Performance | No caching          | Cache layer + Service Worker    |
| PWA         | None                | manifest.json + sw.js           |
| Validation  | None                | Full validator.js               |
| Firestore   | No pagination       | Paginated + debounced queries   |
| UI          | Basic               | Skeletons + empty states        |
| Accessibility| None               | ARIA labels + roles             |
| Dark mode   | None                | Auto via prefers-color-scheme   |

---

## STEP-BY-STEP DEPLOYMENT

### STEP 1 — Configure Firebase

1a. Create Firebase Project
- Go to https://console.firebase.google.com
- Add project, name it: inchristalone-portal

1b. Enable Authentication
- Authentication > Get started > Email/Password > Enable > Save

1c. Create Firestore Database
- Firestore Database > Create database > Test mode
- Region: europe-west1 (closest to Nigeria)
- Rules tab: paste contents of firestore.rules > Publish

1d. Enable Storage
- Storage > Get started > Done
- Rules tab: paste contents of storage.rules > Publish

1e. Get Your Firebase Config
- Project settings > Your apps > </> Web > Register app: ICA Portal
- Copy the firebaseConfig object shown

1f. Paste config into js/lib/firebase.js
Open in Acode and replace the FIREBASE_CONFIG block:

  export const FIREBASE_CONFIG = {
    apiKey:            "AIzaSy...",
    authDomain:        "inchristalone-portal.firebaseapp.com",
    projectId:         "inchristalone-portal",
    storageBucket:     "inchristalone-portal.appspot.com",
    messagingSenderId: "1234567890",
    appId:             "1:1234567890:web:abcdef"
  };

1g. Create Admin Account
- Authentication > Users > Add user
- Email: admin@inchristalone.com | Password: your strong password
- Copy the UID shown after creation

1h. Mark User as Admin in Firestore
- Firestore > + Start collection
- Collection ID: admins
- Document ID: paste the UID from step 1g
- Field: email (string) = admin@inchristalone.com
- Save

1i. Update .firebaserc
Replace YOUR_FIREBASE_PROJECT_ID with: inchristalone-portal

---

### STEP 2 — Set Up GitHub (Termux)

  pkg update && pkg install git -y
  git config --global user.name "Rev. Taiwo Jacob Lade"
  git config --global user.email "taiwo@inchristalone.com"

Create GitHub repository:
- github.com > + > New repository
- Name: inchristalone-portal > Public > Create
- Copy the repository URL

Push from Termux:
  cd /path/to/ica-portal-v2
  git init
  git add .
  git commit -m "Launch: InChristAlone Portal v2"
  git branch -M main
  git remote add origin https://github.com/yourname/inchristalone-portal.git
  git push -u origin main

For GitHub password use a Personal Access Token:
- GitHub > Settings > Developer settings > Personal access tokens
- Generate > check repo scope > Copy token
- Use as password when git prompts

---

### STEP 3 — Deploy to Netlify (Recommended)

1. netlify.com > Sign up with GitHub (free)
2. Add new site > Import an existing project > GitHub
3. Select: inchristalone-portal
4. Build command: (leave empty)
5. Publish directory: .
6. Deploy site

Live in 30 seconds. Every git push auto-redeploys in ~20 seconds.

Custom domain: Netlify > Domain management > Add custom domain > inchristalone.org

---

### STEP 4 — Deploy to Firebase Hosting (Alternative)

  pkg install nodejs -y
  npm install -g firebase-tools
  firebase login --no-localhost
  firebase use inchristalone-portal
  firebase deploy

Live at: https://inchristalone-portal.web.app

---

### STEP 5 — Daily Update Workflow (Acode + Termux)

  cd /path/to/ica-portal-v2
  git add .
  git commit -m "Update: what you changed"
  git push
  # Netlify auto-deploys in ~20 seconds

---

## DEMO LOGIN CREDENTIALS

Role        | Email                          | Password
Super Admin | admin@inchristalone.com        | ICA@Admin2026
Member      | esther@gmail.com               | member123
Member      | david@gmail.com                | member123
Member      | grace@gmail.com                | member123

Demo mode works without Firebase. All data is mock data from js/lib/firebase.js

---

## SECURITY SUMMARY

- Firebase Auth: no passwords stored client-side
- Admin verification: server-side via /admins/{uid} Firestore collection
- RBAC: rules check role on server, never trust client-supplied role
- Input validation: all inputs sanitized before Firestore writes
- File uploads: MIME type + size enforced in Storage Rules
- XSS: user content uses textContent (never innerHTML with user data)
- CSP headers: Content Security Policy set in netlify.toml
- Security headers: X-Frame-Options, nosniff, Referrer-Policy all set

---

## PERFORMANCE FEATURES

- Skeleton loaders shown while data loads
- sessionStorage cache layer (5-min TTL) reduces Firestore reads
- Debounced search (300ms) prevents excessive queries
- Paginated lists (20 per page)
- Service Worker caches app shell for instant repeat loads
- ES6 modules for browser-native code splitting
- No bundler = zero build overhead

---

## TECH STACK

Layer          | Technology
Frontend       | Vanilla HTML5, CSS3, ES6 Modules
Database       | Firebase Firestore
Authentication | Firebase Auth (Email/Password)
File Storage   | Firebase Storage
AI             | Anthropic Claude API (claude-sonnet-4)
Hosting        | Netlify (primary) / Firebase Hosting
PWA            | manifest.json + Service Worker
Dev Tools      | Acode (Android) + Termux

---

## BRAND TOKENS

Token      | Value     | Usage
--blue     | #0B2E59   | Primary brand, headers
--gold     | #C69214   | Accent, CTAs, highlights
Font Serif | Playfair Display | Headings, names
Font Sans  | Montserrat       | Body, labels, buttons

Dark mode: automatic via prefers-color-scheme

---

InChristAlone Digital & AI Solutions
Rev. Taiwo Jacob Lade - Senior Pastor, Victory Baptist Church, Lokotiye
Pastors Fellowship Chairman, FCT Baptist Conference
