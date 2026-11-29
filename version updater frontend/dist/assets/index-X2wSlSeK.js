(function(){const a=document.createElement("link").relList;if(a&&a.supports&&a.supports("modulepreload"))return;for(const n of document.querySelectorAll('link[rel="modulepreload"]'))s(n);new MutationObserver(n=>{for(const r of n)if(r.type==="childList")for(const c of r.addedNodes)c.tagName==="LINK"&&c.rel==="modulepreload"&&s(c)}).observe(document,{childList:!0,subtree:!0});function i(n){const r={};return n.integrity&&(r.integrity=n.integrity),n.referrerPolicy&&(r.referrerPolicy=n.referrerPolicy),n.crossOrigin==="use-credentials"?r.credentials="include":n.crossOrigin==="anonymous"?r.credentials="omit":r.credentials="same-origin",r}function s(n){if(n.ep)return;n.ep=!0;const r=i(n);fetch(n.href,r)}})();const t=(e,a=document)=>a.querySelector(e),J=(e,a=document)=>Array.from(a.querySelectorAll(e));function k(e){if(e==null)return"";const a=document.createElement("div");return a.textContent=String(e),a.innerHTML}async function T(e){if(navigator.clipboard&&window.isSecureContext){await navigator.clipboard.writeText(e);return}const a=document.createElement("textarea");a.value=e,a.style.position="fixed",a.style.opacity="0",document.body.appendChild(a),a.focus(),a.select();const i=document.execCommand("copy");if(a.remove(),!i)throw new Error("Clipboard copy is unavailable in this browser context.")}const q="agentic_harness_updater_demo_session",ne=/^[^\s@]+@[^\s@]+\.[^\s@]+$/,G={getSession(){try{const e=localStorage.getItem(q);return e?JSON.parse(e):null}catch{return null}},async signIn(e,a){const i=String(e||"").trim(),s=String(a||"");if(!ne.test(i))throw new Error("Please enter a valid administrator email address.");if(s.length<6)throw new Error("Password must be at least 6 characters.");await new Promise(r=>setTimeout(r,260));const n={uid:"demo-admin",email:i,role:"Demo Administrator",signedInAt:Date.now()};try{localStorage.setItem(q,JSON.stringify(n))}catch{}return n},signOut(){try{localStorage.removeItem(q)}catch{}}},oe=/^v?(\d+)\.(\d+)\.(\d+)(?:-([0-9A-Za-z.-]+))?(?:\+([0-9A-Za-z.-]+))?$/;function R(e){return String(e||"").trim().replace(/^v/i,"")}function K(e){return`v${R(e).replace(/[.#$/[\]]/g,"_")}`}function Q(e){const a=String(e||"").trim().match(oe);if(!a)return null;const[,i,s,n,r]=a;return{major:Number(i),minor:Number(s),patch:Number(n),prerelease:r?r.split("."):[]}}function _(e){return Q(e)!==null}function le(e,a){if(e.length===0&&a.length===0)return 0;if(e.length===0)return 1;if(a.length===0)return-1;const i=Math.max(e.length,a.length);for(let s=0;s<i;s+=1){if(s>=e.length)return-1;if(s>=a.length)return 1;const n=e[s],r=a[s],c=/^\d+$/.test(n),g=/^\d+$/.test(r);if(c&&g){const u=Number(n)-Number(r);if(u!==0)return u>0?1:-1}else{if(c!==g)return c?-1:1;if(n!==r)return n>r?1:-1}}return 0}function re(e,a){const i=Q(e),s=Q(a);if(!i||!s)return null;for(const n of["major","minor","patch"]){if(i[n]>s[n])return 1;if(i[n]<s[n])return-1}return le(i.prerelease,s.prerelease)}const V="agentic_harness_updater_active_release",N="agentic_harness_updater_release_registry",de="https://demo-feed.agentic-harness.local/appUpdates/windows/latest.json",X=[{version:"1.2.0",downloadUrl:"https://github.com/divyanshugupta0/Agentic-HARNESS/releases/download/v1.2.0/AgenticHarness-Setup-1.2.0.exe",latestYmlUrl:"https://github.com/divyanshugupta0/Agentic-HARNESS/releases/download/v1.2.0/latest.yml",fileName:"AgenticHarness-Setup-1.2.0.exe",sha512:"9nQmR4kL2vP8xT1wY6zB3cF5hJ7mN0pQ2rS4tU6vW8xY0zA2bC4dE6fG8hI0jK2lM4nO6pQ8rS0tU2vW4xY6z==",size:84932608,mandatory:!1,releaseNotes:`### Agentic-HARNESS Desktop v1.2.0
- Added multi-provider model routing with live SSE streaming
- Hardened Electron preload IPC channel allowlist
- Improved workspace file tree indexing & memory store caching`,publishedAt:Date.now()-1e3*60*60*36,publishedBy:"demo-admin"},{version:"1.1.0",downloadUrl:"https://github.com/divyanshugupta0/Agentic-HARNESS/releases/download/v1.1.0/AgenticHarness-Setup-1.1.0.exe",latestYmlUrl:"https://github.com/divyanshugupta0/Agentic-HARNESS/releases/download/v1.1.0/latest.yml",fileName:"AgenticHarness-Setup-1.1.0.exe",sha512:"4kL8mN2pQ6rS0tU4vW8xY2zA6bC0dE4fG8hI2jK6lM0nO4pQ8rS2tU6vW0xY4zA8bC2dE6fG0hI4jK8lM2nO6p==",size:81240064,mandatory:!0,releaseNotes:`### Security & Runtime Patch v1.1.0
- Mandatory sandbox boundary patch for shellTool execution
- Fixed PiP overlay focus restoration on Windows 11`,publishedAt:Date.now()-1e3*60*60*24*9,publishedBy:"demo-admin"},{version:"1.0.0",downloadUrl:"https://github.com/divyanshugupta0/Agentic-HARNESS/releases/download/v1.0.0/AgenticHarness-Setup-1.0.0.exe",latestYmlUrl:"https://github.com/divyanshugupta0/Agentic-HARNESS/releases/download/v1.0.0/latest.yml",fileName:"AgenticHarness-Setup-1.0.0.exe",sha512:"1aB3cD5eF7gH9iJ1kL3mN5oP7qR9sT1uV3wX5yZ7aB9cD1eF3gH5iJ7kL9mN1oP3qR5sT7uV9wX1yZ3aB5cD7e==",size:76546048,mandatory:!1,releaseNotes:`### Initial GA Release v1.0.0
- Autonomous agent workspace, file editor, and local tool sandbox
- SQLite session & desktop OAuth handoff support`,publishedAt:Date.now()-1e3*60*60*24*21,publishedBy:"demo-admin"}];function ee(){try{const e=localStorage.getItem(N),a=localStorage.getItem(V);if(!e&&!a){const i={};for(const s of X)i[K(s.version)]=s;localStorage.setItem(N,JSON.stringify(i)),localStorage.setItem(V,JSON.stringify(X[0]))}}catch{}}function D(e,a){try{const i=localStorage.getItem(e);return i?JSON.parse(i):a}catch{return a}}function z(e,a){try{localStorage.setItem(e,JSON.stringify(a))}catch{}}const O={getFeedEndpoint(){return de},isDemoMode(){return!0},async fetchState(){ee();const e=D(V,null),a=D(N,{});return{activeRelease:e,history:a}},async publishRelease(e){ee();const a=R(e.version),i=K(a),s={...e,version:a,publishedAt:Date.now()};z(V,s);const n=D(N,{});return n[i]=s,z(N,n),{activeRelease:s,history:n}},async promoteRelease(e){const a=D(N,{}),i=a[e];if(!i)throw new Error("Selected release was not found in the registry.");const s={...i,promotedAt:Date.now()};return z(V,s),{activeRelease:s,history:a}},async deleteHistoryEntry(e){const a=D(N,{});return delete a[e],z(N,a),a},async clearHistory(e){const a={};return e!=null&&e.version&&(a[K(e.version)]={...e}),z(N,a),a}};function ce(){return`
    <div id="authGate" class="auth-gate-wrapper">
      <div class="auth-ambient-bg" aria-hidden="true">
        <div class="ambient-grid-pattern"></div>
        <div class="ambient-orb orb-blue"></div>
        <div class="ambient-orb orb-teal"></div>
      </div>

      <div class="auth-gate-card">
        <div class="auth-brand-badge">
          <img
            src="/assets/branding/version-updater-logo.svg"
            alt="Agentic Harness Version Updater"
            class="auth-brand-logo"
          />
          <p class="auth-subtitle">Sign in to access the Release &amp; Update Orchestrator</p>
        </div>

        <form id="authLoginForm" novalidate>
          <div class="form-group" style="margin-bottom: 14px;">
            <label class="form-label" for="gateEmail">Administrator Email</label>
            <input
              id="gateEmail"
              type="email"
              autocomplete="email"
              required
              placeholder="admin@agentic-harness.local"
            />
          </div>

          <div class="form-group" style="margin-bottom: 16px;">
            <label class="form-label" for="gatePassword">
              Password
              <span class="form-hint">
                <a
                  href="#"
                  id="toggleGatePassword"
                  style="color: var(--brand-blue); text-decoration: none; font-weight: 600;"
                >Show</a>
              </span>
            </label>
            <input
              id="gatePassword"
              type="password"
              autocomplete="current-password"
              required
              minlength="6"
              placeholder="••••••••••••"
            />
          </div>

          <div id="authGateMessage" class="auth-message" aria-live="polite"></div>

          <button type="submit" id="gateLoginBtn" class="btn btn-primary btn-lg" style="width: 100%;">
            <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <path d="M15 3h4a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-4" />
              <polyline points="10 17 15 12 10 7" />
              <line x1="15" y1="12" x2="3" y2="12" />
            </svg>
            Sign In to Console
          </button>

          <div class="auth-demo-notice">
            <span><strong>Demo Mode:</strong> Local browser session only (no real server auth).</span>
            <button type="button" id="fillDemoLoginBtn" class="btn btn-secondary btn-sm">Use Demo</button>
          </div>
        </form>
      </div>
    </div>
  `}function pe(){return`
    <header class="app-header">
      <div class="header-left">
        <button
          id="mobileMenuBtn"
          type="button"
          class="icon-btn mobile-menu-btn"
          aria-label="Open navigation"
          aria-expanded="false"
          aria-controls="appSidebar"
          hidden
        >
          <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <line x1="3" y1="6" x2="21" y2="6" />
            <line x1="3" y1="12" x2="21" y2="12" />
            <line x1="3" y1="18" x2="21" y2="18" />
          </svg>
        </button>
        <h1 class="app-title" id="activeSectionTitle">Overview &amp; Endpoint</h1>
        <span class="version-chip" id="headerChannelChip">Windows · x64</span>
      </div>

      <div class="header-right">
        <span id="connectionStatus" class="status online" aria-live="polite">
          <span class="status-dot"></span>
          <span id="statusText">Local Registry Active</span>
        </span>

        <button id="refreshBtn" type="button" class="icon-btn" title="Refresh all data" aria-label="Refresh data">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <polyline points="23 4 23 10 17 10"></polyline>
            <polyline points="1 20 1 14 7 14"></polyline>
            <path d="M3.51 9a9 9 0 0114.85-3.36L23 10M1 14l4.64 4.36A9 9 0 0020.49 15"></path>
          </svg>
        </button>
      </div>
    </header>
  `}function ue(){return`
    <section class="stats-grid" aria-label="Release Metrics">
      <div class="stat-card">
        <div class="stat-header">
          <span>Active Version</span>
          <span class="stat-icon">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <circle cx="12" cy="12" r="10" />
              <polyline points="12 6 12 12 14 14" />
            </svg>
          </span>
        </div>
        <div class="stat-value" id="kpiVersion">v---</div>
        <div class="stat-sub" id="kpiUpdateType">Checking status…</div>
      </div>

      <div class="stat-card">
        <div class="stat-header">
          <span>Release Channel</span>
          <span class="stat-icon">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <rect x="2" y="3" width="20" height="14" rx="2" ry="2" />
              <line x1="8" y1="21" x2="16" y2="21" />
              <line x1="12" y1="17" x2="12" y2="21" />
            </svg>
          </span>
        </div>
        <div class="stat-value">Stable</div>
        <div class="stat-sub">Windows x64 / generic feed</div>
      </div>

      <div class="stat-card">
        <div class="stat-header">
          <span>Package Size</span>
          <span class="stat-icon">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z" />
            </svg>
          </span>
        </div>
        <div class="stat-value" id="kpiSize">-- MB</div>
        <div class="stat-sub" id="kpiFileName">No asset linked</div>
      </div>

      <div class="stat-card">
        <div class="stat-header">
          <span>Security Integrity</span>
          <span class="stat-icon">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
            </svg>
          </span>
        </div>
        <div class="stat-value" id="kpiScore">100%</div>
        <div class="stat-sub" id="kpiSecuritySummary">HTTPS &amp; SHA-512 Validated</div>
      </div>
    </section>
  `}function he(){return`
    <div id="sidebarBackdrop" class="sidebar-backdrop" aria-hidden="true"></div>
    <aside id="appSidebar" class="sidebar" aria-label="Release Orchestrator Navigation">
      <div class="sidebar__header">
        <div class="sidebar__brand">
          <img
            src="/assets/branding/version-updater-icon.svg"
            alt="Agentic Harness Version Updater"
            class="sidebar__logo-img"
          />
          <div class="sidebar__brand-meta">
            <span class="sidebar__brand-text">Agentic Harness</span>
            <span class="sidebar__brand-sub">Version Updater</span>
          </div>
        </div>

        <button
          id="sidebarCollapseBtn"
          type="button"
          class="icon-btn sidebar__collapse-btn"
          title="Collapse sidebar"
          aria-label="Collapse sidebar"
          aria-expanded="true"
        >
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <rect x="3" y="3" width="18" height="18" rx="3" />
            <line x1="9" y1="3" x2="9" y2="21" />
            <polyline points="15 15 12 12 15 9" />
          </svg>
        </button>

        <button
          id="mobileCloseBtn"
          type="button"
          class="icon-btn sidebar__mobile-close"
          aria-label="Close navigation"
          hidden
        >
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <line x1="18" y1="6" x2="6" y2="18" />
            <line x1="6" y1="6" x2="18" y2="18" />
          </svg>
        </button>
      </div>

      <nav class="sidebar__nav" aria-label="Orchestrator sections">
        <div class="sidebar__group">
          <span class="sidebar__group-title">Orchestrator</span>

          <button
            class="tab-btn active"
            type="button"
            role="tab"
            aria-selected="true"
            data-tab="tab-overview"
            data-title="Overview &amp; Endpoint"
            data-accent="blue"
            title="Overview & Endpoint"
            id="tabBtnOverview"
          >
            <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <rect x="3" y="3" width="7" height="7" rx="1.5" />
              <rect x="14" y="3" width="7" height="7" rx="1.5" />
              <rect x="14" y="14" width="7" height="7" rx="1.5" />
              <rect x="3" y="14" width="7" height="7" rx="1.5" />
            </svg>
            <span class="tab-label">Overview &amp; Endpoint</span>
          </button>

          <button
            class="tab-btn"
            type="button"
            role="tab"
            aria-selected="false"
            data-tab="tab-publish"
            data-title="Publish Release"
            data-accent="indigo"
            title="Publish Release"
            id="tabBtnPublish"
          >
            <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <path d="M4.5 16.5c-1.5 1.26-2 5-2 5s3.74-.5 5-2c.71-.84.7-2.13-.09-2.91a2.18 2.18 0 0 0-2.91-.09z" />
              <path d="m12 15-3-3a22 22 0 0 1 2-3.95A12.88 12.88 0 0 1 22 2c0 2.72-.78 7.5-6 11a22.35 22.35 0 0 1-4 2z" />
            </svg>
            <span class="tab-label">Publish Release</span>
          </button>

          <button
            class="tab-btn"
            type="button"
            role="tab"
            aria-selected="false"
            data-tab="tab-history"
            data-title="Release Registry"
            data-accent="violet"
            title="Release Registry"
            id="tabBtnHistory"
          >
            <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <circle cx="12" cy="12" r="10" />
              <polyline points="12 8 12 12 14 14" />
            </svg>
            <span class="tab-label">Release Registry</span>
            <span class="tab-badge" id="historyCountBadge">0</span>
          </button>

          <button
            class="tab-btn"
            type="button"
            role="tab"
            aria-selected="false"
            data-tab="tab-tools"
            data-title="SHA-512 &amp; Manifest Studio"
            data-accent="teal"
            title="SHA-512 & Manifest Studio"
            id="tabBtnTools"
          >
            <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z" />
            </svg>
            <span class="tab-label">SHA-512 &amp; Manifest</span>
          </button>

          <button
            class="tab-btn"
            type="button"
            role="tab"
            aria-selected="false"
            data-tab="tab-simulator"
            data-title="Desktop App Update Simulator"
            data-accent="blue"
            title="Update Simulator"
            id="tabBtnSimulator"
          >
            <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <polyline points="4 17 10 11 4 5" />
              <line x1="12" y1="19" x2="20" y2="19" />
            </svg>
            <span class="tab-label">Update Simulator</span>
          </button>
        </div>
      </nav>

      <div class="sidebar__footer">
        <div class="sidebar__profile">
          <div class="user-avatar" id="userAvatar">A</div>
          <div class="sidebar__profile-info">
            <span id="headerUserEmail" class="sidebar__username font-mono">admin@agentic-harness.local</span>
            <span class="sidebar__user-status">Demo Administrator</span>
          </div>
        </div>
        <button id="signOutBtn" type="button" class="btn btn-secondary btn-sm sidebar__signout-btn" title="Sign Out">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
            <polyline points="16 17 21 12 16 7" />
            <line x1="21" y1="12" x2="9" y2="12" />
          </svg>
          <span class="signout-label">Sign Out</span>
        </button>
      </div>
    </aside>
  `}function Y({title:e,message:a,confirmLabel:i="Confirm",isDanger:s=!0}){return new Promise(n=>{const r=t("#confirmModalOverlay"),c=t("#confirmModalTitle"),g=t("#confirmModalMessage"),u=t("#confirmProceedBtn"),l=t("#confirmCancelBtn"),p=t("#closeConfirmModalBtn");if(!r||!c||!g||!u||!l||!p){n(window.confirm(a));return}c.textContent=e||"Confirm Action",g.textContent=a||"Are you sure you want to proceed?",u.textContent=i,u.className=`btn btn-sm ${s?"btn-danger":"btn-primary"}`,r.classList.remove("hidden");const m=f=>{r.classList.add("hidden"),u.removeEventListener("click",d),l.removeEventListener("click",o),p.removeEventListener("click",o),r.removeEventListener("click",v),document.removeEventListener("keydown",w),n(f)},d=()=>m(!0),o=()=>m(!1),v=f=>{f.target===r&&m(!1)},w=f=>{f.key==="Escape"&&m(!1)};u.addEventListener("click",d),l.addEventListener("click",o),p.addEventListener("click",o),r.addEventListener("click",v),document.addEventListener("keydown",w),u.focus()})}function ve(){return`
    <div id="confirmModalOverlay" class="modal-overlay hidden" role="dialog" aria-modal="true" aria-labelledby="confirmModalTitle">
      <div class="modal-content">
        <div class="modal-header">
          <h3 id="confirmModalTitle" style="font-size: 16px; font-weight: 600; color: var(--text-primary);">
            Confirm Action
          </h3>
          <button type="button" id="closeConfirmModalBtn" class="icon-btn" aria-label="Close dialog">✕</button>
        </div>
        <div class="modal-body" id="confirmModalMessage">
          Are you sure you want to proceed?
        </div>
        <div class="modal-footer">
          <button type="button" id="confirmCancelBtn" class="btn btn-secondary btn-sm">Cancel</button>
          <button type="button" id="confirmProceedBtn" class="btn btn-danger btn-sm">Confirm</button>
        </div>
      </div>
    </div>
  `}function y(e,a="info",i=3400){const s=t("#toastContainer");if(!s)return;const n=document.createElement("div");n.className=`toast ${a}`;let r='<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#356AE6" stroke-width="2"><circle cx="12" cy="12" r="10"/><line x1="12" y1="16" x2="12" y2="12"/><line x1="12" y1="8" x2="12.01" y2="8"/></svg>';a==="success"?r='<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#16A36A" stroke-width="2"><polyline points="20 6 9 17 4 12"/></svg>':a==="error"&&(r='<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#DC5252" stroke-width="2"><circle cx="12" cy="12" r="10"/><line x1="15" y1="9" x2="9" y2="15"/><line x1="9" y1="9" x2="15" y2="15"/></svg>'),n.innerHTML=`
    ${r}
    <span style="flex: 1;">${k(e)}</span>
    <button type="button" aria-label="Dismiss notification" style="background: transparent; border: 0; color: #68748A; cursor: pointer; padding: 2px 6px; font-size: 14px;">✕</button>
  `;const c=()=>{n.parentElement&&(n.style.opacity="0",n.style.transform="translateX(100%)",setTimeout(()=>n.remove(),200))};n.querySelector("button").addEventListener("click",c),s.appendChild(n),setTimeout(c,i)}function j(e){if(e==null||e===""||Number.isNaN(Number(e)))return"--";const a=Number(e);return a<1024?`${a} B`:a<1024*1024?`${(a/1024).toFixed(1)} KB`:a<1024*1024*1024?`${(a/(1024*1024)).toFixed(1)} MB`:`${(a/(1024*1024*1024)).toFixed(2)} GB`}function ie(e){if(!e)return"Unknown date";const a=new Date(e);return Number.isNaN(a.getTime())?"Unknown date":a.toLocaleString()}function me(e){return`
    <section id="tab-overview" class="tab-content active" role="tabpanel" aria-labelledby="tabBtnOverview">
      <div class="card">
        <div class="card-header">
          <div class="card-title-group">
            <span class="eyebrow">Distribution Service</span>
            <h2 class="card-title">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="var(--brand-blue)" stroke-width="2">
                <circle cx="12" cy="12" r="10" />
                <line x1="2" y1="12" x2="22" y2="12" />
                <path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z" />
              </svg>
              Live Update Feed URL
            </h2>
          </div>
          <span class="pill pill-channel">HTTPS GET · JSON</span>
        </div>

        <div class="terminal-box">
          <span class="terminal-prefix">GET</span>
          <div class="terminal-content" id="endpoint">${k(e)}</div>
          <div class="terminal-actions">
            <button id="copyEndpointBtn" type="button" class="btn btn-secondary btn-sm" title="Copy endpoint to clipboard">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <rect x="9" y="9" width="13" height="13" rx="2" ry="2" />
                <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" />
              </svg>
              Copy URL
            </button>
            <button id="previewFeedJsonBtn" type="button" class="btn btn-secondary btn-sm" title="Copy active JSON feed payload">
              Copy Feed JSON
            </button>
          </div>
        </div>

        <div class="release-showcase" id="currentReleaseContainer">
          <div class="showcase-header">
            <div style="display: flex; align-items: center; gap: 10px; flex-wrap: wrap;">
              <span class="version-badge-lg" id="showcaseVersion">v--.--.--</span>
              <span class="pill" id="showcasePill">Status</span>
              <span class="pill pill-channel">Windows x64</span>
            </div>
            <div style="display: flex; gap: 8px;">
              <a id="showcaseDownloadLink" href="#" target="_blank" rel="noopener" class="btn btn-crimson btn-sm hidden">
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                  <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                  <polyline points="7 10 12 15 17 10" />
                  <line x1="12" y1="15" x2="12" y2="3" />
                </svg>
                Download Installer
              </a>
            </div>
          </div>

          <div class="showcase-grid">
            <div class="showcase-item">
              <span class="showcase-label">Published At</span>
              <span class="showcase-val" id="showcaseDate">--</span>
            </div>
            <div class="showcase-item">
              <span class="showcase-label">File Name</span>
              <span class="showcase-val font-mono" id="showcaseFileName">--</span>
            </div>
            <div class="showcase-item">
              <span class="showcase-label">Package Size</span>
              <span class="showcase-val font-mono" id="showcaseSize">--</span>
            </div>
            <div class="showcase-item">
              <span class="showcase-label">SHA-512 Digest</span>
              <span class="showcase-val font-mono truncate" id="showcaseSha512" style="max-width: 260px;">--</span>
            </div>
          </div>

          <div class="showcase-item">
            <span class="showcase-label">Release Notes &amp; Changelog</span>
            <div class="showcase-notes" id="showcaseNotes">No release notes provided for this build.</div>
          </div>
        </div>
      </div>

      <div class="card">
        <div class="card-header">
          <div class="card-title-group">
            <span class="eyebrow">Enterprise Compliance</span>
            <h2 class="card-title">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="var(--status-success)" stroke-width="2">
                <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
              </svg>
              Security Posture &amp; Integrity Audit
            </h2>
          </div>
          <span class="pill pill-optional" id="mandatoryNoticeBadge">Standard Channel</span>
        </div>

        <div class="security-audit-grid" id="securityAuditGrid"></div>
      </div>
    </section>
  `}function be(e){if(!e){t("#kpiVersion").textContent="v0.0.0",t("#kpiUpdateType").textContent="No active release",t("#kpiSize").textContent="-- MB",t("#kpiFileName").textContent="None",t("#showcaseVersion").textContent="v0.0.0 (Unpublished)",t("#showcasePill").className="pill pill-optional",t("#showcasePill").textContent="Draft Mode",t("#showcaseDate").textContent="None",t("#showcaseFileName").textContent="None",t("#showcaseSize").textContent="--",t("#showcaseSha512").textContent="--",t("#showcaseNotes").textContent="No release has been published to the live feed yet.",t("#showcaseDownloadLink").classList.add("hidden"),te(null);return}const a=e.mandatory===!0,i=`v${e.version}`,s=e.size?j(e.size):"--";t("#kpiVersion").textContent=i,t("#kpiUpdateType").textContent=a?"Mandatory Patch":"Optional Update",t("#kpiSize").textContent=s,t("#kpiFileName").textContent=e.fileName||"AgenticHarness-Setup.exe",t("#showcaseVersion").textContent=i;const n=t("#showcasePill");n.className=`pill ${a?"pill-mandatory":"pill-optional"}`,n.textContent=a?"Mandatory Patch":"Optional Update",t("#showcaseDate").textContent=ie(e.publishedAt),t("#showcaseFileName").textContent=e.fileName||"AgenticHarness-Setup.exe",t("#showcaseSize").textContent=e.size?`${Number(e.size).toLocaleString()} bytes (${s})`:"--",t("#showcaseSha512").textContent=e.sha512||"--",t("#showcaseNotes").textContent=e.releaseNotes||"No changelog documented for this release.";const r=t("#showcaseDownloadLink");e.downloadUrl?(r.href=e.downloadUrl,r.classList.remove("hidden")):r.classList.add("hidden"),te(e)}function te(e){var m,d;const a=t("#securityAuditGrid");if(!a)return;const i=!!((m=e==null?void 0:e.downloadUrl)!=null&&m.startsWith("https://"))&&!!((d=e==null?void 0:e.latestYmlUrl)!=null&&d.startsWith("https://")),s=!!(e!=null&&e.sha512&&e.sha512.length>=20),n=!!(e!=null&&e.releaseNotes&&e.releaseNotes.trim().length>0),r=!!(e!=null&&e.size&&Number(e.size)>0),c=!!(e!=null&&e.version),g=[{title:"Active Release Deployed",desc:"Valid semantic version published to distribution feed",status:c?"ok":"bad",statusText:c?"Verified":"Missing"},{title:"TLS/HTTPS Transport",desc:"Installer & manifest served over encrypted connection",status:i?"ok":"bad",statusText:i?"HTTPS Enforced":"Insecure"},{title:"SHA-512 Checksum Verified",desc:"Base64 digest present for binary tamper validation",status:s?"ok":"bad",statusText:s?"Integrity OK":"Missing Hash"},{title:"Changelog Documented",desc:"Release notes available for client display",status:n?"ok":"warn",statusText:n?"Documented":"Empty Notes"},{title:"Installer Footprint Audit",desc:"Byte count declared for progress reporting",status:r?"ok":"warn",statusText:r?"Validated":"Size Unset"}],u=g.filter(o=>o.status==="ok").length,l=Math.round(u/g.length*100);t("#kpiScore").textContent=`${l}%`,t("#kpiSecuritySummary").textContent=l===100?"All Checks Passed":`${u} of ${g.length} benchmarks met`;const p=t("#mandatoryNoticeBadge");p&&e&&(p.className=`pill ${e.mandatory?"pill-mandatory":"pill-optional"}`,p.textContent=e.mandatory?"Critical Patch Channel":"Standard Channel"),a.innerHTML=g.map(o=>`
      <div class="audit-card">
        <div class="audit-info">
          <span class="audit-title">${k(o.title)}</span>
          <span class="audit-desc">${k(o.desc)}</span>
        </div>
        <span class="audit-status-badge ${o.status}">${k(o.statusText)}</span>
      </div>
    `).join("")}function fe({getActiveRelease:e,feedEndpoint:a}){var i,s;(i=t("#copyEndpointBtn"))==null||i.addEventListener("click",async()=>{try{await T(a),y("Update feed URL copied to clipboard","success")}catch{y("Failed to copy URL to clipboard","error")}}),(s=t("#previewFeedJsonBtn"))==null||s.addEventListener("click",async()=>{const n=e();if(!n){y("No active release payload available to copy","error");return}try{await T(JSON.stringify(n,null,2)),y("Active feed JSON payload copied to clipboard","success")}catch{y("Failed to copy feed JSON","error")}})}function ge(){return`
    <section id="tab-publish" class="tab-content" role="tabpanel" aria-labelledby="tabBtnPublish">
      <div class="card">
        <div class="card-header">
          <div class="card-title-group">
            <span class="eyebrow">Release Dispatcher</span>
            <h2 class="card-title">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="var(--brand-indigo)" stroke-width="2">
                <line x1="22" y1="2" x2="11" y2="13" />
                <polygon points="22 2 15 22 11 13 2 9 22 2" />
              </svg>
              Publish Windows Release
            </h2>
          </div>
          <div style="display: flex; align-items: center; gap: 10px;">
            <button type="button" id="fillSampleBtn" class="btn btn-secondary btn-sm">
              Fill Sample Data
            </button>
          </div>
        </div>

        <div class="quick-fill-banner">
          <div class="quick-fill-info">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="var(--brand-indigo)" stroke-width="2">
              <path d="M9 19c-5 1.5-5-2.5-7-3m14 6v-3.87a3.37 3.37 0 0 0-.94-2.61c3.14-.35 6.44-1.54 6.44-7A5.44 5.44 0 0 0 20 4.77 5.07 5.07 0 0 0 19.91 1S18.73.65 16 2.48a13.38 13.38 0 0 0-7 0C6.27.65 5.09 1 5.09 1A5.07 5.07 0 0 0 5 4.77a5.44 5.44 0 0 0-1.5 3.78c0 5.42 3.3 6.61 6.44 7A3.37 3.37 0 0 0 9 18.13V22" />
            </svg>
            <span><strong>GitHub Fast-Fill:</strong> Paste a GitHub Release tag URL to auto-configure endpoints</span>
          </div>
          <div style="display: flex; gap: 8px; flex: 1; max-width: 500px;">
            <input
              id="githubAutoUrl"
              type="url"
              placeholder="https://github.com/divyanshugupta0/Agentic-HARNESS/releases/tag/v1.3.0"
              style="padding: 8px 12px; font-size: 12px;"
            />
            <button type="button" id="parseGithubBtn" class="btn btn-indigo btn-sm">Auto-Detect</button>
          </div>
        </div>

        <form id="releaseForm" class="publisher-form" novalidate style="margin-top: 20px;">
          <div class="form-row">
            <div class="form-group">
              <label class="form-label" for="version">
                Semantic Version
                <span class="form-hint">e.g. 1.3.0</span>
              </label>
              <input id="version" class="font-mono" placeholder="1.3.0" required aria-required="true" />
              <span class="field-error" id="err-version"></span>
            </div>

            <div class="form-group">
              <label class="form-label" for="mandatory">
                Update Policy
                <span class="form-hint">Client behavior</span>
              </label>
              <select id="mandatory">
                <option value="false">Optional Update (User Prompted)</option>
                <option value="true">Required / Critical (Immediate Force Install)</option>
              </select>
              <span class="field-error"></span>
            </div>
          </div>

          <div class="form-group">
            <label class="form-label" for="downloadUrl">
              Direct Download URL (.exe)
              <span class="form-hint">Must be an HTTPS URL</span>
            </label>
            <input
              id="downloadUrl"
              type="url"
              class="font-mono"
              placeholder="https://github.com/divyanshugupta0/Agentic-HARNESS/releases/download/v1.3.0/AgenticHarness-Setup-1.3.0.exe"
              required
              aria-required="true"
            />
            <span class="field-error" id="err-downloadUrl"></span>
          </div>

          <div class="form-group">
            <label class="form-label" for="latestYmlUrl">
              latest.yml Manifest URL (electron-updater)
              <span class="form-hint">Used for checksum &amp; delta calculation</span>
            </label>
            <input
              id="latestYmlUrl"
              type="url"
              class="font-mono"
              placeholder="https://github.com/divyanshugupta0/Agentic-HARNESS/releases/download/v1.3.0/latest.yml"
              required
              aria-required="true"
            />
            <span class="field-error" id="err-latestYmlUrl"></span>
          </div>

          <div class="form-row">
            <div class="form-group">
              <label class="form-label" for="sha512">
                SHA-512 Checksum (Base64)
                <span class="form-hint">
                  <a href="#tools" id="jumpToHashStudioLink" style="color: var(--brand-teal); font-weight: 600;">Compute in Studio →</a>
                </span>
              </label>
              <input id="sha512" class="font-mono" placeholder="Base64-encoded 64-byte hash" required aria-required="true" />
              <span class="field-error" id="err-sha512"></span>
            </div>

            <div class="form-group">
              <label class="form-label" for="fileSize">
                Installer Size (Bytes)
                <span class="form-hint" id="sizeFormattedHint">Optional</span>
              </label>
              <input id="fileSize" type="number" class="font-mono" placeholder="e.g. 84932608" min="0" />
              <span class="field-error" id="err-fileSize"></span>
            </div>
          </div>

          <div class="form-group">
            <label class="form-label" for="releaseNotes">
              Release Notes / Changelog
              <span class="form-hint">Markdown supported · Max 4000 characters</span>
            </label>
            <textarea
              id="releaseNotes"
              rows="5"
              maxlength="4000"
              placeholder="- Improved agent orchestration&#10;- Updated Electron preload security&#10;- Fixed workspace persistence"
            ></textarea>
          </div>

          <div class="form-group">
            <label class="form-label">
              Firebase Realtime Payload Preview
              <span class="form-hint">JSON written to /appUpdates/windows/latest (demo local storage)</span>
            </label>
            <pre class="code-block" id="payloadPreview"></pre>
          </div>

          <div style="display: flex; align-items: center; justify-content: space-between; flex-wrap: wrap; gap: 14px; margin-top: 6px;">
            <button type="submit" id="publishButton" class="btn btn-primary btn-lg">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                <polyline points="17 8 12 3 7 8" />
                <line x1="12" y1="3" x2="12" y2="15" />
              </svg>
              Publish Release
            </button>
            <span id="publishStatusIndicator" class="stat-sub"></span>
          </div>
        </form>
      </div>
    </section>
  `}function M(e="demo-admin"){var d,o,v,w,f,A,E;const a=t("#payloadPreview");if(!a)return;const i=((d=t("#version"))==null?void 0:d.value.trim())||"1.0.0",s=((o=t("#downloadUrl"))==null?void 0:o.value.trim())||"",n=((v=t("#latestYmlUrl"))==null?void 0:v.value.trim())||"",r=((w=t("#sha512"))==null?void 0:w.value.trim())||"",c=(f=t("#fileSize"))==null?void 0:f.value.trim(),g=((A=t("#mandatory"))==null?void 0:A.value)==="true",u=((E=t("#releaseNotes"))==null?void 0:E.value.trim())||"",l=s?decodeURIComponent(s.split("/").pop()||"AgenticHarness-Setup.exe"):`AgenticHarness-Setup-${R(i)||"1.0.0"}.exe`,p={version:R(i)||"1.0.0",downloadUrl:s,latestYmlUrl:n,fileName:l,sha512:r,size:c?Number(c):null,mandatory:g,releaseNotes:u,publishedAt:Date.now(),publishedBy:e};a.textContent=JSON.stringify(p,null,2);const m=t("#sizeFormattedHint");m&&(m.textContent=c?j(c):"Optional")}function W(){["version","downloadUrl","latestYmlUrl","sha512","fileSize"].forEach(e=>{var i;(i=t(`#${e}`))==null||i.classList.remove("invalid");const a=t(`#err-${e}`);a&&(a.textContent="")})}function $(e,a){var s;(s=t(`#${e}`))==null||s.classList.add("invalid");const i=t(`#err-${e}`);i&&(i.textContent=a)}function ye({onSwitchTab:e,onPublish:a,getUser:i}){var s,n,r,c,g;M(((s=i())==null?void 0:s.uid)||"demo-admin"),["version","downloadUrl","latestYmlUrl","sha512","fileSize","mandatory","releaseNotes"].forEach(u=>{const l=t(`#${u}`);l==null||l.addEventListener("input",()=>{var m;l.classList.remove("invalid");const p=t(`#err-${u}`);p&&(p.textContent=""),M(((m=i())==null?void 0:m.uid)||"demo-admin")}),l==null||l.addEventListener("change",()=>{var p;return M(((p=i())==null?void 0:p.uid)||"demo-admin")})}),(n=t("#jumpToHashStudioLink"))==null||n.addEventListener("click",u=>{u.preventDefault(),e("tab-tools")}),(r=t("#parseGithubBtn"))==null||r.addEventListener("click",()=>{var l,p;const u=(((l=t("#githubAutoUrl"))==null?void 0:l.value)||"").trim();if(!u){y("Enter a GitHub release tag or asset URL first","error");return}try{const m=new URL(u);if(!m.hostname.includes("github.com")){y("URL must be hosted on github.com","error");return}const d=m.pathname.split("/").filter(Boolean),o=d[0],v=d[1];if(!o||!v){y("Invalid GitHub repository URL","error");return}let w="";m.pathname.includes("/releases/tag/")?w=d[d.indexOf("tag")+1]||"":m.pathname.includes("/releases/download/")&&(w=d[d.indexOf("download")+1]||"");const f=R(w)||"1.0.0";t("#version").value=f;const A=w||`v${f}`,E=`https://github.com/${o}/${v}/releases/download/${A}`;t("#downloadUrl").value=`${E}/AgenticHarness-Setup-${f}.exe`,t("#latestYmlUrl").value=`${E}/latest.yml`,W(),M(((p=i())==null?void 0:p.uid)||"demo-admin"),y(`Configured endpoints for ${o}/${v} v${f}`,"success")}catch{y("Invalid GitHub URL format","error")}}),(c=t("#fillSampleBtn"))==null||c.addEventListener("click",()=>{var u;t("#version").value="1.3.0",t("#mandatory").value="false",t("#downloadUrl").value="https://github.com/divyanshugupta0/Agentic-HARNESS/releases/download/v1.3.0/AgenticHarness-Setup-1.3.0.exe",t("#latestYmlUrl").value="https://github.com/divyanshugupta0/Agentic-HARNESS/releases/download/v1.3.0/latest.yml",t("#sha512").value="y3uXk9P0oK8nQ+1bM7w4Z2dF9eH3rT1sV8aC6pL4mN2bV0xZ8qW6eR4tY2uI0oP8aS6dF4gH2jK0lZ8x==",t("#fileSize").value="86420480",t("#releaseNotes").value=`### Agentic-HARNESS Desktop v1.3.0
- Added parallel tool execution pipeline
- Improved Electron updater SHA-512 verification
- Reduced memory footprint during long agent sessions`,W(),M(((u=i())==null?void 0:u.uid)||"demo-admin"),y("Sample release metadata populated","info")}),(g=t("#releaseForm"))==null||g.addEventListener("submit",async u=>{var b,h;u.preventDefault(),W();const l=t("#version").value.trim(),p=t("#downloadUrl").value.trim(),m=t("#latestYmlUrl").value.trim(),d=t("#sha512").value.trim(),o=t("#fileSize").value.trim(),v=t("#mandatory").value==="true",w=t("#releaseNotes").value.trim();let f=!1;_(l)||($("version","Enter a valid semantic version (e.g. 1.3.0 or 1.3.0-beta.1)."),f=!0);let A;try{A=new URL(p),A.protocol!=="https:"&&($("downloadUrl","Download URL must use HTTPS."),f=!0)}catch{$("downloadUrl","Enter a valid HTTPS download URL."),f=!0}let E;try{E=new URL(m),E.protocol!=="https:"&&($("latestYmlUrl","latest.yml URL must use HTTPS."),f=!0)}catch{$("latestYmlUrl","Enter a valid HTTPS latest.yml URL."),f=!0}if(d.length<20&&($("sha512","Enter a valid Base64 SHA-512 checksum (at least 20 characters)."),f=!0),o&&(Number.isNaN(Number(o))||Number(o)<0)&&($("fileSize","Installer size must be a non-negative number of bytes."),f=!0),f){y("Please fix the highlighted form errors before publishing","error");return}const H=R(l);if(!await Y({title:`Publish v${H}?`,message:`This will set v${H} (${v?"Mandatory":"Optional"}) as the active Agentic-HARNESS desktop release in the local registry.`,confirmLabel:"Publish Release",isDanger:v}))return;const L=t("#publishButton"),I=L.innerHTML;L.disabled=!0,L.innerHTML='<span class="status-dot"></span> Publishing…';try{const x=decodeURIComponent(A.pathname.split("/").pop()||`AgenticHarness-Setup-${H}.exe`);await a({version:H,downloadUrl:A.href,latestYmlUrl:E.href,fileName:x,sha512:d,size:o?Number(o):null,mandatory:v,releaseNotes:w,publishedBy:((b=i())==null?void 0:b.uid)||"demo-admin"}),u.target.reset(),M(((h=i())==null?void 0:h.uid)||"demo-admin"),y(`Release v${H} published successfully`,"success"),e("tab-overview")}catch(x){y(`Publish failed: ${x.message}`,"error")}finally{L.disabled=!1,L.innerHTML=I}})}function we(){return`
    <section id="tab-history" class="tab-content" role="tabpanel" aria-labelledby="tabBtnHistory">
      <div class="card">
        <div class="card-header">
          <div class="card-title-group">
            <span class="eyebrow">Audit &amp; Rollback Hub</span>
            <h2 class="card-title">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="var(--brand-violet)" stroke-width="2">
                <circle cx="12" cy="12" r="10" />
                <polyline points="12 6 12 12 14 14" />
              </svg>
              Historical Release Registry
            </h2>
          </div>
          <div style="display: flex; gap: 8px; flex-wrap: wrap;">
            <button id="exportHistoryBtn" type="button" class="btn btn-secondary btn-sm">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                <polyline points="7 10 12 15 17 10" />
                <line x1="12" y1="15" x2="12" y2="3" />
              </svg>
              Export JSON
            </button>
            <button id="clearHistoryBtn" type="button" class="btn btn-danger btn-sm">
              Clear Registry
            </button>
          </div>
        </div>

        <div class="history-controls">
          <div class="search-box">
            <svg class="search-icon" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <circle cx="11" cy="11" r="8" />
              <line x1="21" y1="21" x2="16.65" y2="16.65" />
            </svg>
            <input id="historySearchInput" type="text" placeholder="Search by version, filename, or release notes…" />
          </div>
          <div>
            <select id="historyFilterSelect" aria-label="Filter releases" style="width: auto; padding: 10px 34px 10px 12px; font-size: 12px;">
              <option value="all">All Releases</option>
              <option value="mandatory">Mandatory Only</option>
              <option value="optional">Optional Only</option>
            </select>
          </div>
        </div>

        <div id="releaseHistoryList" class="history-list">
          <div style="text-align: center; padding: 40px; color: var(--fg-muted);">
            Loading release registry…
          </div>
        </div>
      </div>
    </section>
  `}function xe(){const e=t("#releaseHistoryList");e&&(e.innerHTML=`
    <div style="text-align: center; padding: 44px 20px; color: var(--fg-muted);">
      Synchronizing release registry…
    </div>
  `)}function Se({history:e,activeRelease:a,onPromote:i,onDelete:s}){var p,m;const n=t("#releaseHistoryList"),r=t("#historyCountBadge"),c=Object.entries(e||{}).sort((d,o)=>{var v,w;return(((v=o[1])==null?void 0:v.publishedAt)||0)-(((w=d[1])==null?void 0:w.publishedAt)||0)});if(r&&(r.textContent=String(c.length)),!n)return;if(c.length===0){n.innerHTML=`
      <div style="text-align: center; padding: 48px 20px; color: var(--fg-muted);">
        <p style="font-size: 15px; font-weight: 700; color: var(--brand-navy);">No Historical Releases Recorded</p>
        <p style="font-size: 13px; margin-top: 4px;">Releases published through this dashboard will appear here with rollback and export controls.</p>
      </div>
    `;return}const g=((p=t("#historyFilterSelect"))==null?void 0:p.value)||"all",u=(((m=t("#historySearchInput"))==null?void 0:m.value)||"").trim().toLowerCase(),l=c.filter(([,d])=>g==="mandatory"&&!d.mandatory||g==="optional"&&d.mandatory?!1:u?`${d.version||""} ${d.fileName||""} ${d.releaseNotes||""} ${d.sha512||""}`.toLowerCase().includes(u):!0);if(l.length===0){n.innerHTML=`
      <div style="text-align: center; padding: 36px; color: var(--fg-muted);">
        No releases match your search or filter criteria.
      </div>
    `;return}n.innerHTML=l.map(([d,o])=>{const v=a&&R(a.version)===R(o.version),w=o.size?j(o.size):"--",f=k(o.version||d.replace(/^v/,""));return`
        <article class="history-card ${v?"is-active-release":""}" data-key="${k(d)}">
          <div class="history-card-header">
            <div class="history-main-info">
              <span class="history-version">v${f}</span>
              <span class="pill ${o.mandatory?"pill-mandatory":"pill-optional"}">
                ${o.mandatory?"Mandatory Patch":"Optional Update"}
              </span>
              ${v?'<span class="pill pill-success">● Active Live Release</span>':'<span class="pill pill-channel">Archived Release</span>'}
              <span class="pill pill-channel">Windows · x64</span>
            </div>

            <div class="history-actions">
              ${v?"":`<button type="button" class="btn btn-secondary btn-sm rollback-btn" data-key="${k(d)}">Rollback to this</button>`}
              ${o.downloadUrl?`<a href="${k(o.downloadUrl)}" target="_blank" rel="noopener" class="btn btn-secondary btn-sm">Download .exe</a>`:""}
              <button type="button" class="btn btn-secondary btn-sm copy-payload-btn" data-key="${k(d)}">Copy JSON</button>
              <button type="button" class="btn btn-danger btn-sm delete-history-btn" data-key="${k(d)}" aria-label="Delete release v${f}">Delete</button>
            </div>
          </div>

          <div class="history-details-grid">
            <div class="history-detail-item">
              <span class="detail-label">Published At</span>
              <span class="detail-value">${k(ie(o.publishedAt))}</span>
            </div>
            <div class="history-detail-item">
              <span class="detail-label">Installer Binary</span>
              <span class="detail-value font-mono">${k(o.fileName||"AgenticHarness-Setup.exe")}</span>
            </div>
            <div class="history-detail-item">
              <span class="detail-label">Package Size</span>
              <span class="detail-value">${k(w)} ${o.size?`<span style="font-weight: 400; color: var(--fg-muted); font-size: 11px;">(${Number(o.size).toLocaleString()} B)</span>`:""}</span>
            </div>
            <div class="history-detail-item" style="grid-column: 1 / -1;">
              <span class="detail-label">Base64 SHA-512 Checksum</span>
              <div style="display: flex; align-items: center; gap: 8px; margin-top: 3px;">
                <span class="detail-value font-mono" style="font-size: 12px; background: var(--bg-input); padding: 6px 10px; border-radius: var(--radius-sm); border: 1px solid var(--border-subtle); flex: 1; overflow-x: auto; white-space: nowrap;">${k(o.sha512||"No checksum available")}</span>
                ${o.sha512?`<button type="button" class="btn btn-secondary btn-sm copy-sha-btn" data-sha="${k(o.sha512)}">Copy Hash</button>`:""}
              </div>
            </div>
          </div>

          <div class="history-notes-box">
            <div class="detail-label" style="margin-bottom: 6px;">Release Notes &amp; Changelog</div>
            <div class="history-notes-content">${k(o.releaseNotes||"No changelog documented for this release.")}</div>
          </div>

          ${o.latestYmlUrl?`
            <div class="history-manifest-link">
              <span class="detail-label">Manifest Endpoint:</span>
              <a href="${k(o.latestYmlUrl)}" target="_blank" rel="noopener" class="font-mono" style="font-size: 12px; color: var(--brand-blue);">
                ${k(o.latestYmlUrl)}
              </a>
            </div>
          `:""}
        </article>
      `}).join(""),n.querySelectorAll(".copy-sha-btn").forEach(d=>{d.addEventListener("click",async()=>{try{await T(d.dataset.sha||""),y("SHA-512 checksum copied to clipboard","info")}catch{y("Unable to copy checksum","error")}})}),n.querySelectorAll(".copy-payload-btn").forEach(d=>{d.addEventListener("click",async()=>{const o=e[d.dataset.key];if(o)try{await T(JSON.stringify(o,null,2)),y("Release payload copied to clipboard","info")}catch{y("Unable to copy payload","error")}})}),n.querySelectorAll(".rollback-btn").forEach(d=>{d.addEventListener("click",async()=>{const o=d.dataset.key,v=e[o];if(!v)return;await Y({title:`Promote v${v.version} to Live?`,message:`This will set version ${v.version} as the active live release in the Agentic-HARNESS update feed.`,confirmLabel:"Promote Release",isDanger:!1})&&await i(o)})}),n.querySelectorAll(".delete-history-btn").forEach(d=>{d.addEventListener("click",async()=>{const o=d.dataset.key,v=e[o];await Y({title:"Delete from Release Registry",message:`Remove version ${(v==null?void 0:v.version)||o} from the historical registry? This cannot be undone.`,confirmLabel:"Delete Entry",isDanger:!0})&&await s(o)})})}function ke({getHistory:e,onFilterChange:a,onClearHistory:i}){var s,n,r,c;(s=t("#historySearchInput"))==null||s.addEventListener("input",a),(n=t("#historyFilterSelect"))==null||n.addEventListener("change",a),(r=t("#exportHistoryBtn"))==null||r.addEventListener("click",()=>{const g=e()||{},u=JSON.stringify(g,null,2),l=new Blob([u],{type:"application/json"}),p=URL.createObjectURL(l),m=document.createElement("a");m.href=p,m.download=`agentic-harness-release-registry-${new Date().toISOString().slice(0,10)}.json`,m.click(),URL.revokeObjectURL(p),y("Release registry exported as JSON","success")}),(c=t("#clearHistoryBtn"))==null||c.addEventListener("click",async()=>{await Y({title:"Clear Release Registry",message:"Delete all archived release entries? The currently active release will remain preserved.",confirmLabel:"Clear Registry",isDanger:!0})&&await i()})}function Ae(){return`
    <section id="tab-tools" class="tab-content" role="tabpanel" aria-labelledby="tabBtnTools">
      <div class="card">
        <div class="card-header">
          <div class="card-title-group">
            <span class="eyebrow">Client-Side Cryptography</span>
            <h2 class="card-title">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="var(--brand-teal)" stroke-width="2">
                <rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
                <path d="M7 11V7a5 5 0 0 1 10 0v4" />
              </svg>
              SHA-512 Hash &amp; Manifest Studio
            </h2>
          </div>
          <span class="pill pill-channel">Web Crypto API · 100% Local</span>
        </div>

        <p class="card-desc" style="margin-bottom: 20px;">
          Electron-updater requires a <strong>Base64-encoded SHA-512 checksum</strong> and exact byte size.
          Drag and drop any built installer or file below to compute its digest locally in your browser.
        </p>

        <div id="hashDropzone" class="dropzone" tabindex="0" role="button" aria-label="Drop installer file or click to browse">
          <div class="dropzone-icon">
            <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
              <polyline points="17 8 12 3 7 8" />
              <line x1="12" y1="3" x2="12" y2="15" />
            </svg>
          </div>
          <div class="dropzone-text">
            <h3>Drop AgenticHarness-Setup.exe or Click to Browse</h3>
            <p>Calculates Base64 SHA-512, Hexadecimal SHA-512, and exact byte length</p>
          </div>
          <input type="file" id="hashFileInput" class="hidden" />
        </div>

        <div id="hashResultBox" class="hash-result-box hidden">
          <div style="display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 8px;">
            <strong id="hashFileName" class="font-mono" style="color: var(--text-primary);">Setup.exe</strong>
            <span id="hashFileSize" class="pill pill-channel">0 Bytes</span>
          </div>

          <div class="form-group" style="margin-top: 8px;">
            <label class="form-label" for="hashBase64Output">
              Base64 SHA-512 Checksum (Standard electron-updater format)
              <button id="copyHashBase64Btn" type="button" class="btn btn-secondary btn-sm">Copy</button>
            </label>
            <input id="hashBase64Output" class="font-mono" readonly />
          </div>

          <div class="form-group">
            <label class="form-label" for="hashHexOutput">
              Hexadecimal SHA-512 Checksum
              <button id="copyHashHexBtn" type="button" class="btn btn-secondary btn-sm">Copy</button>
            </label>
            <input id="hashHexOutput" class="font-mono" readonly />
          </div>

          <div style="display: flex; gap: 12px; margin-top: 8px; flex-wrap: wrap;">
            <button id="applyHashToFormBtn" type="button" class="btn btn-primary btn-sm">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <polyline points="20 6 9 17 4 12" />
              </svg>
              Apply to Publisher Form
            </button>
            <button id="downloadLatestYmlBtn" type="button" class="btn btn-crimson btn-sm">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                <polyline points="7 10 12 15 17 10" />
                <line x1="12" y1="15" x2="12" y2="3" />
              </svg>
              Generate &amp; Download latest.yml
            </button>
          </div>
        </div>
      </div>
    </section>
  `}function Ce({onApplyToForm:e}){var r,c,g,u;const a=t("#hashDropzone"),i=t("#hashFileInput");let s=null;async function n(l){const p=t("#hashResultBox"),m=t("#hashFileName"),d=t("#hashFileSize"),o=t("#hashBase64Output"),v=t("#hashHexOutput");p.classList.remove("hidden"),m.textContent=l.name,d.textContent=`${Number(l.size).toLocaleString()} bytes (${j(l.size)})`,o.value="Calculating SHA-512 using Web Crypto API…",v.value="Computing…";try{const w=await l.arrayBuffer(),f=await crypto.subtle.digest("SHA-512",w),A=new Uint8Array(f);let E="";for(let L=0;L<A.byteLength;L+=1)E+=String.fromCharCode(A[L]);const H=btoa(E),U=Array.from(A).map(L=>L.toString(16).padStart(2,"0")).join("");o.value=H,v.value=U,s={fileName:l.name,size:l.size,sha512Base64:H,sha512Hex:U},y("SHA-512 calculation complete","success")}catch(w){o.value=`Error: ${w.message}`,v.value="",y(`Cryptography error: ${w.message}`,"error")}}a==null||a.addEventListener("click",()=>i==null?void 0:i.click()),a==null||a.addEventListener("keydown",l=>{(l.key==="Enter"||l.key===" ")&&(l.preventDefault(),i==null||i.click())}),["dragenter","dragover"].forEach(l=>{a==null||a.addEventListener(l,p=>{p.preventDefault(),a.classList.add("dragover")})}),["dragleave","drop"].forEach(l=>{a==null||a.addEventListener(l,p=>{p.preventDefault(),a.classList.remove("dragover")})}),a==null||a.addEventListener("drop",l=>{var m,d;const p=(d=(m=l.dataTransfer)==null?void 0:m.files)==null?void 0:d[0];p&&n(p)}),i==null||i.addEventListener("change",l=>{var m;const p=(m=l.target.files)==null?void 0:m[0];p&&n(p)}),(r=t("#copyHashBase64Btn"))==null||r.addEventListener("click",async()=>{var p;const l=(p=t("#hashBase64Output"))==null?void 0:p.value;l&&(await T(l),y("Base64 SHA-512 checksum copied","info"))}),(c=t("#copyHashHexBtn"))==null||c.addEventListener("click",async()=>{var p;const l=(p=t("#hashHexOutput"))==null?void 0:p.value;l&&(await T(l),y("Hexadecimal SHA-512 checksum copied","info"))}),(g=t("#applyHashToFormBtn"))==null||g.addEventListener("click",()=>{s&&e(s)}),(u=t("#downloadLatestYmlBtn"))==null||u.addEventListener("click",()=>{var A;if(!s)return;const l=((A=t("#version"))==null?void 0:A.value.trim())||"1.0.0",{fileName:p,sha512Base64:m,size:d}=s,o=[`version: ${l}`,"files:",`  - url: ${p}`,`    sha512: ${m}`,`    size: ${d}`,`path: ${p}`,`sha512: ${m}`,`releaseDate: '${new Date().toISOString()}'`].join(`
`)+`
`,v=new Blob([o],{type:"text/yaml"}),w=URL.createObjectURL(v),f=document.createElement("a");f.href=w,f.download="latest.yml",f.click(),URL.revokeObjectURL(w),y("Downloaded generated latest.yml manifest","success")})}function Ee(){return`
    <section id="tab-simulator" class="tab-content" role="tabpanel" aria-labelledby="tabBtnSimulator">
      <div class="card">
        <div class="card-header">
          <div class="card-title-group">
            <span class="eyebrow">Client Verification Workbench</span>
            <h2 class="card-title">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="var(--brand-blue)" stroke-width="2">
                <polyline points="4 17 10 11 4 5" />
                <line x1="12" y1="19" x2="20" y2="19" />
              </svg>
              Desktop App Update Simulator
            </h2>
          </div>
          <span class="pill pill-channel">SemVer Evaluation</span>
        </div>

        <p class="card-desc" style="margin-bottom: 20px;">
          Test how the <strong>Agentic-HARNESS Desktop</strong> client (Electron runtime) evaluates the remote
          release feed using semantic version comparison.
        </p>

        <div class="form-row" style="align-items: flex-end; margin-bottom: 20px;">
          <div class="form-group">
            <label class="form-label" for="simClientVersion">
              Installed Version
              <span class="form-hint">Version running on user's desktop</span>
            </label>
            <input id="simClientVersion" class="font-mono" value="1.0.0" placeholder="1.0.0" />
          </div>

          <div class="form-group">
            <label class="form-label" for="simRemoteVersion">
              Remote Release Version
              <span class="form-hint">Synced with active release (editable for testing)</span>
            </label>
            <input id="simRemoteVersion" class="font-mono" value="1.2.0" placeholder="1.2.0" />
          </div>

          <div class="form-group" style="flex: 0 0 auto;">
            <button id="runSimBtn" type="button" class="btn btn-primary" style="height: 44px; white-space: nowrap;">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <polygon points="5 3 19 12 5 21 5 3" />
              </svg>
              Simulate Check
            </button>
          </div>
        </div>

        <div id="simResultBox" class="terminal-box" style="flex-direction: column; align-items: stretch; gap: 10px;">
          <div style="display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 8px;">
            <strong style="color: #38bdf8;">Simulation Outcome:</strong>
            <span id="simOutcomeBadge" class="pill pill-optional">Ready</span>
          </div>
          <div id="simLog" class="font-mono" style="font-size: 12px; color: #cbd5e1; line-height: 1.65;">
            Press "Simulate Check" to evaluate installed vs remote release.
          </div>
        </div>
      </div>
    </section>
  `}function Le(e){const a=t("#simRemoteVersion");a&&(e!=null&&e.version)&&(a.value=e.version)}function F(e){var g,u;const a=(((g=t("#simClientVersion"))==null?void 0:g.value)||"").trim(),i=(((u=t("#simRemoteVersion"))==null?void 0:u.value)||"").trim(),s=t("#simOutcomeBadge"),n=t("#simLog");if(!s||!n)return;if(!i){s.className="pill pill-optional",s.textContent="No Remote Release",n.textContent="No remote release version is available to compare against.";return}if(!_(a)||!_(i)){s.className="pill pill-mandatory",s.textContent="Invalid Version";const l=[];_(a)||l.push(`Installed version "${a||"(empty)"}" is not valid SemVer.`),_(i)||l.push(`Remote version "${i}" is not valid SemVer.`),n.innerHTML=["[Error] Semantic version validation failed.",...l,"[Hint] Expected format: MAJOR.MINOR.PATCH (e.g. 1.2.0 or 1.2.0-beta.1)."].map(k).join("<br>");return}const r=re(i,a),c=[`[Client] Installed Version: ${a}`,`[Remote] Feed Version:      ${i}`];if(r>0){const l=(e==null?void 0:e.mandatory)===!0;s.className=`pill ${l?"pill-mandatory":"pill-channel"}`,s.textContent=l?"Mandatory Update Available":"Update Available",c.push(`[Decision] Remote (${i}) > Installed (${a})`),c.push('[Action] AutoUpdater event: "update-available"'),e!=null&&e.downloadUrl&&c.push(`[Download] ${e.downloadUrl}`),c.push("[Verification] Validating SHA-512 digest against downloaded package…"),c.push(l?"[Policy] MANDATORY: Client enforces immediate install & restart.":"[Policy] OPTIONAL: Client notifies user to install at convenience.")}else r===0?(s.className="pill pill-success",s.textContent="Already Up to Date",c.push(`[Decision] Installed (${a}) == Remote (${i})`),c.push('[Action] AutoUpdater event: "update-not-available"'),c.push("[Status] No action required. Running latest build.")):(s.className="pill pill-optional",s.textContent="Ahead of Remote",c.push(`[Decision] Installed (${a}) > Remote (${i})`),c.push("[Status] Local developer or pre-release build detected."));n.innerHTML=c.map(k).join("<br>")}function Be({getActiveRelease:e}){var a,i,s;(a=t("#runSimBtn"))==null||a.addEventListener("click",()=>F(e())),(i=t("#simClientVersion"))==null||i.addEventListener("input",()=>F(e())),(s=t("#simRemoteVersion"))==null||s.addEventListener("input",()=>F(e()))}const ae="agentic_harness_updater_sidebar_collapsed";function He(e){var w,f,A,E,H,U,L,I;const a=O.getFeedEndpoint();e.innerHTML=`
    ${ce()}
    <div id="appInterface" class="app-layout hidden">
      ${he()}
      <div class="main-workspace">
        ${pe()}
        <main class="dashboard-scroll">
          <div class="platform-container">
            ${ue()}
            ${me(a)}
            ${ge()}
            ${we()}
            ${Ae()}
            ${Ee()}
          </div>
        </main>
      </div>
      ${ve()}
    </div>
    <div id="toastContainer" class="toast-container" aria-live="polite"></div>
  `;let i=!1;try{i=localStorage.getItem(ae)==="true"}catch{i=!1}const s={user:G.getSession(),activeRelease:null,history:{},sidebarCollapsed:i,mobileMenuOpen:!1},n=window.matchMedia("(max-width: 768px)");function r(){const b=n.matches,h=t("#appSidebar"),x=t("#sidebarBackdrop"),S=t("#sidebarCollapseBtn"),C=t("#mobileMenuBtn"),B=t("#mobileCloseBtn");b?(h==null||h.classList.remove("sidebar--collapsed"),h==null||h.classList.toggle("open",s.mobileMenuOpen),x==null||x.classList.toggle("visible",s.mobileMenuOpen),x==null||x.setAttribute("aria-hidden",s.mobileMenuOpen?"false":"true"),S&&(S.hidden=!0,S.setAttribute("aria-hidden","true")),C&&(C.hidden=!1,C.setAttribute("aria-hidden","false"),C.setAttribute("aria-expanded",s.mobileMenuOpen?"true":"false")),B&&(B.hidden=!s.mobileMenuOpen,B.setAttribute("aria-hidden",s.mobileMenuOpen?"false":"true"))):(s.mobileMenuOpen=!1,h==null||h.classList.remove("open"),x==null||x.classList.remove("visible"),x==null||x.setAttribute("aria-hidden","true"),h==null||h.classList.toggle("sidebar--collapsed",s.sidebarCollapsed),S&&(S.hidden=!1,S.setAttribute("aria-hidden","false"),S.setAttribute("aria-expanded",s.sidebarCollapsed?"false":"true"),S.title=s.sidebarCollapsed?"Expand sidebar":"Collapse sidebar",S.setAttribute("aria-label",s.sidebarCollapsed?"Expand sidebar":"Collapse sidebar")),C&&(C.hidden=!0,C.setAttribute("aria-hidden","true")),B&&(B.hidden=!0,B.setAttribute("aria-hidden","true")))}function c(){s.mobileMenuOpen&&(s.mobileMenuOpen=!1,r())}function g(b){let h="Overview & Endpoint";J(".tab-btn").forEach(C=>{const B=C.dataset.tab===b;C.classList.toggle("active",B),C.setAttribute("aria-selected",B?"true":"false"),B&&C.dataset.title&&(h=C.dataset.title)});const x=t("#activeSectionTitle");x&&(x.textContent=h),J(".tab-content").forEach(C=>{C.classList.toggle("active",C.id===b)}),c();const S=b.replace("tab-","");window.location.hash!==`#${S}`&&(window.location.hash=S)}function u(){be(s.activeRelease),Le(s.activeRelease),F(s.activeRelease),Se({history:s.history,activeRelease:s.activeRelease,onPromote:async b=>{const h=await O.promoteRelease(b);s.activeRelease=h.activeRelease,s.history=h.history,u(),y(`v${h.activeRelease.version} promoted to active release`,"success")},onDelete:async b=>{s.history=await O.deleteHistoryEntry(b),u(),y("Removed release entry from registry","info")}})}async function l(){xe();const{activeRelease:b,history:h}=await O.fetchState();s.activeRelease=b,s.history=h,u()}function p(b){s.user=b;const h=t("#authGate"),x=t("#appInterface");if(!b){h==null||h.classList.remove("hidden"),x==null||x.classList.add("hidden");return}const S=b.email||"admin@agentic-harness.local";t("#headerUserEmail").textContent=S,t("#userAvatar").textContent=(S[0]||"A").toUpperCase(),h==null||h.classList.add("hidden"),x==null||x.classList.remove("hidden"),r(),l()}(w=t("#sidebarCollapseBtn"))==null||w.addEventListener("click",()=>{s.sidebarCollapsed=!s.sidebarCollapsed;try{localStorage.setItem(ae,String(s.sidebarCollapsed))}catch{}r()}),(f=t("#mobileMenuBtn"))==null||f.addEventListener("click",()=>{s.mobileMenuOpen=!0,r()}),(A=t("#mobileCloseBtn"))==null||A.addEventListener("click",c),(E=t("#sidebarBackdrop"))==null||E.addEventListener("click",c),document.addEventListener("keydown",b=>{b.key==="Escape"&&s.mobileMenuOpen&&c()}),typeof n.addEventListener=="function"?n.addEventListener("change",r):typeof n.addListener=="function"&&n.addListener(r),J(".tab-btn").forEach(b=>{b.addEventListener("click",()=>g(b.dataset.tab))});const m=()=>{const b=window.location.hash.replace("#","").trim();if(!b)return;const h=`tab-${b}`;t(`#${h}`)&&g(h)};m(),window.addEventListener("hashchange",m);const d=t("#gatePassword"),o=t("#toggleGatePassword"),v=t("#authGateMessage");o==null||o.addEventListener("click",b=>{if(b.preventDefault(),!d)return;const h=d.type==="password";d.type=h?"text":"password",o.textContent=h?"Hide":"Show"}),(H=t("#fillDemoLoginBtn"))==null||H.addEventListener("click",()=>{t("#gateEmail").value="admin@agentic-harness.local",t("#gatePassword").value="demo-admin-2026",v&&(v.textContent="")}),(U=t("#authLoginForm"))==null||U.addEventListener("submit",async b=>{var B,Z;b.preventDefault();const h=(B=t("#gateEmail"))==null?void 0:B.value.trim(),x=((Z=t("#gatePassword"))==null?void 0:Z.value)||"",S=t("#gateLoginBtn"),C=S.innerHTML;v&&(v.textContent=""),S.disabled=!0,S.innerHTML='<span class="status-dot"></span> Signing in…';try{const P=await G.signIn(h,x);p(P),y(`Signed in (demo) as ${P.email}`,"success")}catch(P){v&&(v.textContent=P.message,v.style.color="var(--status-error)"),y(P.message,"error")}finally{S.disabled=!1,S.innerHTML=C}}),(L=t("#signOutBtn"))==null||L.addEventListener("click",()=>{G.signOut(),p(null),y("Signed out of Agentic Harness console","info")}),(I=t("#refreshBtn"))==null||I.addEventListener("click",async()=>{const b=t("#refreshBtn");b.classList.add("spinning"),b.disabled=!0;try{await l(),y("Release data synchronized","success")}finally{setTimeout(()=>{b.classList.remove("spinning"),b.disabled=!1},320)}}),fe({getActiveRelease:()=>s.activeRelease,feedEndpoint:a}),ye({onSwitchTab:g,getUser:()=>s.user,onPublish:async b=>{const h=await O.publishRelease(b);s.activeRelease=h.activeRelease,s.history=h.history,u()}}),ke({getHistory:()=>s.history,onFilterChange:()=>u(),onClearHistory:async()=>{s.history=await O.clearHistory(s.activeRelease),u(),y("Archived release registry cleared","info")}}),Ce({onApplyToForm:b=>{var h;t("#sha512").value=b.sha512Base64,t("#fileSize").value=String(b.size),M(((h=s.user)==null?void 0:h.uid)||"demo-admin"),g("tab-publish"),y("SHA-512 checksum and byte size applied to publish form","success")}}),Be({getActiveRelease:()=>s.activeRelease}),r(),p(s.user)}const se=document.getElementById("app");se&&He(se);
