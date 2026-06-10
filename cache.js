// ═══════════════════════════════════════════════════════════
//  js/lib/cache.js  — Client-side sessionStorage Cache
// ═══════════════════════════════════════════════════════════

const CACHE_TTL = 5 * 60 * 1000; // 5 minutes
const PREFIX    = "ica:";

export const cache = {
  get(key) {
    try {
      const raw = sessionStorage.getItem(PREFIX + key);
      if (!raw) return null;
      const { data, ts } = JSON.parse(raw);
      if (Date.now() - ts > CACHE_TTL) { this.bust(key); return null; }
      return data;
    } catch { return null; }
  },
  set(key, data) {
    try {
      sessionStorage.setItem(PREFIX + key, JSON.stringify({ data, ts: Date.now() }));
    } catch {}
  },
  bust(key) {
    try {
      const full = PREFIX + key;
      Object.keys(sessionStorage)
        .filter(k => k.startsWith(full))
        .forEach(k => sessionStorage.removeItem(k));
    } catch {}
  },
  clear() {
    try {
      Object.keys(sessionStorage)
        .filter(k => k.startsWith(PREFIX))
        .forEach(k => sessionStorage.removeItem(k));
    } catch {}
  }
};
