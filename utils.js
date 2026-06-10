// ═══════════════════════════════════════════════════════════
//  js/lib/utils.js  — Pure Utility Functions
// ═══════════════════════════════════════════════════════════

// Format a Firestore Timestamp or date string
export function formatDate(ts) {
  if (!ts) return "";
  const d = ts.toDate ? ts.toDate() : new Date(ts);
  return d.toLocaleDateString("en-NG", { day:"numeric", month:"short", year:"numeric" });
}

// Human-readable time ago
export function timeAgo(ts) {
  if (!ts) return "";
  const d   = ts.toDate ? ts.toDate() : new Date(ts);
  const sec = Math.floor((Date.now() - d.getTime()) / 1000);
  if (sec < 60)    return `${sec}s ago`;
  if (sec < 3600)  return `${Math.floor(sec / 60)}m ago`;
  if (sec < 86400) return `${Math.floor(sec / 3600)}h ago`;
  return `${Math.floor(sec / 86400)}d ago`;
}

// Format a number as Nigerian Naira
export function formatNaira(amount) {
  if (!amount || amount === 0) return "Free";
  return "₦" + Number(amount).toLocaleString("en-NG");
}

// Get initials from a full name
export function initials(name = "") {
  return name
    .split(" ")
    .map(w => w[0] || "")
    .join("")
    .slice(0, 2)
    .toUpperCase();
}

// Convert a string to a URL-safe slug
export function slugify(str = "") {
  return str.toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
}

// Debounce a function call
export function debounce(fn, ms = 300) {
  let timer;
  return (...args) => {
    clearTimeout(timer);
    timer = setTimeout(() => fn(...args), ms);
  };
}

// Generate a short unique ID
export function generateId() {
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
}

// Clamp a number between min and max
export function clamp(val, min, max) {
  return Math.min(max, Math.max(min, val));
}

// Calculate a percentage, clamped 0–100
export function pct(val, max) {
  if (!max) return 0;
  return clamp(Math.round((val / max) * 100), 0, 100);
}

// Group an array of objects by a key
export function groupBy(arr, key) {
  return arr.reduce((acc, item) => {
    const k = item[key];
    (acc[k] = acc[k] || []).push(item);
    return acc;
  }, {});
}

// Truncate a string to maxLen with ellipsis
export function truncate(str = "", maxLen = 80) {
  return str.length > maxLen ? str.slice(0, maxLen) + "…" : str;
}
