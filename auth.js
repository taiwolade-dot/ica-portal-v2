// ═══════════════════════════════════════════════════════════
//  js/lib/auth.js  — Authentication + RBAC Helpers
// ═══════════════════════════════════════════════════════════

import { getAuth, getDb, DEMO, IS_DEMO, isAdmin } from "./firebase.js";

// ── AUTH STATE ───────────────────────────────────────────────
let _currentUser = null;           // enriched profile object
const _listeners  = new Set();     // subscribers to auth changes

export function getCurrentUser() { return _currentUser; }

// Subscribe to auth state changes. Returns an unsubscribe function.
export function onUserChange(fn) {
  _listeners.add(fn);
  return () => _listeners.delete(fn);
}

function _emit() {
  _listeners.forEach(fn => fn(_currentUser));
}

// ── INIT: attach Firebase onAuthStateChanged ─────────────────
export async function initAuth() {
  const auth = getAuth();
  if (!auth) return; // demo mode — login handled manually in loginWithEmail

  auth.onAuthStateChanged(async (fbUser) => {
    if (fbUser) {
      // Fetch Firestore profile to get role, status, etc.
      const db      = getDb();
      let   profile = null;
      if (db) {
        try {
          const doc = await db.collection("users").doc(fbUser.uid).get();
          if (doc.exists) profile = doc.data();
        } catch (e) { console.warn("Profile fetch failed:", e.message); }
      }
      _currentUser = {
        uid:     fbUser.uid,
        email:   fbUser.email,
        ...(profile || {}),
        isAdmin: isAdmin(profile?.role || "member"),
      };
    } else {
      _currentUser = null;
    }
    _emit();
  });
}

// ── LOGIN ────────────────────────────────────────────────────
export async function loginWithEmail(email, password) {
  if (IS_DEMO) return _demoLogin(email, password);
  const auth = getAuth();
  const cred  = await auth.signInWithEmailAndPassword(email, password);
  // onAuthStateChanged will fire and update _currentUser automatically
  return cred.user;
}

// ── LOGOUT ───────────────────────────────────────────────────
export async function logout() {
  _currentUser = null;
  _emit();
  const auth = getAuth();
  if (auth) {
    try { await auth.signOut(); } catch {}
  }
}

// ── REGISTER ─────────────────────────────────────────────────
export async function registerWithEmail(email, password, profileData) {
  if (IS_DEMO) {
    throw new Error("Registration is disabled in demo mode. Please configure Firebase first.");
  }
  const auth = getAuth();
  const db   = getDb();
  const cred = await auth.createUserWithEmailAndPassword(email, password);

  if (db) {
    await db.collection("users").doc(cred.user.uid).set({
      ...profileData,
      uid:        cred.user.uid,
      email,
      role:       "member",
      level:      "Explorer",
      score:      0,
      projects:   0,
      status:     "pending",     // requires admin activation
      verified:   false,
      joinedAt:   window.firebase.firestore.FieldValue.serverTimestamp(),
      lastActive: window.firebase.firestore.FieldValue.serverTimestamp(),
    });
    // Sign out immediately — pending accounts cannot log in until activated
    await auth.signOut();
  }
  return cred.user;
}

// ── DEMO LOGIN (no Firebase needed) ──────────────────────────
async function _demoLogin(email, password) {
  // Check admin
  if (email === DEMO.admin.email && password === DEMO.admin.password) {
    _currentUser = { ...DEMO.users[0], uid: "u1", isAdmin: true };
    _emit();
    return _currentUser;
  }
  // Check demo members (all share password "member123")
  const demoUser = DEMO.users.find(u => u.email === email);
  if (demoUser && password === DEMO.memberPassword) {
    if (demoUser.status === "pending") {
      throw new Error("Your account is pending admin approval. Please wait for activation.");
    }
    _currentUser = { ...demoUser, uid: demoUser.id, isAdmin: false };
    _emit();
    return _currentUser;
  }
  throw new Error("Invalid credentials. For demo accounts use password: member123");
}
