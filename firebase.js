// ═══════════════════════════════════════════════════════════
//  js/lib/firebase.js  — Firebase Init + Config
//  PASTE YOUR REAL CONFIG below to go live.
//  Without it, the app runs in DEMO MODE with mock data.
// ═══════════════════════════════════════════════════════════

/// Import the functions you need from the SDKs you need
import { initializeApp } from "firebase/app";
// TODO: Add SDKs for Firebase products that you want to use
// https://firebase.google.com/docs/web/setup#available-libraries

// Your web app's Firebase configuration
const firebaseConfig = {
  apiKey: "AIzaSyDYSVh1I7q-1DbNATjvz2K_XYUrvvMA3sc",
  authDomain: "ica-portal-eafeb.firebaseapp.com",
  projectId: "ica-portal-eafeb",
  storageBucket: "ica-portal-eafeb.firebasestorage.app",
  messagingSenderId: "694530323071",
  appId: "1:694530323071:web:18a66d47e7afa90904054a"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);

// ── FIREBASE SDK LOADER ─────────────────────────────────────
let _auth = null, _db = null, _storage = null, _ready = false;

const SDK_URLS = [
  "https://www.gstatic.com/firebasejs/10.12.2/firebase-app-compat.js",
  "https://www.gstatic.com/firebasejs/10.12.2/firebase-auth-compat.js",
  "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore-compat.js",
  "https://www.gstatic.com/firebasejs/10.12.2/firebase-storage-compat.js",
];

function loadScript(src) {
  return new Promise((res, rej) => {
    if (document.querySelector(`script[src="${src}"]`)) { res(); return; }
    const s = document.createElement("script");
    s.src = src; s.onload = res; s.onerror = rej;
    document.head.appendChild(s);
  });
}

export async function initFirebase() {
  if (_ready) return { auth: _auth, db: _db, storage: _storage };
  if (IS_DEMO) { _ready = true; return { auth: null, db: null, storage: null }; }
  await Promise.all(SDK_URLS.map(loadScript));
  if (!window.firebase.apps?.length) window.firebase.initializeApp(FIREBASE_CONFIG);
  _auth    = window.firebase.auth();
  _db      = window.firebase.firestore();
  _storage = window.firebase.storage();
  // Enable Firestore offline persistence
  try { await _db.enablePersistence({ synchronizeTabs: true }); } catch {}
  _ready = true;
  return { auth: _auth, db: _db, storage: _storage };
}

export const getAuth    = () => _auth;
export const getDb      = () => _db;
export const getStorage = () => _storage;

// ── DEMO / MOCK DATA ────────────────────────────────────────
export const DEMO = {
  admin: { email: "admin@inchristalone.com", password: "ICA@Admin2026" },
  memberPassword: "member123",

  users: [
    { id:"u1", name:"Rev. Taiwo Jacob Lade", email:"taiwo@inchristalone.com", role:"super_admin", level:"Ambassador", score:4820, projects:23, church:"Victory Baptist Church", denomination:"Baptist", school:"NBTS Ogbomoso", location:"Lokotiye, Kwara", country:"Nigeria", avatar:"TJL", badge:"👑", status:"active", joinedAt:"Jan 2025", skills:["AI","Firebase","React","Python"], bio:"Senior Pastor & Founder of InChristAlone Digital & AI Solutions. Passionate about equipping the Nigerian church with digital tools.", verified:true },
    { id:"u2", name:"Esther Okafor",         email:"esther@gmail.com",         role:"member",      level:"Creator",    score:2310, projects:11, church:"First Baptist Church, Garki", denomination:"Baptist", school:"University of Abuja", location:"Abuja, FCT",   country:"Nigeria", avatar:"EO",  badge:"🎨", status:"active", joinedAt:"Mar 2025", skills:["Graphics","Content","AI"], bio:"Digital creator passionate about faith-based content and AI tools.", verified:true },
    { id:"u3", name:"David Nwachukwu",       email:"david@gmail.com",          role:"coordinator", level:"Leader",     score:3150, projects:17, church:"Calvary Baptist Church",      denomination:"Baptist", school:"LASU",                location:"Lagos",       country:"Nigeria", avatar:"DN",  badge:"⭐", status:"active", joinedAt:"Feb 2025", skills:["Web Dev","Leadership","Training"], bio:"Club Coordinator for Lagos chapter, passionate about digital discipleship.", verified:true },
    { id:"u4", name:"Grace Adeleke",         email:"grace@gmail.com",          role:"member",      level:"Innovator",  score:980,  projects:5,  church:"Grace Community Church",      denomination:"Anglican", school:"UI Ibadan",            location:"Ibadan, Oyo", country:"Nigeria", avatar:"GA",  badge:"🚀", status:"active", joinedAt:"Apr 2025", skills:["Evangelism","Social Media"], bio:"Youth leader and digital evangelist.", verified:false },
    { id:"u5", name:"Samuel Bello",          email:"samuel@gmail.com",          role:"member",      level:"Explorer",   score:340,  projects:2,  church:"Nazareth Baptist",            denomination:"Baptist", school:"FCT College",          location:"Abuja, FCT",  country:"Nigeria", avatar:"SB",  badge:"🌱", status:"pending",joinedAt:"May 2025", skills:["HTML","CSS"], bio:"Aspiring web developer and church media volunteer.", verified:false },
  ],

  resources: [
    { id:"r1", title:"AI Sermon Research Assistant",   type:"ai_tool",  category:"education",    creatorId:"u1", creatorName:"Rev. Taiwo Jacob Lade", likes:142, views:890,  downloads:67,  tags:["AI","Ministry","Sermon"],           color:"#C69214", status:"approved", createdAt:"May 2025", price:0,      desc:"A Claude-powered tool helping pastors research and structure sermon content with biblical accuracy.", featured:true  },
    { id:"r2", title:"FaithTune – Christian Music App",type:"app",      category:"worship",      creatorId:"u1", creatorName:"Rev. Taiwo Jacob Lade", likes:211, views:1340, downloads:89,  tags:["Music","App","Christian"],           color:"#0B2E59", status:"approved", createdAt:"Apr 2025", price:0,      desc:"A Christian music streaming and rewards platform with AI-powered recommendations.",                  featured:true  },
    { id:"r3", title:"Church Management Dashboard",    type:"website",  category:"technology",   creatorId:"u3", creatorName:"David Nwachukwu",       likes:98,  views:560,  downloads:44,  tags:["Church","Dashboard","Web"],          color:"#2a7a4b", status:"approved", createdAt:"Apr 2025", price:5000,   desc:"Complete church admin dashboard with member management, attendance and finance tracking.",            featured:false },
    { id:"r4", title:"AI Prompt Bible Pack",           type:"ebook",    category:"discipleship", creatorId:"u2", creatorName:"Esther Okafor",         likes:77,  views:430,  downloads:120, tags:["AI","Bible","Prompts"],              color:"#7b3fa0", status:"pending",  createdAt:"Jun 2025", price:2500,   desc:"150+ curated AI prompts for Bible study, devotionals, and ministry content creation.",                featured:false },
    { id:"r5", title:"Digital Evangelism Toolkit",     type:"ministry", category:"evangelism",   creatorId:"u4", creatorName:"Grace Adeleke",         likes:55,  views:310,  downloads:38,  tags:["Evangelism","Digital","Ministry"],   color:"#c04e2a", status:"approved", createdAt:"Mar 2025", price:0,      desc:"A comprehensive set of digital resources for online and offline evangelism.",                         featured:false },
    { id:"r6", title:"Youth Discipleship App",         type:"app",      category:"discipleship", creatorId:"u5", creatorName:"Samuel Bello",          likes:34,  views:205,  downloads:19,  tags:["Youth","Discipleship","App"],        color:"#1a6b8a", status:"pending",  createdAt:"Jun 2025", price:0,      desc:"A mobile app for youth discipleship with Bible quizzes, devotionals and community features.",         featured:false },
  ],

  events: [
    { id:"e1", title:"AI for Ministry – Abuja Training",    startDate:"June 26, 2026",    type:"conference", mode:"physical", venue:"First Baptist Church, Garki, Abuja", registered:87,  capacity:120, fee:0,     status:"upcoming", featured:true  },
    { id:"e2", title:"Code, Create & Christ Teen Bootcamp", startDate:"July 12–14, 2026", type:"bootcamp",   mode:"physical", venue:"Victory Baptist Church, Lokotiye",   registered:34,  capacity:50,  fee:0,     status:"upcoming", featured:true  },
    { id:"e3", title:"Digital Missions Webinar",            startDate:"July 20, 2026",    type:"webinar",    mode:"online",   venue:"Online (Zoom)",                       registered:210, capacity:500, fee:0,     status:"upcoming", featured:false },
    { id:"e4", title:"AI Tools for Pastors Workshop",       startDate:"August 5, 2026",   type:"workshop",   mode:"physical", venue:"NBTS Ogbomoso",                       registered:62,  capacity:80,  fee:3500,  status:"upcoming", featured:false },
  ],

  courses: [
    { id:"c1", title:"Introduction to AI for Christians",          modules:8,  enrolled:234, level:"Beginner",     badge:"🎓", price:0,    currency:"NGN", rating:4.8 },
    { id:"c2", title:"Building Ministry Websites",                  modules:12, enrolled:189, level:"Intermediate", badge:"💻", price:5000, currency:"NGN", rating:4.6 },
    { id:"c3", title:"AI Tools for Pastors",                        modules:6,  enrolled:156, level:"Beginner",     badge:"✝️",price:3500, currency:"NGN", rating:4.9 },
    { id:"c4", title:"Digital Entrepreneurship for Kingdom Impact", modules:10, enrolled:98,  level:"Advanced",     badge:"🌍",price:8000, currency:"NGN", rating:4.5 },
  ],

  churches: [
    { id:"ch1", name:"Victory Baptist Church",      denomination:"Baptist",  pastor:"Rev. Taiwo Jacob Lade", city:"Lokotiye, Kwara",  country:"Nigeria", verified:true  },
    { id:"ch2", name:"First Baptist Church, Garki", denomination:"Baptist",  pastor:"Rev. James Okafor",      city:"Abuja, FCT",       country:"Nigeria", verified:true  },
    { id:"ch3", name:"Calvary Baptist Church",       denomination:"Baptist",  pastor:"Rev. Paul Nwachukwu",   city:"Lagos",            country:"Nigeria", verified:false },
    { id:"ch4", name:"Grace Community Church",       denomination:"Anglican", pastor:"Rev. Emmanuel Adeleke", city:"Ibadan, Oyo",      country:"Nigeria", verified:false },
  ],

  announcements: [
    { id:"a1", title:"FCT Pastors Retreat – June 26", body:"All pastors are invited to the AI & Ministry retreat at First Baptist Church, Garki, Abuja. Registration is free.", pinned:true,  publishedAt:"Jun 9, 2026" },
    { id:"a2", title:"New AI Tools Module Released",   body:"The AI Tools for Pastors module has been updated with 3 new lessons on sermon research using Claude AI.",       pinned:false, publishedAt:"Jun 5, 2026" },
  ],

  stats: {
    totalMembers:   2841,
    churches:       289,
    schools:        134,
    resources:      1047,
    events:         63,
    revenue:        "₦4.2M",
    pendingResources: 2,
    pendingMembers:   1,
  }
};

// ── LEVEL SYSTEM ────────────────────────────────────────────
export const LEVELS = [
  { name:"Explorer",   min:0,    color:"#6b7280", icon:"🌱", perks:"Basic access" },
  { name:"Innovator",  min:500,  color:"#2563eb", icon:"💡", perks:"Unlock AI tools" },
  { name:"Creator",    min:1500, color:"#7c3aed", icon:"🎨", perks:"Upload unlimited resources" },
  { name:"Leader",     min:3000, color:"#c69214", icon:"⭐", perks:"Monetize content" },
  { name:"Ambassador", min:4000, color:"#0B2E59", icon:"👑", perks:"Full platform access" },
];

export const ROLES = {
  SUPER_ADMIN: "super_admin",
  ADMIN:       "admin",
  COORDINATOR: "coordinator",
  MEMBER:      "member",
};

export const getLevelInfo  = (level) => LEVELS.find(l => l.name === level) || LEVELS[0];
export const getLevelColor = (level) => getLevelInfo(level).color;
export const getLevelIcon  = (level) => getLevelInfo(level).icon;

export const canApprove    = (role) => [ROLES.SUPER_ADMIN, ROLES.ADMIN, ROLES.COORDINATOR].includes(role);
export const isAdmin       = (role) => [ROLES.SUPER_ADMIN, ROLES.ADMIN].includes(role);
export const isSuperAdmin  = (role) => role === ROLES.SUPER_ADMIN;
