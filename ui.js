// ═══════════════════════════════════════════════════════════
//  js/ui.js  — Shared DOM Component Builders
//  No framework. Pure document.createElement.
// ═══════════════════════════════════════════════════════════

import { getLevelColor, getLevelIcon } from "./lib/firebase.js";
import { formatNaira, pct, initials } from "./lib/utils.js";

/* ── TEMPLATE CLONE ─────────────────────────────────────────── */
export function cloneTpl(id) {
  const tpl = document.getElementById(id);
  if (!tpl) { console.error(`Template #${id} not found`); return document.createElement("div"); }
  return tpl.content.cloneNode(true).firstElementChild;
}

/* ── TOAST SYSTEM ───────────────────────────────────────────── */
let _toastContainer = null;
function _getToastContainer() {
  if (!_toastContainer) {
    _toastContainer = document.createElement("div");
    _toastContainer.id = "toast-container";
    document.body.appendChild(_toastContainer);
  }
  return _toastContainer;
}
export function toast(message, type = "info", duration = 3000) {
  const icons = { info:"ℹ️", success:"✅", error:"❌", warn:"⚠️" };
  const t = document.createElement("div");
  t.className = `toast ${type}`;
  t.innerHTML = `<span class="toast-icon">${icons[type]||"ℹ️"}</span><span class="toast-msg">${message}</span>`;
  _getToastContainer().appendChild(t);
  setTimeout(() => { t.style.opacity = "0"; t.style.transform = "translateY(-10px)"; t.style.transition = "all 0.3s ease"; setTimeout(() => t.remove(), 300); }, duration);
}

/* ── MODAL SYSTEM ───────────────────────────────────────────── */
export function openModal(title, buildFn) {
  const overlay = document.getElementById("modal-overlay");
  document.getElementById("modal-title").textContent = title;
  const body = document.getElementById("modal-body");
  body.innerHTML = "";
  buildFn(body);
  overlay.style.display = "flex";
  document.getElementById("modal-close-btn").onclick = closeModal;
  overlay.onclick = (e) => { if (e.target === overlay) closeModal(); };
}
export function closeModal() {
  const overlay = document.getElementById("modal-overlay");
  const sheet   = document.getElementById("modal-sheet");
  sheet.style.animation = "none";
  sheet.style.transform = "translateY(100%)";
  sheet.style.transition = "transform 0.25s ease";
  setTimeout(() => {
    overlay.style.display = "none";
    sheet.style.transform = "";
    sheet.style.transition = "";
    document.getElementById("modal-body").innerHTML = "";
  }, 250);
}

/* ── AVATAR ─────────────────────────────────────────────────── */
export function avatar(text, sizeClass = "av-md", photoURL = null) {
  const el = document.createElement("div");
  el.className = `avatar ${sizeClass}`;
  if (photoURL) {
    const img = document.createElement("img");
    img.src = photoURL; img.alt = text;
    img.onerror = () => { el.removeChild(img); el.textContent = initials(text); };
    el.appendChild(img);
  } else {
    el.textContent = typeof text === "string" && text.length > 2 ? initials(text) : text;
  }
  return el;
}

/* ── CHIP ───────────────────────────────────────────────────── */
export function chip(text, colorClass = "chip-blue", small = false) {
  const el = document.createElement("span");
  el.className = `chip ${colorClass}${small ? " chip-sm" : ""}`;
  el.textContent = text;
  return el;
}
export function colorChip(text, hexColor, small = false) {
  const el = document.createElement("span");
  el.className = "chip" + (small ? " chip-sm" : "");
  el.style.cssText = `background:${hexColor}1a;color:${hexColor};border-color:${hexColor}33;`;
  el.textContent = text;
  return el;
}
export function statusChip(status) {
  const map = {
    approved: "chip-approved", active: "chip-active",
    pending:  "chip-pending",  suspended: "chip-suspended",
    rejected: "chip-rejected",
  };
  return chip(status, map[status?.toLowerCase()] || "chip-gray", true);
}

/* ── PROGRESS BAR ───────────────────────────────────────────── */
export function progressBar(value, max, hexColor = "#C69214", heightClass = "h-sm") {
  const wrap = document.createElement("div");
  wrap.className = `progress-wrap ${heightClass}`;
  const fill = document.createElement("div");
  fill.className = "progress-fill";
  fill.style.cssText = `width:${pct(value, max)}%;background:${hexColor};`;
  wrap.appendChild(fill);
  return wrap;
}

/* ── SECTION TITLE ──────────────────────────────────────────── */
export function sectionTitle(text) {
  const el = document.createElement("div");
  el.className = "section-title";
  el.textContent = text;
  return el;
}

/* ── BUTTON ─────────────────────────────────────────────────── */
export function btn(text, variant = "primary", onClick = null, extraClass = "") {
  const b = document.createElement("button");
  b.className = `btn btn-${variant} ${extraClass}`;
  b.textContent = text;
  if (onClick) b.addEventListener("click", onClick);
  return b;
}

/* ── FORM HELPERS ───────────────────────────────────────────── */
export function formGroup(labelText, inputEl, hint = "") {
  const wrap = document.createElement("div");
  wrap.className = "form-group";
  if (labelText) {
    const lbl = document.createElement("label");
    lbl.className = "form-label"; lbl.textContent = labelText;
    wrap.appendChild(lbl);
  }
  wrap.appendChild(inputEl);
  if (hint) {
    const h = document.createElement("div");
    h.className = "form-hint"; h.textContent = hint;
    wrap.appendChild(h);
  }
  return wrap;
}

export function inputEl(type = "text", placeholder = "", value = "") {
  const el = document.createElement("input");
  el.type = type; el.className = "form-input";
  el.placeholder = placeholder; el.value = value;
  return el;
}
export function selectEl(options = [], selected = "") {
  const el = document.createElement("select");
  el.className = "form-input form-select";
  options.forEach(([val, label]) => {
    const o = document.createElement("option");
    o.value = val; o.textContent = label || val;
    if (val === selected) o.selected = true;
    el.appendChild(o);
  });
  return el;
}
export function textareaEl(placeholder = "", value = "", rows = 3) {
  const el = document.createElement("textarea");
  el.className = "form-input form-textarea";
  el.placeholder = placeholder; el.rows = rows; el.value = value;
  return el;
}

/* ── SKELETON LOADER ────────────────────────────────────────── */
export function skeletonCards(count = 3) {
  const wrap = document.createElement("div");
  for (let i = 0; i < count; i++) {
    const c = document.createElement("div");
    c.className = "card mb-3";
    c.innerHTML = `
      <div style="display:flex;gap:12px;align-items:flex-start;">
        <div class="skeleton skel-avatar"></div>
        <div style="flex:1;">
          <div class="skeleton skel-title"></div>
          <div class="skeleton skel-line" style="width:90%;"></div>
          <div class="skeleton skel-line" style="width:60%;"></div>
        </div>
      </div>`;
    wrap.appendChild(c);
  }
  return wrap;
}

/* ── EMPTY STATE ─────────────────────────────────────────────── */
export function emptyState(icon, title, desc, actionText = null, onAction = null) {
  const el = document.createElement("div");
  el.className = "empty-state";
  el.innerHTML = `<div class="empty-icon">${icon}</div><div class="empty-title">${title}</div><div class="empty-desc">${desc}</div>`;
  if (actionText && onAction) {
    const b = btn(actionText, "gold", onAction, "mt-4");
    el.appendChild(b);
  }
  return el;
}

/* ── RESOURCE CARD ───────────────────────────────────────────── */
export function resourceCard(r, isAdmin = false) {
  const wrap = document.createElement("div");
  wrap.className = "resource-card";

  const topBar = document.createElement("div");
  topBar.className = "card-accent-bar";
  topBar.style.background = r.color || "#0B2E59";
  wrap.appendChild(topBar);

  const body = document.createElement("div");
  body.className = "resource-card-body";

  // Title row
  const titleRow = document.createElement("div");
  titleRow.className = "d-flex justify-b items-s gap-2";
  const titleEl = document.createElement("div");
  titleEl.className = "resource-title";
  titleEl.textContent = r.title;
  titleRow.appendChild(titleEl);
  titleRow.appendChild(colorChip(r.type?.replace("_", " "), r.color || "#0B2E59", true));
  body.appendChild(titleRow);

  // Creator + status
  const meta = document.createElement("div");
  meta.className = "d-flex items-c gap-2 mt-2";
  const creatorEl = document.createElement("div");
  creatorEl.className = "resource-creator";
  creatorEl.textContent = "by " + (r.creatorName || r.creator || "");
  meta.appendChild(creatorEl);
  if (isAdmin) meta.appendChild(statusChip(r.status));
  body.appendChild(meta);

  // Price
  if (r.price > 0) {
    const price = document.createElement("div");
    price.className = "text-xs font-bold mt-2";
    price.style.color = "#7c3aed";
    price.textContent = formatNaira(r.price);
    body.appendChild(price);
  }

  // Description
  if (r.desc) {
    const desc = document.createElement("div");
    desc.className = "resource-desc";
    desc.textContent = r.desc;
    body.appendChild(desc);
  }

  // Tags
  if (r.tags?.length) {
    const tagsRow = document.createElement("div");
    tagsRow.className = "resource-tags";
    r.tags.forEach(t => tagsRow.appendChild(chip(t, "chip-blue", true)));
    body.appendChild(tagsRow);
  }

  // Stats
  const statsRow = document.createElement("div");
  statsRow.className = "resource-stats";
  [["❤️", r.likes||r.likeCount||0], ["👁️", r.views||r.viewCount||0], ["⬇️", r.downloads||r.downloadCount||0]].forEach(([i, v]) => {
    const s = document.createElement("span");
    s.className = "resource-stat"; s.textContent = `${i} ${v}`;
    statsRow.appendChild(s);
  });
  body.appendChild(statsRow);

  // Actions
  const actions = document.createElement("div");
  actions.className = "resource-actions";
  if (isAdmin) {
    if (r.status === "pending") {
      const approveBtn = btn("✅ Approve", "gold");
      approveBtn.style.cssText = "flex:2;padding:8px;font-size:12px;";
      const rejectBtn = btn("✕ Reject", "danger");
      rejectBtn.style.cssText = "flex:1;padding:8px;font-size:12px;";
      actions.appendChild(approveBtn);
      actions.appendChild(rejectBtn);
    } else {
      const viewBtn = btn("View", "ghost");
      viewBtn.style.cssText = "flex:1;padding:8px;font-size:12px;";
      const unpubBtn = btn("Unpublish", "danger");
      unpubBtn.style.cssText = "flex:1;padding:8px;font-size:12px;";
      actions.appendChild(viewBtn);
      actions.appendChild(unpubBtn);
    }
  } else {
    ["Demo", "Download", "❤️"].forEach((label, i) => {
      const b = document.createElement("button");
      b.className = "btn btn-sm";
      b.textContent = label;
      Object.assign(b.style, i === 0 ? { flex:"2", background:"var(--blue)", color:"#fff", border:"none" } : { flex:"1", background:"#fff", color:"var(--text-mid)", border:"1px solid var(--border)" });
      actions.appendChild(b);
    });
  }
  body.appendChild(actions);
  wrap.appendChild(body);
  return wrap;
}

/* ── MEMBER CARD ─────────────────────────────────────────────── */
export function memberCard(m, isAdmin = false) {
  const c = document.createElement("div");
  c.className = "card mb-3";

  const wrap = document.createElement("div");
  wrap.className = "member-card";
  wrap.appendChild(avatar(m.name || m.avatar, "av-md", m.photoURL));

  const info = document.createElement("div");
  info.className = "member-info";

  const nameRow = document.createElement("div");
  nameRow.className = "d-flex justify-b items-s";
  const nameGroup = document.createElement("div");
  const nameEl = document.createElement("div");
  nameEl.className = "member-name";
  nameEl.textContent = (m.name || "") + " " + (m.badge || "");
  const emailEl = document.createElement("div");
  emailEl.className = "member-email";
  emailEl.textContent = m.email || "";
  nameGroup.appendChild(nameEl);
  nameGroup.appendChild(emailEl);
  nameRow.appendChild(nameGroup);
  nameRow.appendChild(statusChip(m.status || "active"));
  info.appendChild(nameRow);

  const chipsRow = document.createElement("div");
  chipsRow.className = "member-chips";
  chipsRow.appendChild(chip(m.role?.replace("_"," ") || "member", "chip-blue", true));
  chipsRow.appendChild(colorChip(m.level || "Explorer", getLevelColor(m.level || "Explorer"), true));
  if (m.verified) chipsRow.appendChild(chip("✓ Verified", "chip-green", true));
  info.appendChild(chipsRow);

  const metaEl = document.createElement("div");
  metaEl.className = "member-meta";
  metaEl.textContent = `⛪ ${m.church || "—"} · 📍 ${m.location || "—"}`;
  info.appendChild(metaEl);

  const scoreEl = document.createElement("div");
  scoreEl.className = "member-score";
  scoreEl.textContent = `📁 ${m.projects||0} projects · ⭐ ${m.score||0} pts · Joined ${m.joinedAt || m.joined || "—"}`;
  info.appendChild(scoreEl);

  if (isAdmin) {
    const actRow = document.createElement("div");
    actRow.className = "member-actions";
    if (m.status === "pending") {
      const actBtn = btn("✅ Activate", "gold");
      actBtn.style.cssText = "flex:1;padding:7px;font-size:11px;";
      const rejBtn = btn("✕ Reject", "danger");
      rejBtn.style.cssText = "flex:1;padding:7px;font-size:11px;";
      actRow.appendChild(actBtn); actRow.appendChild(rejBtn);
    } else {
      const viewBtn = btn("View Profile", "ghost");
      viewBtn.style.cssText = "flex:1;padding:7px;font-size:11px;";
      const suspBtn = btn("Suspend", "danger");
      suspBtn.style.cssText = "flex:1;padding:7px;font-size:11px;";
      actRow.appendChild(viewBtn); actRow.appendChild(suspBtn);
    }
    info.appendChild(actRow);
  }

  wrap.appendChild(info);
  c.appendChild(wrap);
  return c;
}

/* ── EVENT CARD ──────────────────────────────────────────────── */
export function eventCard(e, isAdmin = false) {
  const parts = (e.startDate || e.date || "").split(" ");
  const day = (parts[1] || "--").replace(",", "");
  const mon = (parts[0] || "---").slice(0, 3).toUpperCase();

  const c = document.createElement("div");
  c.className = "card mb-3";

  const inner = document.createElement("div");
  inner.className = "d-flex gap-3 items-s";

  const dateBox = document.createElement("div");
  dateBox.className = "event-date-box";
  dateBox.innerHTML = `<div class="event-day">${day}</div><div class="event-mon">${mon}</div>`;
  inner.appendChild(dateBox);

  const info = document.createElement("div");
  info.style.flex = "1";

  const titleEl = document.createElement("div");
  titleEl.className = "event-title"; titleEl.textContent = e.title;
  info.appendChild(titleEl);

  const chipsRow = document.createElement("div");
  chipsRow.className = "d-flex gap-2 mt-2 wrap";
  chipsRow.appendChild(chip(e.type, "chip-gold", true));
  chipsRow.appendChild(chip(e.mode || "physical", "chip-blue", true));
  if (e.fee > 0) chipsRow.appendChild(chip(formatNaira(e.fee), "chip-purple", true));
  else chipsRow.appendChild(chip("Free", "chip-green", true));
  info.appendChild(chipsRow);

  const venueEl = document.createElement("div");
  venueEl.className = "event-venue"; venueEl.textContent = `📍 ${e.venue || e.location || "TBA"}`;
  info.appendChild(venueEl);

  if (e.capacity) {
    const progWrap = document.createElement("div");
    progWrap.className = "mt-3";
    const regLabel = document.createElement("div");
    regLabel.className = "d-flex justify-b text-xs text-muted mb-2";
    regLabel.innerHTML = `<span>${e.registered||0} registered</span><span>/${e.capacity} capacity</span>`;
    progWrap.appendChild(regLabel);
    progWrap.appendChild(progressBar(e.registered||0, e.capacity, "#C69214", "h-sm"));
    info.appendChild(progWrap);
  }

  const actRow = document.createElement("div");
  actRow.className = "d-flex gap-2 mt-3";
  if (isAdmin) {
    const editBtn = btn("✏️ Edit", "ghost"); editBtn.style.cssText = "flex:1;padding:8px;font-size:12px;";
    const attBtn  = btn("👥 Attendees", "primary"); attBtn.style.cssText = "flex:1;padding:8px;font-size:12px;";
    const delBtn  = btn("🗑", "danger"); delBtn.style.cssText = "padding:8px 12px;font-size:12px;";
    actRow.appendChild(editBtn); actRow.appendChild(attBtn); actRow.appendChild(delBtn);
  } else {
    const regBtn = btn("Register Now", "gold", null, "btn-full");
    regBtn.style.padding = "10px";
    actRow.appendChild(regBtn);
  }
  info.appendChild(actRow);
  inner.appendChild(info);
  c.appendChild(inner);
  return c;
}

/* ── ALERT BOX ───────────────────────────────────────────────── */
export function alertBox(icon, title, body, type = "info") {
  const el = document.createElement("div");
  el.className = `alert alert-${type === "info" ? "info" : type === "warn" ? "warn" : type === "ok" ? "ok" : "danger"}`;
  el.innerHTML = `
    <span class="alert-icon">${icon}</span>
    <div><div class="alert-title">${title}</div><div class="alert-body">${body}</div></div>
  `;
  return el;
}

/* ── DIRECTORY CARD ──────────────────────────────────────────── */
export function directoryCard(item, type = "church") {
  const c = document.createElement("div");
  c.className = "dir-card";

  const logo = document.createElement("div");
  logo.className = "dir-logo";
  logo.textContent = type === "church" ? "⛪" : "✝️";
  c.appendChild(logo);

  const info = document.createElement("div");
  info.style.flex = "1";
  info.innerHTML = `<div class="dir-name">${item.name}</div><div class="dir-sub">${item.denomination || item.type || ""} · ${item.city || item.location || ""}, ${item.country || "Nigeria"}</div>`;

  const chipsRow = document.createElement("div");
  chipsRow.className = "dir-chips";
  if (type === "church" && item.pastor) chipsRow.appendChild(chip("👤 " + item.pastor, "chip-gray", true));
  if (item.verified) chipsRow.appendChild(chip("✓ Verified", "chip-green", true));
  info.appendChild(chipsRow);

  c.appendChild(info);
  return c;
}
