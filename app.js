// ═══════════════════════════════════════════════════════════
//  js/app.js  — Root Application: Boot, Router, Auth Guard
// ═══════════════════════════════════════════════════════════

import { initFirebase, DEMO, IS_DEMO } from "./lib/firebase.js";
import { initAuth, getCurrentUser, onUserChange, logout } from "./lib/auth.js";
import {
  renderLanding, renderLogin, renderRegister,
  renderMemberHome, renderMemberResources, renderMemberEvents,
  renderMemberAcademy, renderSearch, renderDirectory,
  renderNotifications, renderMemberMore, renderJobs,
  openAIModal, openUploadModal, openEditProfileModal,
  renderAdminOverview, renderAdminMembers, renderAdminResources,
  renderAdminEvents, renderAdminSettings
} from "./views/views.js";
import { cloneTpl, toast } from "./ui.js";
import { isAdmin } from "./lib/firebase.js";

// ── DOM REFS ─────────────────────────────────────────────────
const $app = document.getElementById("app");

// ── APP STATE ─────────────────────────────────────────────────
let _screen = "loading"; // loading|landing|login|register|member|admin

// ════════════════════════════════════════════════════════════
//  BOOT
// ════════════════════════════════════════════════════════════
async function boot() {
  showLoading();
  await initFirebase();
  await initAuth();

  // Once auth state resolves
  onUserChange(user => {
    if (user) {
      if (isAdmin(user.role)) showAdmin(user);
      else showMember(user);
    } else {
      if (_screen !== "login" && _screen !== "register") showLanding();
    }
  });

  // If demo mode, no Firebase auth listener fires — go to landing
  if (IS_DEMO) showLanding();
}

// ════════════════════════════════════════════════════════════
//  LOADING SCREEN
// ════════════════════════════════════════════════════════════
function showLoading() {
  _screen = "loading";
  $app.innerHTML = "";
  const el = cloneTpl("tpl-loading");
  $app.appendChild(el);
}

// ════════════════════════════════════════════════════════════
//  LANDING PAGE
// ════════════════════════════════════════════════════════════
function showLanding() {
  _screen = "landing";
  $app.innerHTML = "";
  $app.className = "";
  renderLanding($app, {
    onLogin:    showLogin,
    onRegister: showRegister,
  });
}

// ════════════════════════════════════════════════════════════
//  LOGIN
// ════════════════════════════════════════════════════════════
function showLogin() {
  _screen = "login";
  $app.innerHTML = "";
  renderLogin($app, {
    onBack:     showLanding,
    onRegister: showRegister,
    onSuccess:  () => {
      const user = getCurrentUser();
      if (user) isAdmin(user.role) ? showAdmin(user) : showMember(user);
    },
  });
}

// ════════════════════════════════════════════════════════════
//  REGISTER
// ════════════════════════════════════════════════════════════
function showRegister() {
  _screen = "register";
  $app.innerHTML = "";
  renderRegister($app, { onBack: showLanding, onSuccess: showLogin });
}

// ════════════════════════════════════════════════════════════
//  MEMBER PORTAL
// ════════════════════════════════════════════════════════════
function showMember(user) {
  _screen = "member";
  $app.innerHTML = "";

  const shell = cloneTpl("tpl-member");
  $app.appendChild(shell);

  // Header avatar
  const hdrAvEl = shell.querySelector("#member-avatar-hdr");
  if (hdrAvEl) { hdrAvEl.className = "avatar av-sm"; hdrAvEl.textContent = (user.avatar || (user.name||"M").slice(0,2)).toUpperCase(); }

  // AI header button
  shell.querySelector("#member-ai-hdr-btn")?.addEventListener("click", openAIModal);
  // Notification button
  shell.querySelector("#member-notif-btn")?.addEventListener("click", () => memberNav("notifications"));

  const content   = shell.querySelector("#member-content");
  const pageTitle = shell.querySelector("#member-page-title");
  const navBtns   = shell.querySelectorAll("#member-nav .nav-btn");

  const VIEWS = {
    home:          { title:"🏠 Home",         render: () => renderMemberHome(content, user, { onUpload: openUploadModal, onEditProfile: () => openEditProfileModal(user), onAI: openAIModal }) },
    resources:     { title:"📁 Resources",    render: () => renderMemberResources(content, openUploadModal) },
    events:        { title:"📅 Events",       render: () => renderMemberEvents(content) },
    academy:       { title:"🎓 Academy",      render: () => renderMemberAcademy(content) },
    search:        { title:"🔍 Search",       render: () => renderSearch(content) },
    notifications: { title:"🔔 Notifications",render: () => renderNotifications(content) },
    directory:     { title:"⛪ Directory",    render: () => renderDirectory(content) },
    jobs:          { title:"💼 Jobs",         render: () => renderJobs(content) },
    more:          { title:"⋯ More",          render: () => renderMemberMore(content, user, {
      onLogout:    handleLogout,
      onEditProfile: () => openEditProfileModal(user),
      onAI:        openAIModal,
      onJobs:      () => memberNav("jobs"),
      onDirectory: () => memberNav("directory"),
      onSearch:    () => memberNav("search"),
    })},
  };

  function memberNav(viewId) {
    navBtns.forEach(b => b.classList.toggle("active", b.dataset.view === viewId));
    const view = VIEWS[viewId];
    if (!view) return;
    pageTitle.textContent = view.title;
    content.style.animation = "none";
    requestAnimationFrame(() => {
      content.style.animation = "fadeIn 0.25s ease";
      view.render();
    });
  }

  // Expose for more menu navigation
  shell._nav = memberNav;

  navBtns.forEach(b => b.addEventListener("click", () => memberNav(b.dataset.view)));
  memberNav("home");
}

// ════════════════════════════════════════════════════════════
//  ADMIN DASHBOARD
// ════════════════════════════════════════════════════════════
function showAdmin(user) {
  _screen = "admin";
  $app.innerHTML = "";

  const shell = cloneTpl("tpl-admin");
  $app.appendChild(shell);

  // Pending badge
  const badge = shell.querySelector("#admin-pending-badge");
  const count = DEMO.stats.pendingResources + DEMO.stats.pendingMembers;
  if (badge && count > 0) { badge.style.display = "flex"; badge.textContent = count; }

  const content   = shell.querySelector("#admin-content");
  const pageTitle = shell.querySelector("#admin-page-title");
  const navBtns   = shell.querySelectorAll("#admin-nav .nav-btn");

  const VIEWS = {
    overview:  { title:"📊 Overview",  render: () => renderAdminOverview(content) },
    members:   { title:"👥 Members",   render: () => renderAdminMembers(content) },
    resources: { title:"📁 Resources", render: () => renderAdminResources(content) },
    events:    { title:"📅 Events",    render: () => renderAdminEvents(content) },
    settings:  { title:"⚙️ Settings",  render: () => renderAdminSettings(content, handleLogout) },
  };

  function adminNav(viewId) {
    navBtns.forEach(b => b.classList.toggle("active", b.dataset.view === viewId));
    const view = VIEWS[viewId];
    if (!view) return;
    pageTitle.textContent = view.title;
    content.style.animation = "none";
    requestAnimationFrame(() => {
      content.style.animation = "fadeIn 0.25s ease";
      view.render();
    });
  }

  navBtns.forEach(b => b.addEventListener("click", () => adminNav(b.dataset.view)));
  adminNav("overview");
}

// ════════════════════════════════════════════════════════════
//  LOGOUT
// ════════════════════════════════════════════════════════════
async function handleLogout() {
  await logout();
  toast("Signed out successfully.", "success");
  showLanding();
}

// ════════════════════════════════════════════════════════════
//  START APP
// ════════════════════════════════════════════════════════════
boot();
