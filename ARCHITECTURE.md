# InChristAlone Portal v2 — Master Architecture Document

## A. SYSTEM ARCHITECTURE

```
┌─────────────────────────────────────────────────────────────┐
│                    INCHRISTALONE PORTAL v2                  │
│                   Faith · Innovation · Impact               │
└─────────────────────────────────────────────────────────────┘

┌───────────────┐     ┌───────────────┐     ┌───────────────┐
│  PUBLIC ZONE  │     │  MEMBER ZONE  │     │  ADMIN ZONE   │
│               │     │               │     │               │
│ Landing Page  │────▶│ Dashboard     │     │ Dashboard     │
│ Login Screen  │     │ Profile Mgmt  │     │ User Mgmt     │
│ Register Form │     │ Resources     │     │ Approvals     │
│ Featured Work │     │ Events        │     │ Analytics     │
│ Church Dir.   │     │ Academy       │     │ Audit Logs    │
│ Missions Dir. │     │ Missions      │     │ Notifications │
│ Events Board  │     │ Notifications │     │ Settings      │
└───────────────┘     └───────────────┘     └───────────────┘
        │                     │                     │
        └─────────────────────┼─────────────────────┘
                              │
              ┌───────────────▼───────────────┐
              │        FIREBASE BACKEND        │
              │                               │
              │  Auth ──▶ Email/Password       │
              │  Auth ──▶ Google OAuth         │
              │  Firestore ──▶ Database        │
              │  Storage  ──▶ Files/Media      │
              │  Functions──▶ (future)         │
              └───────────────────────────────┘
```

---

## B. FOLDER STRUCTURE v2

```
ica-portal-v2/
│
├── index.html              ← Entry point (all screen templates)
├── manifest.json           ← PWA manifest
├── sw.js                   ← Service Worker (offline cache)
├── netlify.toml            ← Netlify deploy config
├── firebase.json           ← Firebase Hosting config
├── .firebaserc             ← Firebase project alias
├── firestore.rules         ← Firestore security rules
├── storage.rules           ← Storage security rules
│
├── css/
│   ├── style.css           ← Global styles + design tokens
│   ├── themes.css          ← Light/dark theme variables
│   └── components.css      ← Reusable UI components
│
├── js/
│   ├── app.js              ← Root: boot, router, auth guard
│   │
│   ├── lib/                ← Core libraries (no UI)
│   │   ├── firebase.js     ← Firebase init + config
│   │   ├── db.js           ← All Firestore CRUD helpers
│   │   ├── storage.js      ← All Storage upload helpers
│   │   ├── auth.js         ← Auth helpers + RBAC
│   │   ├── validator.js    ← Input validation + sanitization
│   │   ├── cache.js        ← Client-side cache layer
│   │   └── utils.js        ← Pure utility functions
│   │
│   ├── ui.js               ← Shared DOM component builders
│   │
│   └── views/              ← Screen renderers
│       ├── landing.js      ← Public landing page
│       ├── auth.js         ← Login + Register screens
│       ├── member.js       ← Member portal shell + nav
│       ├── admin.js        ← Admin dashboard shell + nav
│       ├── profile.js      ← Profile view + edit
│       ├── resources.js    ← Resource library + uploads
│       ├── events.js       ← Events + registration
│       ├── academy.js      ← Courses + enrollment
│       ├── directory.js    ← Churches + Ministries directory
│       ├── missions.js     ← Digital missions center
│       ├── search.js       ← Global search engine
│       ├── notifications.js← Notification center
│       └── ai.js           ← AI Assistant modal
│
└── assets/
    └── icons/
        └── logo.svg        ← Brand logo
```

---

## C. FIRESTORE COLLECTION SCHEMAS

### /users/{uid}
```json
{
  "uid":          "string (Firebase Auth UID)",
  "name":         "string",
  "email":        "string",
  "phone":        "string",
  "photoURL":     "string (Storage URL)",
  "coverURL":     "string (Storage URL)",
  "bio":          "string (max 500 chars)",
  "role":         "enum: super_admin | admin | coordinator | member",
  "level":        "enum: Explorer | Innovator | Creator | Leader | Ambassador",
  "score":        "number (reputation points)",
  "church":       "string",
  "denomination": "string",
  "school":       "string",
  "location":     "string",
  "country":      "string",
  "skills":       "array<string>",
  "socialLinks":  { "twitter": "", "linkedin": "", "github": "", "website": "" },
  "status":       "enum: active | pending | suspended",
  "verified":     "boolean",
  "joinedAt":     "Timestamp",
  "lastActive":   "Timestamp",
  "projectCount": "number",
  "downloadCount":"number",
  "followerCount":"number",
  "badge":        "string (emoji)",
  "notifications":"boolean"
}
```

### /resources/{resourceId}
```json
{
  "id":           "string (auto-generated)",
  "title":        "string",
  "description":  "string",
  "type":         "enum: website|app|ai_tool|ebook|video|audio|graphic|ministry|sermon|template|software",
  "category":     "enum: evangelism|discipleship|worship|education|technology|finance|leadership",
  "tags":         "array<string>",
  "creatorId":    "string (uid)",
  "creatorName":  "string (denormalized)",
  "fileURL":      "string (Storage URL)",
  "thumbnailURL": "string",
  "demoURL":      "string",
  "downloadURL":  "string",
  "price":        "number (0 = free)",
  "currency":     "string (NGN|USD)",
  "license":      "enum: free|paid|ministry_use|open_source",
  "status":       "enum: pending|approved|rejected|archived",
  "featured":     "boolean",
  "likeCount":    "number",
  "viewCount":    "number",
  "downloadCount":"number",
  "commentCount": "number",
  "rejectionNote":"string",
  "createdAt":    "Timestamp",
  "updatedAt":    "Timestamp",
  "approvedAt":   "Timestamp",
  "approvedBy":   "string (uid)"
}
```

### /churches/{churchId}
```json
{
  "id":           "string",
  "name":         "string",
  "denomination": "string",
  "pastor":       "string",
  "email":        "string",
  "phone":        "string",
  "address":      "string",
  "city":         "string",
  "state":        "string",
  "country":      "string",
  "website":      "string",
  "logoURL":      "string",
  "memberCount":  "number",
  "verified":     "boolean",
  "adminId":      "string (uid)",
  "createdAt":    "Timestamp"
}
```

### /ministries/{ministryId}
```json
{
  "id":           "string",
  "name":         "string",
  "type":         "enum: evangelism|missions|media|youth|women|men|children|education",
  "description":  "string",
  "leaderId":     "string (uid)",
  "leaderName":   "string",
  "churchId":     "string (optional)",
  "country":      "string",
  "website":      "string",
  "logoURL":      "string",
  "verified":     "boolean",
  "createdAt":    "Timestamp"
}
```

### /events/{eventId}
```json
{
  "id":           "string",
  "title":        "string",
  "description":  "string",
  "type":         "enum: conference|webinar|bootcamp|workshop|training|outreach",
  "mode":         "enum: physical|online|hybrid",
  "organizer":    "string",
  "organizerId":  "string (uid)",
  "venue":        "string",
  "city":         "string",
  "zoomLink":     "string",
  "startDate":    "Timestamp",
  "endDate":      "Timestamp",
  "registrationDeadline": "Timestamp",
  "capacity":     "number",
  "registeredCount":"number",
  "fee":          "number (0 = free)",
  "currency":     "string",
  "flyerURL":     "string",
  "status":       "enum: upcoming|ongoing|completed|cancelled",
  "featured":     "boolean",
  "tags":         "array<string>",
  "createdAt":    "Timestamp"
}
```

### /registrations/{regId}
```json
{
  "eventId":      "string",
  "userId":       "string (uid)",
  "userName":     "string",
  "userEmail":    "string",
  "userPhone":    "string",
  "status":       "enum: registered|attended|cancelled",
  "paymentStatus":"enum: free|paid|pending",
  "paymentRef":   "string",
  "registeredAt": "Timestamp"
}
```

### /courses/{courseId}
```json
{
  "id":           "string",
  "title":        "string",
  "description":  "string",
  "instructorId": "string (uid)",
  "instructorName":"string",
  "level":        "enum: Beginner|Intermediate|Advanced",
  "category":     "string",
  "modules":      "number",
  "duration":     "string (e.g. 4 weeks)",
  "price":        "number",
  "currency":     "string",
  "thumbnailURL": "string",
  "enrolledCount":"number",
  "rating":       "number",
  "status":       "enum: draft|published|archived",
  "createdAt":    "Timestamp"
}
```

### /payments/{paymentId}
```json
{
  "userId":       "string",
  "userName":     "string",
  "email":        "string",
  "amount":       "number",
  "currency":     "string",
  "purpose":      "enum: course|resource|event|membership|donation",
  "referenceId":  "string (course/resource/event ID)",
  "gateway":      "enum: paystack|flutterwave|selar|opay",
  "reference":    "string (gateway transaction ref)",
  "status":       "enum: pending|success|failed|refunded",
  "createdAt":    "Timestamp"
}
```

### /donations/{donationId}
```json
{
  "donorId":      "string (uid, optional for anonymous)",
  "donorName":    "string",
  "donorEmail":   "string",
  "amount":       "number",
  "currency":     "string",
  "message":      "string",
  "anonymous":    "boolean",
  "gateway":      "string",
  "reference":    "string",
  "status":       "enum: pending|success|failed",
  "createdAt":    "Timestamp"
}
```

### /notifications/{notificationId}
```json
{
  "userId":       "string (uid, 'all' for broadcast)",
  "title":        "string",
  "body":         "string",
  "type":         "enum: approval|rejection|event|announcement|system",
  "read":         "boolean",
  "actionUrl":    "string",
  "createdAt":    "Timestamp"
}
```

### /activityLogs/{logId}
```json
{
  "actorId":      "string (uid)",
  "actorName":    "string",
  "actorRole":    "string",
  "action":       "string (e.g. approved_resource, suspended_user)",
  "targetId":     "string",
  "targetType":   "string",
  "details":      "string",
  "ip":           "string",
  "createdAt":    "Timestamp"
}
```

### /announcements/{announcementId}
```json
{
  "title":        "string",
  "body":         "string",
  "authorId":     "string (uid)",
  "authorName":   "string",
  "imageURL":     "string",
  "pinned":       "boolean",
  "audience":     "enum: all|members|admins|coordinators",
  "publishedAt":  "Timestamp",
  "expiresAt":    "Timestamp"
}
```

---

## D. RBAC — ROLE-BASED ACCESS CONTROL

```
Role            │ Read Public │ Read Members │ Upload │ Approve │ Manage Users │ Admin Panel
────────────────┼─────────────┼──────────────┼────────┼─────────┼──────────────┼────────────
Public (no auth)│     ✅      │      ❌      │   ❌   │   ❌    │      ❌      │     ❌
Explorer        │     ✅      │      ✅      │   ✅   │   ❌    │      ❌      │     ❌
Innovator       │     ✅      │      ✅      │   ✅   │   ❌    │      ❌      │     ❌
Creator         │     ✅      │      ✅      │   ✅   │   ❌    │      ❌      │     ❌
Coordinator     │     ✅      │      ✅      │   ✅   │   ✅    │   Chapter    │   Limited
Admin           │     ✅      │      ✅      │   ✅   │   ✅    │      ✅      │     ✅
Super Admin     │     ✅      │      ✅      │   ✅   │   ✅    │      ✅      │     ✅ FULL
```

---

## E. PERFORMANCE STRATEGY

### Firestore Query Optimization
- Use composite indexes for multi-field queries
- Always paginate: `limit(20)` + `startAfter(lastDoc)`
- Denormalize frequently-read data (creatorName, avatarURL in resource docs)
- Use `onSnapshot` only for real-time feeds; use `get()` for static data
- Cache Firestore results in sessionStorage for 5 minutes

### Loading Strategy
- Show skeleton loaders before data arrives
- Lazy-load view modules with dynamic `import()`
- Load Firebase SDK only when config is real (not demo mode)
- Preload Google Fonts with `<link rel="preload">`

### Image/File Strategy
- Upload to Firebase Storage with path: `resources/{uid}/{timestamp}-{filename}`
- Generate thumbnails via Cloud Functions (future)
- Serve images via Firebase CDN automatically

---

## F. SECURITY HARDENING CHECKLIST

✅ All inputs sanitized with DOMPurify-equivalent before storage
✅ File uploads restricted by MIME type + size in Storage Rules
✅ Admin role verified server-side via /admins Firestore collection
✅ Firestore rules never trust client-side role claims
✅ All user-generated content escaped before DOM insertion
✅ Passwords never stored client-side
✅ Auth token verified on every privileged Firestore write
✅ Rate limiting handled at Netlify edge level
✅ Security headers set in netlify.toml
✅ CORS policy locked to own domain in production

---

## G. FUTURE SCALING ROADMAP

### Phase 1 (Now) — Core Portal
- Member registration + profiles
- Resource uploads + approval workflow
- Events management
- Admin dashboard

### Phase 2 (Month 2-3) — Community
- Comment system on resources
- Prayer request wall
- Direct messaging
- Chapter management

### Phase 3 (Month 4-6) — Commerce
- Full Paystack integration for paid resources
- Creator earnings wallet + withdrawals
- Subscription tiers
- Selar product sync

### Phase 4 (Month 6-12) — Scale
- Firebase Cloud Functions for email notifications
- Algolia search integration (full-text)
- Progressive Web App (offline support)
- Native Android wrapper (Capacitor.js)
- API for third-party integrations

---

*InChristAlone Digital & AI Solutions*
*Rev. Taiwo Jacob Lade — Senior Pastor, Victory Baptist Church*
