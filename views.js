// ═══════════════════════════════════════════════════════════
//  js/views/  — All Portal View Renderers (combined file)
//  Split into named exports per screen.
//  app.js imports only what it needs per route.
// ═══════════════════════════════════════════════════════════

import { DEMO, getLevelColor, getLevelIcon, LEVELS } from "../lib/firebase.js";
import { getCurrentUser } from "../lib/auth.js";
import { formatNaira, pct, debounce, timeAgo } from "../lib/utils.js";
import {
  toast, openModal, closeModal, btn, formGroup,
  inputEl, selectEl, textareaEl, avatar, chip, colorChip,
  statusChip, progressBar, sectionTitle, resourceCard,
  memberCard, eventCard, alertBox, emptyState, skeletonCards,
  directoryCard
} from "../ui.js";

// ═══════════════════════════════════════════════════════════
//  LANDING PAGE
// ═══════════════════════════════════════════════════════════
export function renderLanding(container, { onLogin, onRegister }) {
  container.innerHTML = "";

  // Hero
  const hero = document.createElement("div");
  hero.className = "hero anim-fadeup";
  hero.innerHTML = `
    <div class="hero-orb hero-orb-1"></div>
    <div class="hero-orb hero-orb-2"></div>
    <div class="hero-inner">
      <div class="hero-cross">✝</div>
      <h1 class="hero-title">InChristAlone<br/>Digital AI Club</h1>
      <div class="hero-tagline">FAITH · INNOVATION · IMPACT</div>
      <p class="hero-desc">Empowering Christians, pastors, students & innovators to learn AI, share projects, and advance Kingdom impact across Nigeria and beyond.</p>
      <div class="hero-actions">
        <button class="btn btn-gold btn-lg" id="lnd-register">Join the Club →</button>
        <button class="btn btn-outline-white btn-lg" id="lnd-login">Sign In</button>
      </div>
    </div>
  `;
  container.appendChild(hero);

  // Stats strip
  const statsStrip = document.createElement("div");
  statsStrip.className = "stats-strip";
  statsStrip.innerHTML = `
    <div class="stat-strip-item"><div class="stat-strip-val">${DEMO.stats.totalMembers.toLocaleString()}</div><div class="stat-strip-lbl">MEMBERS</div></div>
    <div class="stat-strip-item"><div class="stat-strip-val">${DEMO.stats.churches}</div><div class="stat-strip-lbl">CHURCHES</div></div>
    <div class="stat-strip-item"><div class="stat-strip-val">${DEMO.stats.resources.toLocaleString()}</div><div class="stat-strip-lbl">RESOURCES</div></div>
    <div class="stat-strip-item"><div class="stat-strip-val">${DEMO.stats.schools}</div><div class="stat-strip-lbl">SCHOOLS</div></div>
  `;
  container.appendChild(statsStrip);

  // Body
  const body = document.createElement("div");
  body.className = "landing-body";

  // Features grid
  body.appendChild(sectionTitle("WHAT WE OFFER"));
  const fg = document.createElement("div");
  fg.className = "features-grid mb-4";
  [
    ["🤖","AI Tools","Ministry-focused AI assistants, sermon tools & prompt libraries"],
    ["📁","Project Showcase","Share websites, apps, e-books & digital ministry resources"],
    ["🎓","Training Academy","Courses in AI, web development & digital ministry skills"],
    ["💰","Monetization","Sell your digital products via Paystack, Selar & Flutterwave"],
    ["📅","Events & Bootcamps","Trainings, webinars, conferences & Christian tech bootcamps"],
    ["💼","Jobs & Gigs","Remote jobs, freelance gigs & ministry opportunities"],
    ["⛪","Church Directory","Discover and connect with churches across Nigeria"],
    ["🌍","Digital Missions","Evangelism projects & digital outreach initiatives"],
  ].forEach(([icon, name, desc]) => {
    const card = document.createElement("div");
    card.className = "feature-card card-lift";
    card.innerHTML = `<div class="feature-icon">${icon}</div><div class="feature-name">${name}</div><div class="feature-desc">${desc}</div>`;
    fg.appendChild(card);
  });
  body.appendChild(fg);

  // Featured Resources
  body.appendChild(sectionTitle("FEATURED RESOURCES"));
  DEMO.resources.filter(r => r.status === "approved").slice(0, 3).forEach(r => body.appendChild(resourceCard(r)));

  // Upcoming Events
  body.appendChild(sectionTitle("UPCOMING EVENTS"));
  DEMO.events.slice(0, 2).forEach(e => body.appendChild(eventCard(e)));

  // Announcements
  if (DEMO.announcements?.length) {
    body.appendChild(sectionTitle("ANNOUNCEMENTS"));
    DEMO.announcements.filter(a => a.pinned).forEach(a => {
      const card = document.createElement("div");
      card.className = "card mb-3";
      card.innerHTML = `
        <div class="d-flex justify-b items-s">
          <div class="font-serif font-800 text-blue" style="font-size:14px;">📌 ${a.title}</div>
          <span class="chip chip-gold chip-sm">${a.publishedAt}</span>
        </div>
        <div class="text-sm text-muted mt-2" style="line-height:1.65;">${a.body}</div>
      `;
      body.appendChild(card);
    });
  }

  // CTA
  const cta = document.createElement("div");
  cta.className = "cta-box";
  cta.innerHTML = `
    <div class="cta-title">Ready to join the movement?</div>
    <div class="cta-desc">Join ${DEMO.stats.totalMembers.toLocaleString()}+ Christians advancing Kingdom impact through digital innovation.</div>
  `;
  const ctaBtn = btn("Create Free Account →", "gold btn-lg btn-full", null);
  ctaBtn.style.fontSize = "15px";
  ctaBtn.id = "lnd-cta";
  cta.appendChild(ctaBtn);
  body.appendChild(cta);

  container.appendChild(body);

  // Bind events
  container.querySelector("#lnd-login")?.addEventListener("click", onLogin);
  container.querySelector("#lnd-register")?.addEventListener("click", onRegister);
  container.querySelector("#lnd-cta")?.addEventListener("click", onRegister);
}

// ═══════════════════════════════════════════════════════════
//  AUTH — LOGIN
// ═══════════════════════════════════════════════════════════
export function renderLogin(container, { onBack, onRegister, onSuccess }) {
  container.innerHTML = "";
  container.className = "auth-screen anim-fade";

  // Header
  const header = document.createElement("div");
  header.className = "auth-header";
  const backBtn = document.createElement("button");
  backBtn.className = "back-btn"; backBtn.textContent = "← Back";
  backBtn.addEventListener("click", onBack);
  header.appendChild(backBtn);
  header.innerHTML += `<span class="auth-header-title">InChristAlone Digital AI Club</span>`;
  header.insertBefore(backBtn, header.firstChild);
  container.appendChild(header);

  // Body
  const body = document.createElement("div");
  body.className = "auth-body";

  const logoWrap = document.createElement("div");
  logoWrap.className = "auth-logo-wrap";
  logoWrap.innerHTML = `<div class="auth-logo">✝</div><div class="auth-welcome">Welcome Back</div><div class="auth-sub">Sign in to your account</div>`;
  body.appendChild(logoWrap);

  const card = document.createElement("div");
  card.className = "card";
  card.style.cssText = "display:flex;flex-direction:column;gap:var(--sp-4);";

  const emailIn = inputEl("email", "your@email.com");
  const passIn  = inputEl("password", "Enter password");
  const errBox  = document.createElement("div");
  errBox.className = "error-box hidden";

  card.appendChild(formGroup("Email Address", emailIn));
  card.appendChild(formGroup("Password", passIn));
  card.appendChild(errBox);

  const submitBtn = btn("Sign In", "gold btn-full");
  submitBtn.style.padding = "13px";
  card.appendChild(submitBtn);

  const switchEl = document.createElement("div");
  switchEl.className = "auth-switch";
  switchEl.innerHTML = `Don't have an account? <span class="link" id="to-register">Register</span>`;
  card.appendChild(switchEl);
  body.appendChild(card);

  // Demo hint
  const demo = document.createElement("div");
  demo.className = "demo-box";
  demo.innerHTML = `<strong>🔑 Demo Login:</strong><br/>Admin: admin@inchristalone.com / ICA@Admin2026<br/>Member: esther@gmail.com / member123`;
  body.appendChild(demo);

  container.appendChild(body);

  // Login logic
  const doLogin = async () => {
    const email = emailIn.value.trim();
    const pass  = passIn.value;
    errBox.classList.add("hidden");
    if (!email || !pass) { errBox.textContent = "Enter your email and password."; errBox.classList.remove("hidden"); return; }
    submitBtn.textContent = "Signing in..."; submitBtn.disabled = true;
    try {
      const { loginWithEmail } = await import("../lib/auth.js");
      await loginWithEmail(email, pass);
      onSuccess();
    } catch(err) {
      errBox.textContent = err.message; errBox.classList.remove("hidden");
      submitBtn.textContent = "Sign In"; submitBtn.disabled = false;
    }
  };

  submitBtn.addEventListener("click", doLogin);
  [emailIn, passIn].forEach(el => el.addEventListener("keydown", e => { if (e.key === "Enter") doLogin(); }));
  container.querySelector("#to-register")?.addEventListener("click", onRegister);
}

// ═══════════════════════════════════════════════════════════
//  AUTH — REGISTER
// ═══════════════════════════════════════════════════════════
export function renderRegister(container, { onBack, onSuccess }) {
  container.innerHTML = "";
  container.className = "auth-screen anim-fade";

  const header = document.createElement("div");
  header.className = "auth-header";
  const backBtn = document.createElement("button");
  backBtn.className = "back-btn"; backBtn.textContent = "← Back";
  backBtn.addEventListener("click", onBack);
  const headerTitle = document.createElement("span");
  headerTitle.className = "auth-header-title"; headerTitle.textContent = "Create Account";
  header.appendChild(backBtn); header.appendChild(headerTitle);
  container.appendChild(header);

  // Step progress
  const stepProg = document.createElement("div"); stepProg.className = "step-progress";
  const t1 = document.createElement("div"); t1.className = "step-track active";
  const t2 = document.createElement("div"); t2.className = "step-track";
  stepProg.appendChild(t1); stepProg.appendChild(t2);
  container.appendChild(stepProg);
  const stepLbl = document.createElement("div"); stepLbl.className = "step-label"; stepLbl.textContent = "Step 1 of 2";
  container.appendChild(stepLbl);

  const body = document.createElement("div"); body.className = "auth-body";

  // ── Step 1
  const s1 = document.createElement("div");
  const nameIn = inputEl("text", "Rev. / Mr. / Mrs. ...");
  const emailIn = inputEl("email", "your@email.com");
  const phoneIn = inputEl("tel", "+234...");
  const passIn  = inputEl("password", "Min 8 characters");
  const confIn  = inputEl("password", "Repeat password");
  const err1    = document.createElement("div"); err1.className = "error-box hidden";
  const s1Card  = document.createElement("div"); s1Card.className = "card"; s1Card.style.cssText = "display:flex;flex-direction:column;gap:var(--sp-4);";
  s1.innerHTML = `<div class="auth-step-title">Personal Info</div>`;
  [["Full Name *", nameIn], ["Email Address *", emailIn], ["Phone / WhatsApp *", phoneIn], ["Password *", passIn], ["Confirm Password *", confIn]]
    .forEach(([l, el]) => s1Card.appendChild(formGroup(l, el)));
  s1Card.appendChild(err1);
  const nextBtn = btn("Continue →", "primary btn-full"); nextBtn.style.padding = "13px";
  s1Card.appendChild(nextBtn);
  s1.appendChild(s1Card);
  body.appendChild(s1);

  // ── Step 2
  const s2 = document.createElement("div"); s2.classList.add("hidden");
  const churchIn = inputEl("text", "e.g. Victory Baptist Church");
  const denomIn  = inputEl("text", "e.g. Baptist, Anglican, Pentecostal");
  const schoolIn = inputEl("text", "e.g. University of Abuja");
  const locIn    = inputEl("text", "e.g. Abuja, FCT, Nigeria");
  const s2Card   = document.createElement("div"); s2Card.className = "card"; s2Card.style.cssText = "display:flex;flex-direction:column;gap:var(--sp-4);";
  s2.innerHTML = `<div class="auth-step-title">Ministry & Location</div>`;
  [["Church Affiliation", churchIn], ["Denomination", denomIn], ["School / Institution", schoolIn], ["Location (City, State)", locIn]]
    .forEach(([l, el]) => s2Card.appendChild(formGroup(l, el)));
  const infoBox = document.createElement("div"); infoBox.className = "info-box";
  infoBox.textContent = "ℹ️ Your account will be reviewed and approved by an admin before activation. You'll receive an email once active.";
  s2Card.appendChild(infoBox);
  const rowBtns = document.createElement("div"); rowBtns.className = "d-flex gap-3";
  const backStepBtn = btn("← Back", "ghost"); backStepBtn.style.flex = "1"; backStepBtn.style.padding = "13px";
  const submitBtn   = btn("Submit Registration", "gold"); submitBtn.style.flex = "2"; submitBtn.style.padding = "13px";
  rowBtns.appendChild(backStepBtn); rowBtns.appendChild(submitBtn);
  s2Card.appendChild(rowBtns);
  s2.appendChild(s2Card);
  body.appendChild(s2);

  // ── Done state
  const done = document.createElement("div"); done.className = "hidden text-c"; done.style.padding = "40px 20px";
  done.innerHTML = `<div style="font-size:64px;margin-bottom:16px;">🎉</div><div class="auth-welcome">Registration Submitted!</div><div class="auth-sub mt-3" style="line-height:1.7;">Your account is pending admin approval.<br/>You'll receive an email once activated.</div>`;
  const doneBtn = btn("Back to Home", "primary"); doneBtn.style.cssText = "margin-top:24px;";
  doneBtn.addEventListener("click", onBack);
  done.appendChild(doneBtn);
  body.appendChild(done);

  container.appendChild(body);

  // Step 1 → 2
  nextBtn.addEventListener("click", () => {
    err1.classList.add("hidden");
    if (!nameIn.value.trim())     { err1.textContent = "Full name is required."; err1.classList.remove("hidden"); return; }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailIn.value)) { err1.textContent = "Enter a valid email."; err1.classList.remove("hidden"); return; }
    if (!phoneIn.value.trim())    { err1.textContent = "Phone number is required."; err1.classList.remove("hidden"); return; }
    if (passIn.value.length < 8)  { err1.textContent = "Password must be at least 8 characters."; err1.classList.remove("hidden"); return; }
    if (passIn.value !== confIn.value) { err1.textContent = "Passwords do not match."; err1.classList.remove("hidden"); return; }
    s1.classList.add("hidden"); s2.classList.remove("hidden");
    t2.classList.add("active"); stepLbl.textContent = "Step 2 of 2";
  });
  backStepBtn.addEventListener("click", () => {
    s2.classList.add("hidden"); s1.classList.remove("hidden");
    t2.classList.remove("active"); stepLbl.textContent = "Step 1 of 2";
  });

  // Submit
  submitBtn.addEventListener("click", async () => {
    submitBtn.textContent = "Submitting..."; submitBtn.disabled = true;
    try {
      const { registerWithEmail } = await import("../lib/auth.js");
      await registerWithEmail(emailIn.value.trim(), passIn.value, {
        name: nameIn.value.trim(), phone: phoneIn.value.trim(),
        church: churchIn.value.trim(), denomination: denomIn.value.trim(),
        school: schoolIn.value.trim(), location: locIn.value.trim(),
        avatar: nameIn.value.trim().split(" ").map(w=>w[0]).join("").slice(0,2).toUpperCase(),
        badge: "🌱",
      });
    } catch(err) { console.warn("Registration note:", err.message); }
    s2.classList.add("hidden"); done.classList.remove("hidden");
  });
}

// ═══════════════════════════════════════════════════════════
//  MEMBER HOME
// ═══════════════════════════════════════════════════════════
export function renderMemberHome(container, user, { onUpload, onEditProfile, onAI }) {
  container.innerHTML = "";

  // Welcome banner
  const banner = document.createElement("div");
  banner.className = "welcome-banner anim-fadeup";
  banner.innerHTML = `<div class="welcome-inner"></div><div class="welcome-chips"></div>`;
  const wi = banner.querySelector(".welcome-inner");
  wi.appendChild(avatar(user.name || user.avatar, "av-lg", user.photoURL));
  const wt = document.createElement("div"); wt.className = "welcome-text";
  wt.innerHTML = `<div class="label">WELCOME BACK</div><div class="name">${(user.name||"").split(" ")[0]} ${user.badge||""}</div><div class="level">${getLevelIcon(user.level||"Explorer")} ${user.level||"Explorer"} · ${user.score||0} pts</div>`;
  wi.appendChild(wt);
  const wc = banner.querySelector(".welcome-chips");
  wc.appendChild(chip(user.role?.replace("_"," ")||"member", "chip-gold", true));
  wc.appendChild(chip((user.church||"").split(",")[0], "chip-blue", true));
  if (user.verified) wc.appendChild(chip("✓ Verified", "chip-green", true));
  container.appendChild(banner);

  // Stats
  const sg = document.createElement("div"); sg.className = "member-stats-grid";
  [["📁",user.projects||0,"Projects"],["⭐",user.score||0,"Points"],["💡",user.level||"Explorer","Level"]].forEach(([i,v,l]) => {
    const c = document.createElement("div"); c.className = "member-stat-card";
    c.innerHTML = `<div class="msc-icon">${i}</div><div class="msc-value">${v}</div><div class="msc-label">${l.toUpperCase()}</div>`;
    sg.appendChild(c);
  });
  container.appendChild(sg);

  // Quick actions
  const qa = document.createElement("div"); qa.className = "card mb-4";
  qa.appendChild(sectionTitle("QUICK ACTIONS"));
  const qg = document.createElement("div"); qg.className = "quick-grid";
  [
    ["📤","Upload Resource","#0B2E59", onUpload],
    ["✏️","Edit Profile","#C69214", onEditProfile],
    ["🤖","AI Assistant","#7c3aed", onAI],
    ["💰","My Wallet","#2a7a4b", () => toast("Wallet coming soon!", "info")],
    ["🔔","Notifications","#1a6b8a", () => toast("Notifications coming soon!", "info")],
    ["🏆","Leaderboard","#c04e2a", () => renderLeaderboardModal()],
  ].forEach(([icon, label, color, action]) => {
    const b = document.createElement("button"); b.className = "quick-btn";
    b.innerHTML = `<span class="quick-btn-icon">${icon}</span>${label}`;
    b.style.cssText = `color:${color};background:${color}0d;border-color:${color}33;`;
    b.addEventListener("click", action);
    qg.appendChild(b);
  });
  qa.appendChild(qg);
  container.appendChild(qa);

  // Announcements
  if (DEMO.announcements?.length) {
    const annCard = document.createElement("div"); annCard.className = "card mb-4";
    annCard.appendChild(sectionTitle("📣 ANNOUNCEMENTS"));
    DEMO.announcements.forEach(a => {
      const row = document.createElement("div");
      row.style.cssText = "padding:10px 0;border-bottom:1px solid var(--border-light);";
      row.innerHTML = `<div class="font-bold text-blue text-sm">📌 ${a.title}</div><div class="text-xs text-muted mt-2" style="line-height:1.55;">${a.body}</div><div class="text-xs" style="color:var(--text-faint);margin-top:4px;">${a.publishedAt}</div>`;
      annCard.appendChild(row);
    });
    container.appendChild(annCard);
  }

  // My recent uploads
  const myResources = DEMO.resources.filter(r => r.creatorId === (user.id || user.uid));
  const uploadsCard = document.createElement("div"); uploadsCard.className = "card";
  uploadsCard.appendChild(sectionTitle("MY RECENT UPLOADS"));
  if (myResources.length === 0) {
    uploadsCard.appendChild(emptyState("📤", "No Uploads Yet", "Share your first project with the community!", "Upload Now", onUpload));
  } else {
    myResources.forEach(r => {
      const row = document.createElement("div");
      row.style.cssText = "display:flex;justify-content:space-between;align-items:center;padding:10px 0;border-bottom:1px solid var(--border-light);";
      const left = document.createElement("div");
      left.innerHTML = `<div class="font-bold text-sm" style="color:var(--blue);">${r.title}</div><div class="text-xs text-muted mt-1">${r.type} · ${r.createdAt}</div>`;
      row.appendChild(left);
      row.appendChild(statusChip(r.status));
      uploadsCard.appendChild(row);
    });
  }
  container.appendChild(uploadsCard);
}

// ═══════════════════════════════════════════════════════════
//  MEMBER RESOURCES VIEW
// ═══════════════════════════════════════════════════════════
export function renderMemberResources(container, onUpload) {
  container.innerHTML = "";

  const topRow = document.createElement("div");
  topRow.className = "d-flex justify-b items-c mb-4";
  const countEl = document.createElement("div"); countEl.className = "text-sm text-muted";
  const uploadBtn = btn("+ Upload", "gold"); uploadBtn.style.padding = "8px 14px"; uploadBtn.style.fontSize = "12px";
  uploadBtn.addEventListener("click", onUpload);
  topRow.appendChild(countEl); topRow.appendChild(uploadBtn);
  container.appendChild(topRow);

  // Search
  const searchBar = document.createElement("div"); searchBar.className = "search-bar";
  searchBar.innerHTML = `<span class="search-icon">🔍</span>`;
  const searchIn = document.createElement("input");
  searchIn.className = "search-input"; searchIn.placeholder = "Search resources...";
  searchBar.appendChild(searchIn);
  container.appendChild(searchBar);

  const types = ["All","AI Tool","Website","App","E-book","Ministry","Video","Graphic"];
  let activeType = "All";
  const filterRow = document.createElement("div"); filterRow.className = "filter-row";
  const pills = {};
  types.forEach(t => {
    const p = document.createElement("button"); p.className = "filter-pill" + (t==="All"?" active":""); p.textContent = t;
    p.addEventListener("click", () => { activeType = t; Object.values(pills).forEach(x=>x.classList.remove("active")); p.classList.add("active"); render(); });
    pills[t] = p; filterRow.appendChild(p);
  });
  container.appendChild(filterRow);

  const list = document.createElement("div");
  container.appendChild(list);

  const render = debounce(() => {
    list.innerHTML = "";
    const q = searchIn.value.toLowerCase();
    const shown = DEMO.resources.filter(r => {
      const matchStatus = r.status === "approved";
      const matchType   = activeType === "All" || r.type?.toLowerCase().includes(activeType.toLowerCase()) || r.type?.replace("_"," ").toLowerCase().includes(activeType.toLowerCase());
      const matchSearch = !q || r.title.toLowerCase().includes(q) || r.tags?.some(t=>t.toLowerCase().includes(q));
      return matchStatus && matchType && matchSearch;
    });
    countEl.textContent = `${shown.length} resource${shown.length!==1?"s":""}`;
    if (shown.length === 0) { list.appendChild(emptyState("🔍","No Results","Try a different search or filter.")); return; }
    shown.forEach(r => list.appendChild(resourceCard(r)));
  }, 200);

  searchIn.addEventListener("input", render);
  render();
}

// ═══════════════════════════════════════════════════════════
//  MEMBER EVENTS
// ═══════════════════════════════════════════════════════════
export function renderMemberEvents(container) {
  container.innerHTML = "";
  const filterRow = document.createElement("div"); filterRow.className = "filter-row";
  const types = ["All","Conference","Bootcamp","Webinar","Workshop","Training"];
  let active = "All";
  const pills = {};
  types.forEach(t => {
    const p = document.createElement("button"); p.className = "filter-pill" + (t==="All"?" active":""); p.textContent = t;
    p.addEventListener("click", () => { active=t; Object.values(pills).forEach(x=>x.classList.remove("active")); p.classList.add("active"); render(); });
    pills[t]=p; filterRow.appendChild(p);
  });
  container.appendChild(filterRow);
  const list = document.createElement("div"); container.appendChild(list);
  function render() {
    list.innerHTML = "";
    const shown = active==="All" ? DEMO.events : DEMO.events.filter(e=>e.type===active.toLowerCase());
    if (!shown.length) { list.appendChild(emptyState("📅","No Events","No events match this filter.")); return; }
    shown.forEach(e => list.appendChild(eventCard(e)));
  }
  render();
}

// ═══════════════════════════════════════════════════════════
//  MEMBER ACADEMY
// ═══════════════════════════════════════════════════════════
export function renderMemberAcademy(container) {
  container.innerHTML = "";
  DEMO.courses.forEach(c => {
    const card = document.createElement("div"); card.className = "card mb-3";
    const inner = document.createElement("div"); inner.className = "d-flex gap-3 items-s";
    const icon = document.createElement("div");
    icon.style.cssText = "width:52px;height:52px;border-radius:14px;background:linear-gradient(135deg,var(--blue),var(--gold));display:flex;align-items:center;justify-content:center;font-size:26px;flex-shrink:0;";
    icon.textContent = c.badge;
    const info = document.createElement("div"); info.style.flex="1";
    info.innerHTML = `<div class="font-serif font-800 text-blue" style="font-size:14px;">${c.title}</div>`;
    const cr = document.createElement("div"); cr.className = "d-flex gap-2 mt-2 wrap";
    const lc = c.level==="Beginner"?"chip-green":c.level==="Intermediate"?"chip-gold":"chip-red";
    cr.appendChild(chip(c.level, lc, true));
    cr.appendChild(chip(`${c.modules} modules`, "chip-blue", true));
    cr.appendChild(chip(c.price===0?"Free":formatNaira(c.price), c.price===0?"chip-green":"chip-purple", true));
    info.appendChild(cr);
    const meta = document.createElement("div"); meta.className = "text-xs text-muted mt-2"; meta.textContent = `👥 ${c.enrolled.toLocaleString()} enrolled · ⭐ ${c.rating}`;
    info.appendChild(meta);
    const enrollBtn = btn("Enroll Now →", "gold btn-full"); enrollBtn.style.cssText = "margin-top:12px;padding:9px;font-size:12px;";
    enrollBtn.addEventListener("click", () => toast(`Enrolling in "${c.title}"...`, "info"));
    info.appendChild(enrollBtn);
    inner.appendChild(icon); inner.appendChild(info);
    card.appendChild(inner); container.appendChild(card);
  });
}

// ═══════════════════════════════════════════════════════════
//  SEARCH VIEW
// ═══════════════════════════════════════════════════════════
export function renderSearch(container) {
  container.innerHTML = "";
  const searchBar = document.createElement("div"); searchBar.className = "search-bar";
  searchBar.innerHTML = `<span class="search-icon">🔍</span>`;
  const searchIn = document.createElement("input"); searchIn.className = "search-input"; searchIn.placeholder = "Search resources, members, events..."; searchIn.autofocus = true;
  searchBar.appendChild(searchIn); container.appendChild(searchBar);

  const catRow = document.createElement("div"); catRow.className = "filter-row";
  ["All","Resources","Members","Events","Churches"].forEach((c,i) => {
    const p = document.createElement("button"); p.className = "filter-pill"+(i===0?" active":""); p.textContent = c;
    p.addEventListener("click", () => { catRow.querySelectorAll(".filter-pill").forEach(x=>x.classList.remove("active")); p.classList.add("active"); doSearch(); });
    catRow.appendChild(p);
  });
  container.appendChild(catRow);

  const results = document.createElement("div"); container.appendChild(results);

  const hint = document.createElement("div"); hint.className = "empty-state";
  hint.innerHTML = `<div class="empty-icon">🔍</div><div class="empty-title">Search Everything</div><div class="empty-desc">Find resources, members, events, churches and more.</div>`;
  results.appendChild(hint);

  const doSearch = debounce(() => {
    const q = searchIn.value.trim().toLowerCase();
    const cat = catRow.querySelector(".filter-pill.active")?.textContent || "All";
    results.innerHTML = "";
    if (!q) { results.appendChild(hint.cloneNode(true)); return; }

    let found = 0;
    if (cat==="All"||cat==="Resources") {
      const res = DEMO.resources.filter(r=>r.status==="approved"&&(r.title.toLowerCase().includes(q)||r.desc?.toLowerCase().includes(q)||r.tags?.some(t=>t.toLowerCase().includes(q))));
      if (res.length) { results.appendChild(sectionTitle(`RESOURCES (${res.length})`)); res.forEach(r=>results.appendChild(resourceCard(r))); found+=res.length; }
    }
    if (cat==="All"||cat==="Events") {
      const ev = DEMO.events.filter(e=>e.title.toLowerCase().includes(q)||e.venue?.toLowerCase().includes(q));
      if (ev.length) { results.appendChild(sectionTitle(`EVENTS (${ev.length})`)); ev.forEach(e=>results.appendChild(eventCard(e))); found+=ev.length; }
    }
    if (cat==="All"||cat==="Members") {
      const mem = DEMO.users.filter(u=>u.status==="active"&&(u.name.toLowerCase().includes(q)||u.bio?.toLowerCase().includes(q)||u.skills?.some(s=>s.toLowerCase().includes(q))));
      if (mem.length) { results.appendChild(sectionTitle(`MEMBERS (${mem.length})`)); mem.forEach(m=>results.appendChild(memberCard(m))); found+=mem.length; }
    }
    if (cat==="All"||cat==="Churches") {
      const ch = DEMO.churches.filter(c=>c.name.toLowerCase().includes(q)||c.denomination?.toLowerCase().includes(q)||c.city?.toLowerCase().includes(q));
      if (ch.length) { results.appendChild(sectionTitle(`CHURCHES (${ch.length})`)); ch.forEach(c=>results.appendChild(directoryCard(c,"church"))); found+=ch.length; }
    }
    if (!found) results.appendChild(emptyState("🔍","No Results",`No matches found for "${q}". Try different keywords.`));
  }, 300);

  searchIn.addEventListener("input", doSearch);
}

// ═══════════════════════════════════════════════════════════
//  DIRECTORY (Churches + Ministries)
// ═══════════════════════════════════════════════════════════
export function renderDirectory(container) {
  container.innerHTML = "";
  const tabRow = document.createElement("div"); tabRow.className = "filter-row";
  const tabs = [["Churches","⛪"],["Ministries","✝️"]];
  let activeTab = "Churches";
  const tabBtns = {};
  tabs.forEach(([name, icon], i) => {
    const p = document.createElement("button"); p.className = "filter-pill"+(i===0?" active":""); p.textContent = `${icon} ${name}`;
    p.addEventListener("click", () => { activeTab=name; Object.values(tabBtns).forEach(x=>x.classList.remove("active")); p.classList.add("active"); render(); });
    tabBtns[name]=p; tabRow.appendChild(p);
  });
  container.appendChild(tabRow);
  const list = document.createElement("div"); container.appendChild(list);
  function render() {
    list.innerHTML = "";
    if (activeTab==="Churches") { DEMO.churches.forEach(c=>list.appendChild(directoryCard(c,"church"))); }
    else { list.appendChild(emptyState("✝️","Ministries Directory","Ministry listings coming soon. Be the first to register your ministry!")); }
  }
  render();
}

// ═══════════════════════════════════════════════════════════
//  NOTIFICATIONS
// ═══════════════════════════════════════════════════════════
export function renderNotifications(container) {
  container.innerHTML = "";
  const sample = [
    { icon:"✅", title:"Your resource was approved!", body:"'AI Sermon Research Assistant' is now live.", time:"2h ago", read:false },
    { icon:"📅", title:"New Event: AI for Ministry",  body:"Registration is open for the Abuja training.",  time:"1d ago", read:false },
    { icon:"📣", title:"Announcement: New AI Module", body:"Check out the updated AI Tools for Pastors course.", time:"2d ago", read:true },
    { icon:"👥", title:"2 new members joined",        body:"Samuel Bello and Grace Adeleke joined this week.", time:"3d ago", read:true },
  ];
  if (!sample.length) { container.appendChild(emptyState("🔔","All Clear","No notifications right now.")); return; }
  const wrap = document.createElement("div"); wrap.className = "card p-0";
  sample.forEach(n => {
    const item = document.createElement("div"); item.className = "notif-item" + (n.read?"":" unread");
    if (!n.read) { const dot = document.createElement("div"); dot.className = "notif-dot-indicator"; item.appendChild(dot); }
    const content = document.createElement("div"); content.style.flex = "1";
    content.innerHTML = `<div class="notif-title">${n.icon} ${n.title}</div><div class="notif-body">${n.body}</div><div class="notif-time">${n.time}</div>`;
    item.appendChild(content);
    item.addEventListener("click", () => { item.classList.remove("unread"); });
    wrap.appendChild(item);
  });
  container.appendChild(wrap);
}

// ═══════════════════════════════════════════════════════════
//  MORE MENU (member)
// ═══════════════════════════════════════════════════════════
export function renderMemberMore(container, user, { onLogout, onEditProfile, onAI, onJobs, onDirectory, onSearch }) {
  container.innerHTML = "";

  const profileCard = document.createElement("div"); profileCard.className = "card d-flex gap-4 items-c mb-3";
  profileCard.appendChild(avatar(user.name||user.avatar, "av-lg", user.photoURL));
  const pi = document.createElement("div"); pi.style.flex="1";
  pi.innerHTML = `<div class="font-serif font-800 text-blue" style="font-size:15px;">${user.name||""}</div><div class="text-xs text-muted mt-1">${user.email||""}</div>`;
  const pc = document.createElement("div"); pc.className = "d-flex gap-2 mt-2";
  pc.appendChild(chip(user.level||"Explorer", getLevelColor(user.level||"Explorer"), true));
  pc.innerHTML += `<span style="font-size:13px;">${getLevelIcon(user.level||"Explorer")}</span>`;
  pi.appendChild(pc); profileCard.appendChild(pi);
  container.appendChild(profileCard);

  const items = [
    { icon:"👤", label:"Edit Profile",         action: onEditProfile },
    { icon:"💰", label:"My Wallet & Earnings",  action: () => toast("Wallet coming soon!", "info") },
    { icon:"🤖", label:"AI Assistant",          action: onAI },
    { icon:"💼", label:"Jobs & Opportunities",  action: onJobs },
    { icon:"⛪", label:"Church Directory",       action: onDirectory },
    { icon:"🔍", label:"Global Search",         action: onSearch },
    { icon:"🙏", label:"Prayer Requests",       action: () => toast("Prayer wall coming soon!", "info") },
    { icon:"💬", label:"Discussion Forums",     action: () => toast("Forums coming soon!", "info") },
    { icon:"🏆", label:"Leaderboard",           action: () => renderLeaderboardModal() },
    { icon:"🔔", label:"Notifications",         action: () => {} },
    { icon:"🚪", label:"Sign Out",              action: onLogout, danger: true },
  ];

  const menu = document.createElement("div"); menu.className = "menu-list";
  items.forEach(item => {
    const el = document.createElement("button"); el.className = "menu-item";
    el.innerHTML = `<span class="menu-icon">${item.icon}</span><span class="menu-label${item.danger?" danger":""}">${item.label}</span><span class="menu-arrow">›</span>`;
    el.addEventListener("click", item.action);
    menu.appendChild(el);
  });
  container.appendChild(menu);
}

// ═══════════════════════════════════════════════════════════
//  JOBS VIEW
// ═══════════════════════════════════════════════════════════
export function renderJobs(container) {
  container.innerHTML = "";
  const types = ["All","Remote","Freelance","Contract","Internship"];
  let active = "All";
  const filterRow = document.createElement("div"); filterRow.className = "filter-row";
  const DEMO_JOBS = [
    { id:"j1", title:"Web Developer – Mission Agency",  type:"Remote",    org:"Gospel Outreach Int'l",  deadline:"July 10, 2026",  pay:"₦150k/month" },
    { id:"j2", title:"Digital Content Creator",         type:"Freelance", org:"Baptist Youth Fellowship",deadline:"July 5, 2026",  pay:"₦80k/project" },
    { id:"j3", title:"AI Curriculum Developer",         type:"Contract",  org:"InChristAlone Digital",  deadline:"June 30, 2026",  pay:"₦200k/month" },
    { id:"j4", title:"Church Tech Intern",              type:"Internship",org:"First Baptist Garki",    deadline:"July 15, 2026",  pay:"Stipend" },
  ];
  const pills = {};
  types.forEach((t,i) => {
    const p = document.createElement("button"); p.className = "filter-pill"+(i===0?" active":""); p.textContent = t;
    p.addEventListener("click", () => { active=t; Object.values(pills).forEach(x=>x.classList.remove("active")); p.classList.add("active"); render(); });
    pills[t]=p; filterRow.appendChild(p);
  });
  container.appendChild(filterRow);
  const list = document.createElement("div"); container.appendChild(list);
  function render() {
    list.innerHTML = "";
    const shown = active==="All" ? DEMO_JOBS : DEMO_JOBS.filter(j=>j.type===active);
    shown.forEach(j => {
      const tc = j.type==="Remote"?"chip-green":j.type==="Freelance"?"chip-purple":j.type==="Internship"?"chip-blue":"chip-gold";
      const c = document.createElement("div"); c.className = "card mb-3";
      const hr = document.createElement("div"); hr.className = "d-flex justify-b items-s";
      const te = document.createElement("div"); te.className = "font-serif font-800 text-blue"; te.style.fontSize="14px"; te.textContent=j.title;
      hr.appendChild(te); hr.appendChild(chip(j.type, tc, true));
      c.appendChild(hr);
      c.innerHTML += `<div class="text-xs text-muted mt-2">🏢 ${j.org}</div><div class="text-xs mt-1" style="color:var(--danger);">⏰ Deadline: ${j.deadline}</div><div class="text-xs mt-1" style="color:var(--success);">💰 ${j.pay}</div>`;
      c.appendChild(hr);
      const ab = btn("Apply Now", "outline btn-full"); ab.style.cssText="margin-top:12px;padding:10px;font-size:12px;";
      ab.addEventListener("click", () => toast("Application feature coming soon!", "info"));
      c.appendChild(ab); list.appendChild(c);
    });
    if (!shown.length) list.appendChild(emptyState("💼","No Jobs","No listings match this filter."));
  }
  render();
}

// ═══════════════════════════════════════════════════════════
//  AI ASSISTANT MODAL
// ═══════════════════════════════════════════════════════════
export function openAIModal() {
  openModal("🤖 AI Assistant", (body) => {
    const header = document.createElement("div"); header.className = "chat-header";
    header.innerHTML = `<div class="chat-header-title">InChristAlone AI Assistant</div><div class="chat-header-sub">Powered by Claude · Ministry · Scripture · Innovation</div>`;
    body.appendChild(header);

    const chatWindow = document.createElement("div"); chatWindow.className = "chat-window";
    addBotMsg(chatWindow, "Shalom! 🙏 I'm your InChristAlone AI Assistant. Ask me about ministry, AI tools, scripture, digital skills, or Kingdom entrepreneurship!");
    body.appendChild(chatWindow);

    const inputRow = document.createElement("div"); inputRow.className = "chat-input-row";
    const chatIn = document.createElement("input"); chatIn.className = "chat-input"; chatIn.placeholder = "Ask about ministry, AI, scripture...";
    const sendBtn = btn("Send", "primary"); sendBtn.style.padding = "10px 16px";
    inputRow.appendChild(chatIn); inputRow.appendChild(sendBtn);
    body.appendChild(inputRow);

    const send = async () => {
      const txt = chatIn.value.trim(); if (!txt) return;
      chatIn.value = ""; addUserMsg(chatWindow, txt);
      const typing = document.createElement("div"); typing.className = "chat-msg";
      const dots = document.createElement("div"); dots.className = "typing-dots";
      dots.innerHTML = "<span></span><span></span><span></span>";
      typing.appendChild(dots); chatWindow.appendChild(typing);
      chatWindow.scrollTop = chatWindow.scrollHeight;
      try {
        const res = await fetch("https://api.anthropic.com/v1/messages", {
          method:"POST", headers:{"Content-Type":"application/json"},
          body: JSON.stringify({ model:"claude-sonnet-4-20250514", max_tokens:1000,
            system:"You are InChristAlone AI Assistant — a Spirit-led, knowledgeable Christian AI for the InChristAlone Digital AI Club. Help pastors, students, and Christian innovators with ministry, AI tools, scripture, tech, and Kingdom entrepreneurship. Be warm, pastoral, practically helpful. Cite scripture naturally. Keep responses concise and encouraging.",
            messages:[{role:"user",content:txt}] })
        });
        const data = await res.json();
        typing.remove();
        addBotMsg(chatWindow, data.content?.find(c=>c.type==="text")?.text || "Please try again.");
      } catch { typing.remove(); addBotMsg(chatWindow, "Temporarily unavailable. Please try again."); }
      chatWindow.scrollTop = chatWindow.scrollHeight;
    };
    sendBtn.addEventListener("click", send);
    chatIn.addEventListener("keydown", e => { if (e.key==="Enter") send(); });
    chatIn.focus();
  });
}

function addBotMsg(w, text) {
  const m=document.createElement("div");m.className="chat-msg";
  const b=document.createElement("div");b.className="chat-bubble bot";b.textContent=text;
  m.appendChild(b);w.appendChild(m);w.scrollTop=w.scrollHeight;
}
function addUserMsg(w, text) {
  const m=document.createElement("div");m.className="chat-msg user";
  const b=document.createElement("div");b.className="chat-bubble user";b.textContent=text;
  m.appendChild(b);w.appendChild(m);
}

// ═══════════════════════════════════════════════════════════
//  UPLOAD MODAL
// ═══════════════════════════════════════════════════════════
export function openUploadModal() {
  openModal("📤 Upload Resource", (body) => {
    const titleIn = inputEl("text","e.g. AI Sermon Research Tool");
    const typeIn  = selectEl([["website","Website"],["app","Mobile App"],["ai_tool","AI Tool"],["ebook","E-book"],["ministry","Ministry Resource"],["graphic","Graphic"],["video","Video"],["audio","Audio"],["template","Template"],["software","Software"]],"website");
    const catIn   = selectEl([["evangelism","Evangelism"],["discipleship","Discipleship"],["worship","Worship"],["education","Education"],["technology","Technology"],["finance","Finance"],["leadership","Leadership"]],"evangelism");
    const descIn  = textareaEl("Describe your resource, what problem it solves and who it's for...", "", 4);
    const tagsIn  = inputEl("text","e.g. AI, Ministry, Sermon (comma-separated)");
    const demoIn  = inputEl("url","https://...");
    const downIn  = inputEl("url","https://... (optional)");
    const priceIn = inputEl("number","0 = Free");

    body.appendChild(formGroup("Resource Title *", titleIn));
    body.appendChild(formGroup("Type *", typeIn));
    body.appendChild(formGroup("Category *", catIn));
    body.appendChild(formGroup("Description *", descIn));
    body.appendChild(formGroup("Tags", tagsIn, "Comma-separated keywords"));
    body.appendChild(formGroup("Demo / Preview URL", demoIn));
    body.appendChild(formGroup("Download URL (optional)", downIn));
    body.appendChild(formGroup("Price (₦)", priceIn, "Enter 0 for free resources"));

    const dz = document.createElement("div"); dz.className = "drop-zone";
    dz.innerHTML = `<div class="dz-icon">📷</div><div class="dz-text">Tap to upload thumbnail / screenshots</div><div class="dz-sub">PNG, JPG, WebP · Max 5MB</div>`;
    const fi = document.createElement("input"); fi.type="file"; fi.accept="image/*"; fi.style.display="none";
    dz.addEventListener("click", ()=>fi.click());
    fi.addEventListener("change", () => { if(fi.files[0]) { dz.innerHTML=`<div class="dz-icon">✅</div><div class="dz-text">${fi.files[0].name}</div>`; dz.classList.add("active"); } });
    body.appendChild(dz); body.appendChild(fi);

    const submitBtn = btn("Submit for Review →", "gold btn-full"); submitBtn.style.padding = "13px";
    submitBtn.addEventListener("click", () => {
      if (!titleIn.value.trim()||!descIn.value.trim()) { toast("Title and Description are required.", "error"); return; }
      submitBtn.textContent = "Submitting..."; submitBtn.disabled = true;
      setTimeout(() => { closeModal(); toast("✅ Resource submitted for admin review!", "success"); }, 800);
    });
    body.appendChild(submitBtn);
  });
}

// ═══════════════════════════════════════════════════════════
//  EDIT PROFILE MODAL
// ═══════════════════════════════════════════════════════════
export function openEditProfileModal(user) {
  openModal("✏️ Edit Profile", (body) => {
    const avWrap = document.createElement("div"); avWrap.style.cssText="display:flex;flex-direction:column;align-items:center;gap:10px;margin-bottom:8px;";
    avWrap.appendChild(avatar(user.name||user.avatar, "av-xl", user.photoURL));
    const photoBtn = btn("📷 Change Photo", "ghost btn-sm");
    avWrap.appendChild(photoBtn); body.appendChild(avWrap);

    const nameIn  = inputEl("text","",user.name||"");
    const phoneIn = inputEl("tel","+234...",user.phone||"");
    const churchIn= inputEl("text","",user.church||"");
    const denomIn = inputEl("text","",user.denomination||"");
    const schoolIn= inputEl("text","",user.school||"");
    const locIn   = inputEl("text","",user.location||"");
    const bioIn   = textareaEl("Tell the community about yourself...",user.bio||"",3);
    const skillsIn= inputEl("text","e.g. AI, Web Dev, Content",(user.skills||[]).join(", "));
    const twitterIn=inputEl("url","https://twitter.com/...",user.socialLinks?.twitter||"");
    const websiteIn=inputEl("url","https://...",user.socialLinks?.website||"");

    [["Full Name",nameIn],["Phone / WhatsApp",phoneIn],["Church Affiliation",churchIn],
     ["Denomination",denomIn],["School / Institution",schoolIn],["Location",locIn],
     ["Bio",bioIn],["Skills (comma-separated)",skillsIn],
     ["Twitter / X",twitterIn],["Website / Portfolio",websiteIn]
    ].forEach(([l,el])=>body.appendChild(formGroup(l,el)));

    const saveBtn = btn("Save Profile", "gold btn-full"); saveBtn.style.padding = "13px";
    saveBtn.addEventListener("click", () => {
      // Update local user + Firestore if connected
      Object.assign(user, { name:nameIn.value.trim()||user.name, phone:phoneIn.value.trim(), church:churchIn.value.trim(), denomination:denomIn.value.trim(), school:schoolIn.value.trim(), location:locIn.value.trim(), bio:bioIn.value.trim(), skills:skillsIn.value.split(",").map(s=>s.trim()).filter(Boolean), socialLinks:{twitter:twitterIn.value.trim(),website:websiteIn.value.trim()} });
      closeModal(); toast("✅ Profile saved!", "success");
    });
    body.appendChild(saveBtn);
  });
}

// ═══════════════════════════════════════════════════════════
//  LEADERBOARD MODAL
// ═══════════════════════════════════════════════════════════
function renderLeaderboardModal() {
  openModal("🏆 Leaderboard", (body) => {
    const sorted = [...DEMO.users].filter(u=>u.status==="active").sort((a,b)=>b.score-a.score);
    sorted.forEach((m,i) => {
      const row = document.createElement("div");
      row.style.cssText = "display:flex;align-items:center;gap:12px;padding:10px 0;border-bottom:1px solid var(--border-light);";
      const rank = document.createElement("div");
      rank.style.cssText = `width:28px;height:28px;border-radius:50%;background:${i<3?"var(--gold)":"var(--bg-alt)"};display:flex;align-items:center;justify-content:center;font-weight:800;font-size:12px;color:${i<3?"#fff":"var(--text-mid)"};flex-shrink:0;`;
      rank.textContent = i<3 ? ["🥇","🥈","🥉"][i] : i+1;
      row.appendChild(rank);
      row.appendChild(avatar(m.name||m.avatar,"av-sm",m.photoURL));
      const info = document.createElement("div"); info.style.flex="1";
      info.innerHTML = `<div class="font-bold text-blue" style="font-size:13px;">${m.name} ${m.badge||""}</div><div class="text-xs text-muted">${m.level} ${getLevelIcon(m.level)}</div>`;
      row.appendChild(info);
      const pts = document.createElement("div"); pts.style.cssText="font-weight:800;color:var(--gold);font-size:14px;"; pts.textContent=m.score.toLocaleString()+" pts";
      row.appendChild(pts); body.appendChild(row);
    });
  });
}

// ═══════════════════════════════════════════════════════════
//  ADMIN — OVERVIEW
// ═══════════════════════════════════════════════════════════
export function renderAdminOverview(container) {
  container.innerHTML = "";

  // Banner
  const banner = document.createElement("div");
  banner.className = "welcome-banner anim-fadeup";
  banner.innerHTML = `<div class="welcome-inner"><div class="welcome-text"><div class="label">SUPER ADMIN PANEL</div><div class="name">Dashboard 👑</div><div class="level">InChristAlone Digital AI Club · Full Control</div></div></div>`;
  container.appendChild(banner);

  // Alerts
  const pd = DEMO.stats.pendingResources; const pm = DEMO.stats.pendingMembers;
  if (pd>0) container.appendChild(alertBox("⏳",`${pd} Resource${pd>1?"s":""} Awaiting Approval`,"Review in the Resources tab","warn"));
  if (pm>0) container.appendChild(alertBox("🆕",`${pm} New Member Registration${pm>1?"s":""}`,"Activate in the Members tab","ok"));

  // Stats grid
  const sg = document.createElement("div"); sg.className = "admin-stats-grid mb-4";
  [["👥",DEMO.stats.totalMembers.toLocaleString(),"Total Members"],["⛪",DEMO.stats.churches,"Churches"],["🏫",DEMO.stats.schools,"Schools"],["📁",DEMO.stats.resources.toLocaleString(),"Resources"],["📅",DEMO.stats.events,"Events"],["💰",DEMO.stats.revenue,"Revenue"]].forEach(([i,v,l]) => {
    const c = document.createElement("div"); c.className = "admin-stat-card";
    c.innerHTML = `<div class="asc-icon">${i}</div><div class="asc-value">${v}</div><div class="asc-label">${l}</div>`;
    sg.appendChild(c);
  });
  container.appendChild(sg);

  // Activity feed
  const actCard = document.createElement("div"); actCard.className = "card";
  actCard.appendChild(sectionTitle("📋 RECENT ACTIVITY"));
  [
    {icon:"📁",text:"Esther Okafor submitted 'AI Prompt Bible Pack' for review",time:"2h ago",type:"pending"},
    {icon:"👥",text:"Samuel Bello registered — awaiting admin activation",time:"5h ago",type:"pending"},
    {icon:"✅",text:"'Church Management Dashboard' approved & published",time:"1d ago",type:"ok"},
    {icon:"💰",text:"₦45,000 payout processed for David Nwachukwu",time:"2d ago",type:"ok"},
    {icon:"📅",text:"Digital Missions Webinar: 210 new registrations",time:"3d ago",type:"info"},
  ].forEach(a => {
    const row = document.createElement("div"); row.className = "activity-item";
    row.innerHTML = `<div class="activity-icon">${a.icon}</div>`;
    const mid = document.createElement("div"); mid.style.flex="1";
    mid.innerHTML = `<div class="activity-text">${a.text}</div><div class="activity-time">${a.time}</div>`;
    row.appendChild(mid);
    row.appendChild(chip(a.type, a.type==="pending"?"chip-gold":a.type==="ok"?"chip-green":"chip-gray", true));
    actCard.appendChild(row);
  });
  container.appendChild(actCard);
}

// ═══════════════════════════════════════════════════════════
//  ADMIN — MEMBERS
// ═══════════════════════════════════════════════════════════
export function renderAdminMembers(container) {
  container.innerHTML = "";
  const searchRow = document.createElement("div"); searchRow.className = "d-flex gap-2 mb-3";
  const searchBar = document.createElement("div"); searchBar.className = "search-bar flex-1"; searchBar.style.marginBottom="0";
  searchBar.innerHTML = `<span class="search-icon">🔍</span>`;
  const searchIn = document.createElement("input"); searchIn.className = "search-input"; searchIn.placeholder = "Search by name or email...";
  searchBar.appendChild(searchIn);
  const addBtn = btn("+ Add", "gold"); addBtn.style.cssText="padding:9px 14px;font-size:12px;flex-shrink:0;";
  addBtn.addEventListener("click", () => toast("Add member form coming soon!", "info"));
  searchRow.appendChild(searchBar); searchRow.appendChild(addBtn);
  container.appendChild(searchRow);

  const filterRow = document.createElement("div"); filterRow.className = "filter-row";
  let activeF = "All"; const pills = {};
  ["All","Active","Pending","Suspended"].forEach((f,i) => {
    const p = document.createElement("button"); p.className = "filter-pill"+(i===0?" active":""); p.textContent = f;
    p.addEventListener("click", () => { activeF=f; Object.values(pills).forEach(x=>x.classList.remove("active")); p.classList.add("active"); render(); });
    pills[f]=p; filterRow.appendChild(p);
  });
  container.appendChild(filterRow);

  const list = document.createElement("div"); container.appendChild(list);
  const render = debounce(() => {
    list.innerHTML = "";
    const q = searchIn.value.toLowerCase();
    const shown = DEMO.users.filter(m => {
      const matchSearch = !q || m.name.toLowerCase().includes(q) || m.email.toLowerCase().includes(q);
      const matchFilter = activeF==="All" || m.status===activeF.toLowerCase();
      return matchSearch && matchFilter;
    });
    if (!shown.length) { list.appendChild(emptyState("👥","No Members","No members match your search or filter.")); return; }
    shown.forEach(m => list.appendChild(memberCard(m, true)));
  }, 200);
  searchIn.addEventListener("input", render); render();
}

// ═══════════════════════════════════════════════════════════
//  ADMIN — RESOURCES
// ═══════════════════════════════════════════════════════════
export function renderAdminResources(container) {
  container.innerHTML = "";
  const filterRow = document.createElement("div"); filterRow.className = "filter-row";
  let activeF = "All"; const pills = {};
  ["All","Pending","Approved","Rejected"].forEach((f,i) => {
    const count = f==="All"?"":` (${DEMO.resources.filter(r=>r.status===f.toLowerCase()).length})`;
    const p = document.createElement("button"); p.className = "filter-pill"+(i===0?" active":""); p.textContent = f+count;
    p.addEventListener("click", () => { activeF=f; Object.values(pills).forEach(x=>x.classList.remove("active")); p.classList.add("active"); render(); });
    pills[f]=p; filterRow.appendChild(p);
  });
  container.appendChild(filterRow);
  const list = document.createElement("div"); container.appendChild(list);
  function render() {
    list.innerHTML = "";
    const shown = activeF==="All" ? DEMO.resources : DEMO.resources.filter(r=>r.status===activeF.toLowerCase());
    if (!shown.length) { list.appendChild(emptyState("📁","No Resources","No resources match this filter.")); return; }
    shown.forEach(r => list.appendChild(resourceCard(r, true)));
  }
  render();
}

// ═══════════════════════════════════════════════════════════
//  ADMIN — EVENTS
// ═══════════════════════════════════════════════════════════
export function renderAdminEvents(container) {
  container.innerHTML = "";
  const createBtn = btn("+ Create New Event", "gold btn-full"); createBtn.style.cssText="padding:12px;margin-bottom:14px;";
  createBtn.addEventListener("click", () => toast("Event creation form coming soon!", "info"));
  container.appendChild(createBtn);
  DEMO.events.forEach(e => container.appendChild(eventCard(e, true)));
}

// ═══════════════════════════════════════════════════════════
//  ADMIN — SETTINGS
// ═══════════════════════════════════════════════════════════
export function renderAdminSettings(container, onLogout) {
  container.innerHTML = "";
  const groups = [
    { title:"PLATFORM", items:[{icon:"🏷️",l:"Club Name & Branding"},{icon:"🎨",l:"Theme & Colors"},{icon:"📧",l:"Email Notifications"},{icon:"🌐",l:"Domain Settings"}] },
    { title:"PAYMENTS",  items:[{icon:"💳",l:"Paystack Config"},{icon:"🔁",l:"Flutterwave Config"},{icon:"🛒",l:"Selar Store Link"},{icon:"💸",l:"Withdrawal Settings"}] },
    { title:"CONTENT",   items:[{icon:"📣",l:"Post Announcement"},{icon:"📰",l:"Manage News"},{icon:"🏆",l:"Gamification Rules"},{icon:"📚",l:"Resource Categories"}] },
    { title:"SECURITY",  items:[{icon:"🔐",l:"Change Admin Password"},{icon:"👮",l:"Manage Moderators"},{icon:"🛡️",l:"Content Moderation"},{icon:"📋",l:"Audit Logs"}] },
  ];
  groups.forEach(group => {
    const title = document.createElement("div"); title.className = "settings-group-title"; title.textContent = group.title;
    container.appendChild(title);
    const menu = document.createElement("div"); menu.className = "menu-list mb-4";
    group.items.forEach(item => {
      const el = document.createElement("button"); el.className = "menu-item";
      el.innerHTML = `<span class="menu-icon">${item.icon}</span><span class="menu-label">${item.l}</span><span class="menu-arrow">›</span>`;
      el.addEventListener("click", () => toast(`${item.l} — coming soon!`, "info"));
      menu.appendChild(el);
    });
    container.appendChild(menu);
  });

  // Firebase config card
  const fbCard = document.createElement("div"); fbCard.className = "card mb-4"; fbCard.style.cssText="background:var(--info-pale);border-color:#bfdbfe;";
  fbCard.innerHTML = `<div class="text-sm text-blue"><strong>🔥 Firebase Configuration</strong><br/>Edit <code>js/lib/firebase.js</code> and paste your Firebase config to enable live authentication, real-time data, and file storage.<br/><span style="color:var(--text-muted);">Currently running in Demo Mode.</span></div>`;
  container.appendChild(fbCard);

  const logoutBtn = btn("🚪 Sign Out of Admin", "danger btn-full"); logoutBtn.style.padding = "13px";
  logoutBtn.addEventListener("click", onLogout);
  container.appendChild(logoutBtn);
}
