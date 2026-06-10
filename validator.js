// ═══════════════════════════════════════════════════════════
//  js/lib/validator.js  — Input Validation + Sanitization
// ═══════════════════════════════════════════════════════════

// Strip HTML tags and dangerous characters from any user input
export function sanitize(str = "") {
  return String(str)
    .replace(/</g,  "&lt;")
    .replace(/>/g,  "&gt;")
    .replace(/"/g,  "&quot;")
    .replace(/'/g,  "&#x27;")
    .replace(/\//g, "&#x2F;")
    .trim();
}

// Sanitize every string field on an object
export function sanitizeObj(obj) {
  const out = {};
  for (const [k, v] of Object.entries(obj)) {
    out[k] = typeof v === "string" ? sanitize(v) : v;
  }
  return out;
}

// Individual field validators — each returns an error string or null
export const validate = {
  required(val, label = "Field") {
    if (!val || !String(val).trim()) return `${label} is required.`;
    return null;
  },
  email(val) {
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(val).trim()))
      return "Enter a valid email address.";
    return null;
  },
  minLen(val, min, label = "Field") {
    if (String(val).trim().length < min)
      return `${label} must be at least ${min} characters.`;
    return null;
  },
  maxLen(val, max, label = "Field") {
    if (String(val).trim().length > max)
      return `${label} must not exceed ${max} characters.`;
    return null;
  },
  match(a, b, label = "Passwords") {
    if (a !== b) return `${label} do not match.`;
    return null;
  },
  phone(val) {
    if (val && !/^\+?[\d\s\-()]{7,15}$/.test(String(val).trim()))
      return "Enter a valid phone number.";
    return null;
  },
  url(val) {
    if (!val || !String(val).trim()) return null; // optional field
    try { new URL(val); return null; }
    catch { return "Enter a valid URL starting with https://"; }
  },
  fileSize(file, maxMB = 5) {
    if (file.size > maxMB * 1024 * 1024)
      return `File must be under ${maxMB}MB.`;
    return null;
  },
  fileType(file, allowed = ["image/jpeg","image/png","image/webp"]) {
    if (!allowed.includes(file.type))
      return `File type not allowed. Accepted: ${allowed.join(", ")}`;
    return null;
  },
};

// Run an array of validator results — return first error or null
export function runValidators(rules = []) {
  for (const err of rules) { if (err) return err; }
  return null;
}
