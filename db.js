// ═══════════════════════════════════════════════════════════
//  js/lib/db.js  — Firestore CRUD + Paginated Queries
// ═══════════════════════════════════════════════════════════

import { getDb } from "./firebase.js";
import { cache } from "./cache.js";

// ── WRITE: set (merge) ───────────────────────────────────────
export async function dbSet(col, id, data) {
  const db = getDb();
  if (!db) return;
  await db.collection(col).doc(id).set(data, { merge: true });
  cache.bust(col);
}

// ── READ: single document (with 5-min cache) ─────────────────
export async function dbGet(col, id) {
  const db = getDb();
  if (!db) return null;
  const key = `${col}/${id}`;
  const hit  = cache.get(key);
  if (hit) return hit;
  const doc    = await db.collection(col).doc(id).get();
  const result = doc.exists ? { id: doc.id, ...doc.data() } : null;
  if (result) cache.set(key, result);
  return result;
}

// ── WRITE: add new document (auto-id) ────────────────────────
export async function dbAdd(col, data) {
  const db = getDb();
  if (!db) return null;
  const ref = await db.collection(col).add({
    ...data,
    createdAt: window.firebase.firestore.FieldValue.serverTimestamp(),
  });
  cache.bust(col);
  return ref.id;
}

// ── WRITE: update existing document ──────────────────────────
export async function dbUpdate(col, id, data) {
  const db = getDb();
  if (!db) return;
  await db.collection(col).doc(id).update({
    ...data,
    updatedAt: window.firebase.firestore.FieldValue.serverTimestamp(),
  });
  cache.bust(`${col}/${id}`);
  cache.bust(col);
}

// ── WRITE: delete document ────────────────────────────────────
export async function dbDelete(col, id) {
  const db = getDb();
  if (!db) return;
  await db.collection(col).doc(id).delete();
  cache.bust(`${col}/${id}`);
  cache.bust(col);
}

// ── READ: paginated list ──────────────────────────────────────
// opts: { filters, orderBy, desc, limit, startAfter }
export async function dbList(col, opts = {}) {
  const db = getDb();
  if (!db) return { items: [], lastDoc: null };
  const {
    filters   = [],
    orderBy   = "createdAt",
    desc      = true,
    limit     = 20,
    startAfter = null,
  } = opts;

  let q = db.collection(col);
  filters.forEach(([field, op, val]) => { q = q.where(field, op, val); });
  q = q.orderBy(orderBy, desc ? "desc" : "asc").limit(limit);
  if (startAfter) q = q.startAfter(startAfter);

  const snap  = await q.get();
  const items = snap.docs.map(d => ({ id: d.id, ...d.data() }));
  const lastDoc = snap.docs[snap.docs.length - 1] || null;
  return { items, lastDoc };
}

// ── WRITE: increment a numeric field ─────────────────────────
export async function dbIncrement(col, id, field, amount = 1) {
  const db = getDb();
  if (!db) return;
  await db.collection(col).doc(id).update({
    [field]: window.firebase.firestore.FieldValue.increment(amount),
  });
}

// ── LISTEN: real-time snapshot listener ──────────────────────
// Returns an unsubscribe function.
export function dbListen(col, opts, callback) {
  const db = getDb();
  if (!db) return () => {};
  const { filters = [], orderBy = "createdAt", limit = 20 } = opts;
  let q = db.collection(col);
  filters.forEach(([f, op, v]) => { q = q.where(f, op, v); });
  q = q.orderBy(orderBy, "desc").limit(limit);
  return q.onSnapshot(snap => {
    callback(snap.docs.map(d => ({ id: d.id, ...d.data() })));
  });
}
