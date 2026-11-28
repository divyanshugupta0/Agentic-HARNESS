(function(){const s=document.createElement("link").relList;if(s&&s.supports&&s.supports("modulepreload"))return;for(const n of document.querySelectorAll('link[rel="modulepreload"]'))i(n);new MutationObserver(n=>{for(const l of n)if(l.type==="childList")for(const p of l.addedNodes)p.tagName==="LINK"&&p.rel==="modulepreload"&&i(p)}).observe(document,{childList:!0,subtree:!0});function a(n){const l={};return n.integrity&&(l.integrity=n.integrity),n.referrerPolicy&&(l.referrerPolicy=n.referrerPolicy),n.crossOrigin==="use-credentials"?l.credentials="include":n.crossOrigin==="anonymous"?l.credentials="omit":l.credentials="same-origin",l}function i(n){if(n.ep)return;n.ep=!0;const l=a(n);fetch(n.href,l)}})();const t=(e,s=document)=>s.querySelector(e),_=(e,s=document)=>Array.from(s.querySelectorAll(e));function S(e){if(e==null)return"";const s=document.createElement("div");return s.textContent=String(e),s.innerHTML}async function M(e){if(navigator.clipboard&&window.isSecureContext){await navigator.clipboard.writeText(e);return}const s=document.createElement("textarea");s.value=e,s.style.position="fixed",s.style.opacity="0",document.body.appendChild(s),s.focus(),s.select();const a=document.execCommand("copy");if(s.remove(),!a)throw new Error("Clipboard copy is unavailable in this browser context.")}const Y="agentic_harness_updater_demo_session",ee=/^[^\s@]+@[^\s@]+\.[^\s@]+$/,j={getSession(){try{const e=localStorage.getItem(Y);return e?JSON.parse(e):null}catch{return null}},async signIn(e,s){const a=String(e||"").trim(),i=String(s||"");if(!ee.test(a))throw new Error("Please enter a valid administrator email address.");if(i.length<6)throw new Error("Password must be at least 6 characters.");await new Promise(l=>setTimeout(l,260));const n={uid:"demo-admin",email:a,role:"Demo Administrator",signedInAt:Date.now()};try{localStorage.setItem(Y,JSON.stringify(n))}catch{}return n},signOut(){try{localStorage.removeItem(Y)}catch{}}},te=/^v?(\d+)\.(\d+)\.(\d+)(?:-([0-9A-Za-z.-]+))?(?:\+([0-9A-Za-z.-]+))?$/;function B(e){return String(e||"").trim().replace(/^v/i,"")}function q(e){return`v${B(e).replace(/[.#$/[\]]/g,"_")}`}function G(e){const s=String(e||"").trim().match(te);if(!s)return null;const[,a,i,n,l]=s;return{major:Number(a),minor:Number(i),patch:Number(n),prerelease:l?l.split("."):[]}}function D(e){return G(e)!==null}function se(e,s){if(e.length===0&&s.length===0)return 0;if(e.length===0)return 1;if(s.length===0)return-1;const a=Math.max(e.length,s.length);for(let i=0;i<a;i+=1){if(i>=e.length)return-1;if(i>=s.length)return 1;const n=e[i],l=s[i],p=/^\d+$/.test(n),f=/^\d+$/.test(l);if(p&&f){const v=Number(n)-Number(l);if(v!==0)return v>0?1:-1}else{if(p!==f)return p?-1:1;if(n!==l)return n>l?1:-1}}return 0}function ae(e,s){const a=G(e),i=G(s);if(!a||!i)return null;for(const n of["major","minor","patch"]){if(a[n]>i[n])return 1;if(a[n]<i[n])return-1}return se(a.prerelease,i.prerelease)}const z="agentic_harness_updater_active_release",H="agentic_harness_updater_release_registry",ne="https://demo-feed.agentic-harness.local/appUpdates/windows/latest.json",W=[{version:"1.2.0",downloadUrl:"https://github.com/divyanshugupta0/Agentic-HARNESS/releases/download/v1.2.0/AgenticHarness-Setup-1.2.0.exe",latestYmlUrl:"https://github.com/divyanshugupta0/Agentic-HARNESS/releases/download/v1.2.0/latest.yml",fileName:"AgenticHarness-Setup-1.2.0.exe",sha512:"9nQmR4kL2vP8xT1wY6zB3cF5hJ7mN0pQ2rS4tU6vW8xY0zA2bC4dE6fG8hI0jK2lM4nO6pQ8rS0tU2vW4xY6z==",size:84932608,mandatory:!1,releaseNotes:`### Agentic-HARNESS Desktop v1.2.0
- Added multi-provider model routing with live SSE streaming
- Hardened Electron preload IPC channel allowlist
- Improved workspace file tree indexing & memory store caching`,publishedAt:Date.now()-1e3*60*60*36,publishedBy:"demo-admin"},{version:"1.1.0",downloadUrl:"https://github.com/divyanshugupta0/Agentic-HARNESS/releases/download/v1.1.0/AgenticHarness-Setup-1.1.0.exe",latestYmlUrl:"https://github.com/divyanshugupta0/Agentic-HARNESS/releases/download/v1.1.0/latest.yml",fileName:"AgenticHarness-Setup-1.1.0.exe",sha512:"4kL8mN2pQ6rS0tU4vW8xY2zA6bC0dE4fG8hI2jK6lM0nO4pQ8rS2tU6vW0xY4zA8bC2dE6fG0hI4jK8lM2nO6p==",size:81240064,mandatory:!0,releaseNotes:`### Security & Runtime Patch v1.1.0
- Mandatory sandbox boundary patch for shellTool execution
- Fixed PiP overlay focus restoration on Windows 11`,publishedAt:Date.now()-1e3*60*60*24*9,publishedBy:"demo-admin"},{version:"1.0.0",downloadUrl:"https://github.com/divyanshugupta0/Agentic-HARNESS/releases/download/v1.0.0/AgenticHarness-Setup-1.0.0.exe",latestYmlUrl:"https://github.com/divyanshugupta0/Agentic-HARNESS/releases/download/v1.0.0/latest.yml",fileName:"AgenticHarness-Setup-1.0.0.exe",sha512:"1aB3cD5eF7gH9iJ1kL3mN5oP7qR9sT1uV3wX5yZ7aB9cD1eF3gH5iJ7kL9mN1oP3qR5sT7uV9wX1yZ3aB5cD7e==",size:76546048,mandatory:!1,releaseNotes:`### Initial GA Release v1.0.0
- Autonomous agent workspace, file editor, and local tool sandbox
- SQLite session & desktop OAuth handoff support`,publishedAt:Date.now()-1e3*60*60*24*21,publishedBy:"demo-admin"}];function K(){try{const e=localStorage.getItem(H),s=localStorage.getItem(z);if(!e&&!s){const a={};for(const i of W)a[q(i.version)]=i;localStorage.setItem(H,JSON.stringify(a)),localStorage.setItem(z,JSON.stringify(W[0]))}}catch{}}function O(e,s){try{const a=localStorage.getItem(e);return a?JSON.parse(a):s}catch{return s}}function P(e,s){try{localStorage.setItem(e,JSON.stringify(s))}catch{}}const U={getFeedEndpoint(){return ne},isDemoMode(){return!0},async fetchState(){K();const e=O(z,null),s=O(H,{});return{activeRelease:e,history:s}},async publishRelease(e){K();const s=B(e.version),a=q(s),i={...e,version:s,publishedAt:Date.now()};P(z,i);const n=O(H,{});return n[a]=i,P(H,n),{activeRelease:i,history:n}},async promoteRelease(e){const s=O(H,{}),a=s[e];if(!a)throw new Error("Selected release was not found in the registry.");const i={...a,promotedAt:Date.now()};return P(z,i),{activeRelease:i,history:s}},async deleteHistoryEntry(e){const s=O(H,{});return delete s[e],P(H,s),s},async clearHistory(e){const s={};return e!=null&&e.version&&(s[q(e.version)]={...e}),P(H,s),s}};function ie(){return`
    <div id="authGate" class="auth-gate-wrapper">
      <div class="auth-ambient-bg" aria-hidden="true">
        <div class="ambient-grid-pattern"></div>
        <div class="ambient-orb orb-navy"></div>
        <div class="ambient-orb orb-crimson"></div>
      </div>

      <div class="auth-gate-card">
        <div class="auth-brand-badge">
          <div class="auth-logo-frame">
            <img src="/assets/logo.svg" alt="Agentic-HARNESS Logo" />
          </div>
          <div>
            <span class="eyebrow">Release &amp; Update Hub</span>
            <h1 class="auth-title">Agentic Harness</h1>
            <p class="auth-subtitle">Sign in to access the Release &amp; Update Orchestrator</p>
          </div>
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
                  style="color: var(--accent-cyan); text-decoration: none; font-weight: 600;"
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
  `}function oe(){return`
    <header class="app-header">
      <div class="header-left">
        <button id="mobileMenuBtn" type="button" class="icon-btn mobile-menu-btn" aria-label="Open navigation">
          <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <line x1="3" y1="6" x2="21" y2="6" />
            <line x1="3" y1="12" x2="21" y2="12" />
            <line x1="3" y1="18" x2="21" y2="18" />
          </svg>
        </button>
        <h1 class="app-title" id="activeSectionTitle">Release &amp; Update Orchestrator</h1>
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
  `}function re(){return`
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
  `}function le(){return`
    <div id="sidebarBackdrop" class="sidebar-backdrop"></div>
    <aside id="appSidebar" class="sidebar" aria-label="Release Orchestrator Navigation">
      <div class="sidebar__header">
        <div class="sidebar__brand">
          <div class="sidebar__logo-badge">
            <img src="/assets/logo.svg" alt="Agentic-HARNESS" />
          </div>
          <div class="sidebar__brand-meta">
            <span class="sidebar__brand-text">Agentic Harness</span>
            <span class="sidebar__brand-sub">Version Updater</span>
          </div>
        </div>
        <button id="mobileCloseBtn" type="button" class="icon-btn sidebar__mobile-close" aria-label="Close navigation">
          ✕
        </button>
      </div>

      <nav class="sidebar__nav" aria-label="Orchestrator sections">
        <div class="sidebar__group">
          <span class="sidebar__group-title">Orchestrator</span>

          <button class="tab-btn active" type="button" role="tab" aria-selected="true" data-tab="tab-overview" data-title="Overview &amp; Endpoint" id="tabBtnOverview">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <rect x="3" y="3" width="7" height="7" />
              <rect x="14" y="3" width="7" height="7" />
              <rect x="14" y="14" width="7" height="7" />
              <rect x="3" y="14" width="7" height="7" />
            </svg>
            <span>Overview &amp; Endpoint</span>
          </button>

          <button class="tab-btn" type="button" role="tab" aria-selected="false" data-tab="tab-publish" data-title="Publish Release" id="tabBtnPublish">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <path d="M4.5 16.5c-1.5 1.26-2 5-2 5s3.74-.5 5-2c.71-.84.7-2.13-.09-2.91a2.18 2.18 0 0 0-2.91-.09z" />
              <path d="m12 15-3-3a22 22 0 0 1 2-3.95A12.88 12.88 0 0 1 22 2c0 2.72-.78 7.5-6 11a22.35 22.35 0 0 1-4 2z" />
            </svg>
            <span>Publish Release</span>
          </button>

          <button class="tab-btn" type="button" role="tab" aria-selected="false" data-tab="tab-history" data-title="Release Registry" id="tabBtnHistory">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <circle cx="12" cy="12" r="10" />
              <polyline points="12 8 12 12 14 14" />
            </svg>
            <span>Release Registry</span>
            <span class="tab-badge" id="historyCountBadge">0</span>
          </button>

          <button class="tab-btn" type="button" role="tab" aria-selected="false" data-tab="tab-tools" data-title="SHA-512 &amp; Manifest Studio" id="tabBtnTools">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z" />
            </svg>
            <span>SHA-512 &amp; Manifest</span>
          </button>

          <button class="tab-btn" type="button" role="tab" aria-selected="false" data-tab="tab-simulator" data-title="Desktop App Update Simulator" id="tabBtnSimulator">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <polyline points="4 17 10 11 4 5" />
              <line x1="12" y1="19" x2="20" y2="19" />
            </svg>
            <span>Update Simulator</span>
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
        <button id="signOutBtn" type="button" class="btn btn-secondary btn-sm" style="width: 100%;">
          <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
            <polyline points="16 17 21 12 16 7" />
            <line x1="21" y1="12" x2="9" y2="12" />
          </svg>
          Sign Out
        </button>
      </div>
    </aside>
  `}function I({title:e,message:s,confirmLabel:a="Confirm",isDanger:i=!0}){return new Promise(n=>{const l=t("#confirmModalOverlay"),p=t("#confirmModalTitle"),f=t("#confirmModalMessage"),v=t("#confirmProceedBtn"),o=t("#confirmCancelBtn"),c=t("#closeConfirmModalBtn");if(!l||!p||!f||!v||!o||!c){n(window.confirm(s));return}p.textContent=e||"Confirm Action",f.textContent=s||"Are you sure you want to proceed?",v.textContent=a,v.className=`btn btn-sm ${i?"btn-danger":"btn-primary"}`,l.classList.remove("hidden");const h=y=>{l.classList.add("hidden"),v.removeEventListener("click",d),o.removeEventListener("click",r),c.removeEventListener("click",r),l.removeEventListener("click",b),document.removeEventListener("keydown",w),n(y)},d=()=>h(!0),r=()=>h(!1),b=y=>{y.target===l&&h(!1)},w=y=>{y.key==="Escape"&&h(!1)};v.addEventListener("click",d),o.addEventListener("click",r),c.addEventListener("click",r),l.addEventListener("click",b),document.addEventListener("keydown",w),v.focus()})}function de(){return`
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
  `}function g(e,s="info",a=3400){const i=t("#toastContainer");if(!i)return;const n=document.createElement("div");n.className=`toast ${s}`;let l='<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><line x1="12" y1="16" x2="12" y2="12"/><line x1="12" y1="8" x2="12.01" y2="8"/></svg>';s==="success"?l='<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#15803d" stroke-width="2"><polyline points="20 6 9 17 4 12"/></svg>':s==="error"&&(l='<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#dc2626" stroke-width="2"><circle cx="12" cy="12" r="10"/><line x1="15" y1="9" x2="9" y2="15"/><line x1="9" y1="9" x2="15" y2="15"/></svg>'),n.innerHTML=`
    ${l}
    <span style="flex: 1;">${S(e)}</span>
    <button type="button" aria-label="Dismiss notification" style="background: transparent; border: 0; color: #64748b; cursor: pointer; padding: 2px 6px; font-size: 14px;">✕</button>
  `;const p=()=>{n.parentElement&&(n.style.opacity="0",n.style.transform="translateX(100%)",setTimeout(()=>n.remove(),200))};n.querySelector("button").addEventListener("click",p),i.appendChild(n),setTimeout(p,a)}function F(e){if(e==null||e===""||Number.isNaN(Number(e)))return"--";const s=Number(e);return s<1024?`${s} B`:s<1024*1024?`${(s/1024).toFixed(1)} KB`:s<1024*1024*1024?`${(s/(1024*1024)).toFixed(1)} MB`:`${(s/(1024*1024*1024)).toFixed(2)} GB`}function X(e){if(!e)return"Unknown date";const s=new Date(e);return Number.isNaN(s.getTime())?"Unknown date":s.toLocaleString()}function ce(e){return`
    <section id="tab-overview" class="tab-content active" role="tabpanel" aria-labelledby="tabBtnOverview">
      <div class="card">
        <div class="card-header">
          <div class="card-title-group">
            <span class="eyebrow">Distribution Service</span>
            <h2 class="card-title">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="var(--accent-cyan)" stroke-width="2">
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
          <div class="terminal-content" id="endpoint">${S(e)}</div>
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
  `}function pe(e){if(!e){t("#kpiVersion").textContent="v0.0.0",t("#kpiUpdateType").textContent="No active release",t("#kpiSize").textContent="-- MB",t("#kpiFileName").textContent="None",t("#showcaseVersion").textContent="v0.0.0 (Unpublished)",t("#showcasePill").className="pill pill-optional",t("#showcasePill").textContent="Draft Mode",t("#showcaseDate").textContent="None",t("#showcaseFileName").textContent="None",t("#showcaseSize").textContent="--",t("#showcaseSha512").textContent="--",t("#showcaseNotes").textContent="No release has been published to the live feed yet.",t("#showcaseDownloadLink").classList.add("hidden"),Q(null);return}const s=e.mandatory===!0,a=`v${e.version}`,i=e.size?F(e.size):"--";t("#kpiVersion").textContent=a,t("#kpiUpdateType").textContent=s?"Mandatory Patch":"Optional Update",t("#kpiSize").textContent=i,t("#kpiFileName").textContent=e.fileName||"AgenticHarness-Setup.exe",t("#showcaseVersion").textContent=a;const n=t("#showcasePill");n.className=`pill ${s?"pill-mandatory":"pill-optional"}`,n.textContent=s?"Mandatory Patch":"Optional Update",t("#showcaseDate").textContent=X(e.publishedAt),t("#showcaseFileName").textContent=e.fileName||"AgenticHarness-Setup.exe",t("#showcaseSize").textContent=e.size?`${Number(e.size).toLocaleString()} bytes (${i})`:"--",t("#showcaseSha512").textContent=e.sha512||"--",t("#showcaseNotes").textContent=e.releaseNotes||"No changelog documented for this release.";const l=t("#showcaseDownloadLink");e.downloadUrl?(l.href=e.downloadUrl,l.classList.remove("hidden")):l.classList.add("hidden"),Q(e)}function Q(e){var h,d;const s=t("#securityAuditGrid");if(!s)return;const a=!!((h=e==null?void 0:e.downloadUrl)!=null&&h.startsWith("https://"))&&!!((d=e==null?void 0:e.latestYmlUrl)!=null&&d.startsWith("https://")),i=!!(e!=null&&e.sha512&&e.sha512.length>=20),n=!!(e!=null&&e.releaseNotes&&e.releaseNotes.trim().length>0),l=!!(e!=null&&e.size&&Number(e.size)>0),p=!!(e!=null&&e.version),f=[{title:"Active Release Deployed",desc:"Valid semantic version published to distribution feed",status:p?"ok":"bad",statusText:p?"Verified":"Missing"},{title:"TLS/HTTPS Transport",desc:"Installer & manifest served over encrypted connection",status:a?"ok":"bad",statusText:a?"HTTPS Enforced":"Insecure"},{title:"SHA-512 Checksum Verified",desc:"Base64 digest present for binary tamper validation",status:i?"ok":"bad",statusText:i?"Integrity OK":"Missing Hash"},{title:"Changelog Documented",desc:"Release notes available for client display",status:n?"ok":"warn",statusText:n?"Documented":"Empty Notes"},{title:"Installer Footprint Audit",desc:"Byte count declared for progress reporting",status:l?"ok":"warn",statusText:l?"Validated":"Size Unset"}],v=f.filter(r=>r.status==="ok").length,o=Math.round(v/f.length*100);t("#kpiScore").textContent=`${o}%`,t("#kpiSecuritySummary").textContent=o===100?"All Checks Passed":`${v} of ${f.length} benchmarks met`;const c=t("#mandatoryNoticeBadge");c&&e&&(c.className=`pill ${e.mandatory?"pill-mandatory":"pill-optional"}`,c.textContent=e.mandatory?"Critical Patch Channel":"Standard Channel"),s.innerHTML=f.map(r=>`
      <div class="audit-card">
        <div class="audit-info">
          <span class="audit-title">${S(r.title)}</span>
          <span class="audit-desc">${S(r.desc)}</span>
        </div>
        <span class="audit-status-badge ${r.status}">${S(r.statusText)}</span>
      </div>
    `).join("")}function ue({getActiveRelease:e,feedEndpoint:s}){var a,i;(a=t("#copyEndpointBtn"))==null||a.addEventListener("click",async()=>{try{await M(s),g("Update feed URL copied to clipboard","success")}catch{g("Failed to copy URL to clipboard","error")}}),(i=t("#previewFeedJsonBtn"))==null||i.addEventListener("click",async()=>{const n=e();if(!n){g("No active release payload available to copy","error");return}try{await M(JSON.stringify(n,null,2)),g("Active feed JSON payload copied to clipboard","success")}catch{g("Failed to copy feed JSON","error")}})}function he(){return`
    <section id="tab-publish" class="tab-content" role="tabpanel" aria-labelledby="tabBtnPublish">
      <div class="card">
        <div class="card-header">
          <div class="card-title-group">
            <span class="eyebrow">Release Dispatcher</span>
            <h2 class="card-title">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="var(--accent-cyan)" stroke-width="2">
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
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="var(--accent-cyan)" stroke-width="2">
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
                  <a href="#tools" id="jumpToHashStudioLink" style="color: var(--accent-cyan); font-weight: 600;">Compute in Studio →</a>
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
  `}function R(e="demo-admin"){var d,r,b,w,y,k,A;const s=t("#payloadPreview");if(!s)return;const a=((d=t("#version"))==null?void 0:d.value.trim())||"1.0.0",i=((r=t("#downloadUrl"))==null?void 0:r.value.trim())||"",n=((b=t("#latestYmlUrl"))==null?void 0:b.value.trim())||"",l=((w=t("#sha512"))==null?void 0:w.value.trim())||"",p=(y=t("#fileSize"))==null?void 0:y.value.trim(),f=((k=t("#mandatory"))==null?void 0:k.value)==="true",v=((A=t("#releaseNotes"))==null?void 0:A.value.trim())||"",o=i?decodeURIComponent(i.split("/").pop()||"AgenticHarness-Setup.exe"):`AgenticHarness-Setup-${B(a)||"1.0.0"}.exe`,c={version:B(a)||"1.0.0",downloadUrl:i,latestYmlUrl:n,fileName:o,sha512:l,size:p?Number(p):null,mandatory:f,releaseNotes:v,publishedAt:Date.now(),publishedBy:e};s.textContent=JSON.stringify(c,null,2);const h=t("#sizeFormattedHint");h&&(h.textContent=p?F(p):"Optional")}function J(){["version","downloadUrl","latestYmlUrl","sha512","fileSize"].forEach(e=>{var a;(a=t(`#${e}`))==null||a.classList.remove("invalid");const s=t(`#err-${e}`);s&&(s.textContent="")})}function N(e,s){var i;(i=t(`#${e}`))==null||i.classList.add("invalid");const a=t(`#err-${e}`);a&&(a.textContent=s)}function ve({onSwitchTab:e,onPublish:s,getUser:a}){var i,n,l,p,f;R(((i=a())==null?void 0:i.uid)||"demo-admin"),["version","downloadUrl","latestYmlUrl","sha512","fileSize","mandatory","releaseNotes"].forEach(v=>{const o=t(`#${v}`);o==null||o.addEventListener("input",()=>{var h;o.classList.remove("invalid");const c=t(`#err-${v}`);c&&(c.textContent=""),R(((h=a())==null?void 0:h.uid)||"demo-admin")}),o==null||o.addEventListener("change",()=>{var c;return R(((c=a())==null?void 0:c.uid)||"demo-admin")})}),(n=t("#jumpToHashStudioLink"))==null||n.addEventListener("click",v=>{v.preventDefault(),e("tab-tools")}),(l=t("#parseGithubBtn"))==null||l.addEventListener("click",()=>{var o,c;const v=(((o=t("#githubAutoUrl"))==null?void 0:o.value)||"").trim();if(!v){g("Enter a GitHub release tag or asset URL first","error");return}try{const h=new URL(v);if(!h.hostname.includes("github.com")){g("URL must be hosted on github.com","error");return}const d=h.pathname.split("/").filter(Boolean),r=d[0],b=d[1];if(!r||!b){g("Invalid GitHub repository URL","error");return}let w="";h.pathname.includes("/releases/tag/")?w=d[d.indexOf("tag")+1]||"":h.pathname.includes("/releases/download/")&&(w=d[d.indexOf("download")+1]||"");const y=B(w)||"1.0.0";t("#version").value=y;const k=w||`v${y}`,A=`https://github.com/${r}/${b}/releases/download/${k}`;t("#downloadUrl").value=`${A}/AgenticHarness-Setup-${y}.exe`,t("#latestYmlUrl").value=`${A}/latest.yml`,J(),R(((c=a())==null?void 0:c.uid)||"demo-admin"),g(`Configured endpoints for ${r}/${b} v${y}`,"success")}catch{g("Invalid GitHub URL format","error")}}),(p=t("#fillSampleBtn"))==null||p.addEventListener("click",()=>{var v;t("#version").value="1.3.0",t("#mandatory").value="false",t("#downloadUrl").value="https://github.com/divyanshugupta0/Agentic-HARNESS/releases/download/v1.3.0/AgenticHarness-Setup-1.3.0.exe",t("#latestYmlUrl").value="https://github.com/divyanshugupta0/Agentic-HARNESS/releases/download/v1.3.0/latest.yml",t("#sha512").value="y3uXk9P0oK8nQ+1bM7w4Z2dF9eH3rT1sV8aC6pL4mN2bV0xZ8qW6eR4tY2uI0oP8aS6dF4gH2jK0lZ8x==",t("#fileSize").value="86420480",t("#releaseNotes").value=`### Agentic-HARNESS Desktop v1.3.0
- Added parallel tool execution pipeline
- Improved Electron updater SHA-512 verification
- Reduced memory footprint during long agent sessions`,J(),R(((v=a())==null?void 0:v.uid)||"demo-admin"),g("Sample release metadata populated","info")}),(f=t("#releaseForm"))==null||f.addEventListener("submit",async v=>{var C,L;v.preventDefault(),J();const o=t("#version").value.trim(),c=t("#downloadUrl").value.trim(),h=t("#latestYmlUrl").value.trim(),d=t("#sha512").value.trim(),r=t("#fileSize").value.trim(),b=t("#mandatory").value==="true",w=t("#releaseNotes").value.trim();let y=!1;D(o)||(N("version","Enter a valid semantic version (e.g. 1.3.0 or 1.3.0-beta.1)."),y=!0);let k;try{k=new URL(c),k.protocol!=="https:"&&(N("downloadUrl","Download URL must use HTTPS."),y=!0)}catch{N("downloadUrl","Enter a valid HTTPS download URL."),y=!0}let A;try{A=new URL(h),A.protocol!=="https:"&&(N("latestYmlUrl","latest.yml URL must use HTTPS."),y=!0)}catch{N("latestYmlUrl","Enter a valid HTTPS latest.yml URL."),y=!0}if(d.length<20&&(N("sha512","Enter a valid Base64 SHA-512 checksum (at least 20 characters)."),y=!0),r&&(Number.isNaN(Number(r))||Number(r)<0)&&(N("fileSize","Installer size must be a non-negative number of bytes."),y=!0),y){g("Please fix the highlighted form errors before publishing","error");return}const u=B(o);if(!await I({title:`Publish v${u}?`,message:`This will set v${u} (${b?"Mandatory":"Optional"}) as the active Agentic-HARNESS desktop release in the local registry.`,confirmLabel:"Publish Release",isDanger:b}))return;const x=t("#publishButton"),E=x.innerHTML;x.disabled=!0,x.innerHTML='<span class="status-dot"></span> Publishing…';try{const $=decodeURIComponent(k.pathname.split("/").pop()||`AgenticHarness-Setup-${u}.exe`);await s({version:u,downloadUrl:k.href,latestYmlUrl:A.href,fileName:$,sha512:d,size:r?Number(r):null,mandatory:b,releaseNotes:w,publishedBy:((C=a())==null?void 0:C.uid)||"demo-admin"}),v.target.reset(),R(((L=a())==null?void 0:L.uid)||"demo-admin"),g(`Release v${u} published successfully`,"success"),e("tab-overview")}catch($){g(`Publish failed: ${$.message}`,"error")}finally{x.disabled=!1,x.innerHTML=E}})}function me(){return`
    <section id="tab-history" class="tab-content" role="tabpanel" aria-labelledby="tabBtnHistory">
      <div class="card">
        <div class="card-header">
          <div class="card-title-group">
            <span class="eyebrow">Audit &amp; Rollback Hub</span>
            <h2 class="card-title">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="var(--accent-cyan)" stroke-width="2">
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
  `}function be(){const e=t("#releaseHistoryList");e&&(e.innerHTML=`
    <div style="text-align: center; padding: 44px 20px; color: var(--fg-muted);">
      Synchronizing release registry…
    </div>
  `)}function ye({history:e,activeRelease:s,onPromote:a,onDelete:i}){var c,h;const n=t("#releaseHistoryList"),l=t("#historyCountBadge"),p=Object.entries(e||{}).sort((d,r)=>{var b,w;return(((b=r[1])==null?void 0:b.publishedAt)||0)-(((w=d[1])==null?void 0:w.publishedAt)||0)});if(l&&(l.textContent=String(p.length)),!n)return;if(p.length===0){n.innerHTML=`
      <div style="text-align: center; padding: 48px 20px; color: var(--fg-muted);">
        <p style="font-size: 15px; font-weight: 700; color: var(--brand-navy);">No Historical Releases Recorded</p>
        <p style="font-size: 13px; margin-top: 4px;">Releases published through this dashboard will appear here with rollback and export controls.</p>
      </div>
    `;return}const f=((c=t("#historyFilterSelect"))==null?void 0:c.value)||"all",v=(((h=t("#historySearchInput"))==null?void 0:h.value)||"").trim().toLowerCase(),o=p.filter(([,d])=>f==="mandatory"&&!d.mandatory||f==="optional"&&d.mandatory?!1:v?`${d.version||""} ${d.fileName||""} ${d.releaseNotes||""} ${d.sha512||""}`.toLowerCase().includes(v):!0);if(o.length===0){n.innerHTML=`
      <div style="text-align: center; padding: 36px; color: var(--fg-muted);">
        No releases match your search or filter criteria.
      </div>
    `;return}n.innerHTML=o.map(([d,r])=>{const b=s&&B(s.version)===B(r.version),w=r.size?F(r.size):"--",y=S(r.version||d.replace(/^v/,""));return`
        <article class="history-card ${b?"is-active-release":""}" data-key="${S(d)}">
          <div class="history-card-header">
            <div class="history-main-info">
              <span class="history-version">v${y}</span>
              <span class="pill ${r.mandatory?"pill-mandatory":"pill-optional"}">
                ${r.mandatory?"Mandatory Patch":"Optional Update"}
              </span>
              ${b?'<span class="pill pill-success">● Active Live Release</span>':'<span class="pill pill-channel">Archived Release</span>'}
              <span class="pill pill-channel">Windows · x64</span>
            </div>

            <div class="history-actions">
              ${b?"":`<button type="button" class="btn btn-secondary btn-sm rollback-btn" data-key="${S(d)}">Rollback to this</button>`}
              ${r.downloadUrl?`<a href="${S(r.downloadUrl)}" target="_blank" rel="noopener" class="btn btn-secondary btn-sm">Download .exe</a>`:""}
              <button type="button" class="btn btn-secondary btn-sm copy-payload-btn" data-key="${S(d)}">Copy JSON</button>
              <button type="button" class="btn btn-danger btn-sm delete-history-btn" data-key="${S(d)}" aria-label="Delete release v${y}">Delete</button>
            </div>
          </div>

          <div class="history-details-grid">
            <div class="history-detail-item">
              <span class="detail-label">Published At</span>
              <span class="detail-value">${S(X(r.publishedAt))}</span>
            </div>
            <div class="history-detail-item">
              <span class="detail-label">Installer Binary</span>
              <span class="detail-value font-mono">${S(r.fileName||"AgenticHarness-Setup.exe")}</span>
            </div>
            <div class="history-detail-item">
              <span class="detail-label">Package Size</span>
              <span class="detail-value">${S(w)} ${r.size?`<span style="font-weight: 400; color: var(--fg-muted); font-size: 11px;">(${Number(r.size).toLocaleString()} B)</span>`:""}</span>
            </div>
            <div class="history-detail-item" style="grid-column: 1 / -1;">
              <span class="detail-label">Base64 SHA-512 Checksum</span>
              <div style="display: flex; align-items: center; gap: 8px; margin-top: 3px;">
                <span class="detail-value font-mono" style="font-size: 12px; background: var(--bg-input); padding: 6px 10px; border-radius: var(--radius-sm); border: 1px solid var(--border-subtle); flex: 1; overflow-x: auto; white-space: nowrap;">${S(r.sha512||"No checksum available")}</span>
                ${r.sha512?`<button type="button" class="btn btn-secondary btn-sm copy-sha-btn" data-sha="${S(r.sha512)}">Copy Hash</button>`:""}
              </div>
            </div>
          </div>

          <div class="history-notes-box">
            <div class="detail-label" style="margin-bottom: 6px;">Release Notes &amp; Changelog</div>
            <div class="history-notes-content">${S(r.releaseNotes||"No changelog documented for this release.")}</div>
          </div>

          ${r.latestYmlUrl?`
            <div class="history-manifest-link">
              <span class="detail-label">Manifest Endpoint:</span>
              <a href="${S(r.latestYmlUrl)}" target="_blank" rel="noopener" class="font-mono" style="font-size: 12px; color: var(--accent-cyan);">
                ${S(r.latestYmlUrl)}
              </a>
            </div>
          `:""}
        </article>
      `}).join(""),n.querySelectorAll(".copy-sha-btn").forEach(d=>{d.addEventListener("click",async()=>{try{await M(d.dataset.sha||""),g("SHA-512 checksum copied to clipboard","info")}catch{g("Unable to copy checksum","error")}})}),n.querySelectorAll(".copy-payload-btn").forEach(d=>{d.addEventListener("click",async()=>{const r=e[d.dataset.key];if(r)try{await M(JSON.stringify(r,null,2)),g("Release payload copied to clipboard","info")}catch{g("Unable to copy payload","error")}})}),n.querySelectorAll(".rollback-btn").forEach(d=>{d.addEventListener("click",async()=>{const r=d.dataset.key,b=e[r];if(!b)return;await I({title:`Promote v${b.version} to Live?`,message:`This will set version ${b.version} as the active live release in the Agentic-HARNESS update feed.`,confirmLabel:"Promote Release",isDanger:!1})&&await a(r)})}),n.querySelectorAll(".delete-history-btn").forEach(d=>{d.addEventListener("click",async()=>{const r=d.dataset.key,b=e[r];await I({title:"Delete from Release Registry",message:`Remove version ${(b==null?void 0:b.version)||r} from the historical registry? This cannot be undone.`,confirmLabel:"Delete Entry",isDanger:!0})&&await i(r)})})}function ge({getHistory:e,onFilterChange:s,onClearHistory:a}){var i,n,l,p;(i=t("#historySearchInput"))==null||i.addEventListener("input",s),(n=t("#historyFilterSelect"))==null||n.addEventListener("change",s),(l=t("#exportHistoryBtn"))==null||l.addEventListener("click",()=>{const f=e()||{},v=JSON.stringify(f,null,2),o=new Blob([v],{type:"application/json"}),c=URL.createObjectURL(o),h=document.createElement("a");h.href=c,h.download=`agentic-harness-release-registry-${new Date().toISOString().slice(0,10)}.json`,h.click(),URL.revokeObjectURL(c),g("Release registry exported as JSON","success")}),(p=t("#clearHistoryBtn"))==null||p.addEventListener("click",async()=>{await I({title:"Clear Release Registry",message:"Delete all archived release entries? The currently active release will remain preserved.",confirmLabel:"Clear Registry",isDanger:!0})&&await a()})}function fe(){return`
    <section id="tab-tools" class="tab-content" role="tabpanel" aria-labelledby="tabBtnTools">
      <div class="card">
        <div class="card-header">
          <div class="card-title-group">
            <span class="eyebrow">Client-Side Cryptography</span>
            <h2 class="card-title">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="var(--accent-cyan)" stroke-width="2">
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
  `}function we({onApplyToForm:e}){var l,p,f,v;const s=t("#hashDropzone"),a=t("#hashFileInput");let i=null;async function n(o){const c=t("#hashResultBox"),h=t("#hashFileName"),d=t("#hashFileSize"),r=t("#hashBase64Output"),b=t("#hashHexOutput");c.classList.remove("hidden"),h.textContent=o.name,d.textContent=`${Number(o.size).toLocaleString()} bytes (${F(o.size)})`,r.value="Calculating SHA-512 using Web Crypto API…",b.value="Computing…";try{const w=await o.arrayBuffer(),y=await crypto.subtle.digest("SHA-512",w),k=new Uint8Array(y);let A="";for(let x=0;x<k.byteLength;x+=1)A+=String.fromCharCode(k[x]);const u=btoa(A),m=Array.from(k).map(x=>x.toString(16).padStart(2,"0")).join("");r.value=u,b.value=m,i={fileName:o.name,size:o.size,sha512Base64:u,sha512Hex:m},g("SHA-512 calculation complete","success")}catch(w){r.value=`Error: ${w.message}`,b.value="",g(`Cryptography error: ${w.message}`,"error")}}s==null||s.addEventListener("click",()=>a==null?void 0:a.click()),s==null||s.addEventListener("keydown",o=>{(o.key==="Enter"||o.key===" ")&&(o.preventDefault(),a==null||a.click())}),["dragenter","dragover"].forEach(o=>{s==null||s.addEventListener(o,c=>{c.preventDefault(),s.classList.add("dragover")})}),["dragleave","drop"].forEach(o=>{s==null||s.addEventListener(o,c=>{c.preventDefault(),s.classList.remove("dragover")})}),s==null||s.addEventListener("drop",o=>{var h,d;const c=(d=(h=o.dataTransfer)==null?void 0:h.files)==null?void 0:d[0];c&&n(c)}),a==null||a.addEventListener("change",o=>{var h;const c=(h=o.target.files)==null?void 0:h[0];c&&n(c)}),(l=t("#copyHashBase64Btn"))==null||l.addEventListener("click",async()=>{var c;const o=(c=t("#hashBase64Output"))==null?void 0:c.value;o&&(await M(o),g("Base64 SHA-512 checksum copied","info"))}),(p=t("#copyHashHexBtn"))==null||p.addEventListener("click",async()=>{var c;const o=(c=t("#hashHexOutput"))==null?void 0:c.value;o&&(await M(o),g("Hexadecimal SHA-512 checksum copied","info"))}),(f=t("#applyHashToFormBtn"))==null||f.addEventListener("click",()=>{i&&e(i)}),(v=t("#downloadLatestYmlBtn"))==null||v.addEventListener("click",()=>{var k;if(!i)return;const o=((k=t("#version"))==null?void 0:k.value.trim())||"1.0.0",{fileName:c,sha512Base64:h,size:d}=i,r=[`version: ${o}`,"files:",`  - url: ${c}`,`    sha512: ${h}`,`    size: ${d}`,`path: ${c}`,`sha512: ${h}`,`releaseDate: '${new Date().toISOString()}'`].join(`
`)+`
`,b=new Blob([r],{type:"text/yaml"}),w=URL.createObjectURL(b),y=document.createElement("a");y.href=w,y.download="latest.yml",y.click(),URL.revokeObjectURL(w),g("Downloaded generated latest.yml manifest","success")})}function xe(){return`
    <section id="tab-simulator" class="tab-content" role="tabpanel" aria-labelledby="tabBtnSimulator">
      <div class="card">
        <div class="card-header">
          <div class="card-title-group">
            <span class="eyebrow">Client Verification Workbench</span>
            <h2 class="card-title">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="var(--accent-cyan)" stroke-width="2">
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
  `}function Se(e){const s=t("#simRemoteVersion");s&&(e!=null&&e.version)&&(s.value=e.version)}function V(e){var f,v;const s=(((f=t("#simClientVersion"))==null?void 0:f.value)||"").trim(),a=(((v=t("#simRemoteVersion"))==null?void 0:v.value)||"").trim(),i=t("#simOutcomeBadge"),n=t("#simLog");if(!i||!n)return;if(!a){i.className="pill pill-optional",i.textContent="No Remote Release",n.textContent="No remote release version is available to compare against.";return}if(!D(s)||!D(a)){i.className="pill pill-mandatory",i.textContent="Invalid Version";const o=[];D(s)||o.push(`Installed version "${s||"(empty)"}" is not valid SemVer.`),D(a)||o.push(`Remote version "${a}" is not valid SemVer.`),n.innerHTML=["[Error] Semantic version validation failed.",...o,"[Hint] Expected format: MAJOR.MINOR.PATCH (e.g. 1.2.0 or 1.2.0-beta.1)."].map(S).join("<br>");return}const l=ae(a,s),p=[`[Client] Installed Version: ${s}`,`[Remote] Feed Version:      ${a}`];if(l>0){const o=(e==null?void 0:e.mandatory)===!0;i.className=`pill ${o?"pill-mandatory":"pill-channel"}`,i.textContent=o?"Mandatory Update Available":"Update Available",p.push(`[Decision] Remote (${a}) > Installed (${s})`),p.push('[Action] AutoUpdater event: "update-available"'),e!=null&&e.downloadUrl&&p.push(`[Download] ${e.downloadUrl}`),p.push("[Verification] Validating SHA-512 digest against downloaded package…"),p.push(o?"[Policy] MANDATORY: Client enforces immediate install & restart.":"[Policy] OPTIONAL: Client notifies user to install at convenience.")}else l===0?(i.className="pill pill-success",i.textContent="Already Up to Date",p.push(`[Decision] Installed (${s}) == Remote (${a})`),p.push('[Action] AutoUpdater event: "update-not-available"'),p.push("[Status] No action required. Running latest build.")):(i.className="pill pill-optional",i.textContent="Ahead of Remote",p.push(`[Decision] Installed (${s}) > Remote (${a})`),p.push("[Status] Local developer or pre-release build detected."));n.innerHTML=p.map(S).join("<br>")}function ke({getActiveRelease:e}){var s,a,i;(s=t("#runSimBtn"))==null||s.addEventListener("click",()=>V(e())),(a=t("#simClientVersion"))==null||a.addEventListener("input",()=>V(e())),(i=t("#simRemoteVersion"))==null||i.addEventListener("input",()=>V(e()))}function Ae(e){var d,r,b,w,y,k,A;const s=U.getFeedEndpoint();e.innerHTML=`
    ${ie()}
    <div id="appInterface" class="app-layout hidden">
      ${le()}
      <div class="main-workspace">
        ${oe()}
        <main class="dashboard-scroll">
          <div class="platform-container">
            ${re()}
            ${ce(s)}
            ${he()}
            ${me()}
            ${fe()}
            ${xe()}
          </div>
        </main>
      </div>
      ${de()}
    </div>
    <div id="toastContainer" class="toast-container" aria-live="polite"></div>
  `;const a={user:j.getSession(),activeRelease:null,history:{}};function i(){var u,m;(u=t("#appSidebar"))==null||u.classList.remove("open"),(m=t("#sidebarBackdrop"))==null||m.classList.remove("visible")}function n(u){let m="Release & Update Orchestrator";_(".tab-btn").forEach(C=>{const L=C.dataset.tab===u;C.classList.toggle("active",L),C.setAttribute("aria-selected",L?"true":"false"),L&&C.dataset.title&&(m=C.dataset.title)});const x=t("#activeSectionTitle");x&&(x.textContent=m),_(".tab-content").forEach(C=>{C.classList.toggle("active",C.id===u)}),i();const E=u.replace("tab-","");window.location.hash!==`#${E}`&&(window.location.hash=E)}function l(){pe(a.activeRelease),Se(a.activeRelease),V(a.activeRelease),ye({history:a.history,activeRelease:a.activeRelease,onPromote:async u=>{const m=await U.promoteRelease(u);a.activeRelease=m.activeRelease,a.history=m.history,l(),g(`v${m.activeRelease.version} promoted to active release`,"success")},onDelete:async u=>{a.history=await U.deleteHistoryEntry(u),l(),g("Removed release entry from registry","info")}})}async function p(){be();const{activeRelease:u,history:m}=await U.fetchState();a.activeRelease=u,a.history=m,l()}function f(u){a.user=u;const m=t("#authGate"),x=t("#appInterface");if(!u){m==null||m.classList.remove("hidden"),x==null||x.classList.add("hidden");return}const E=u.email||"admin@agentic-harness.local";t("#headerUserEmail").textContent=E,t("#userAvatar").textContent=(E[0]||"A").toUpperCase(),m==null||m.classList.add("hidden"),x==null||x.classList.remove("hidden"),p()}(d=t("#mobileMenuBtn"))==null||d.addEventListener("click",()=>{var u,m;(u=t("#appSidebar"))==null||u.classList.add("open"),(m=t("#sidebarBackdrop"))==null||m.classList.add("visible")}),(r=t("#mobileCloseBtn"))==null||r.addEventListener("click",i),(b=t("#sidebarBackdrop"))==null||b.addEventListener("click",i),_(".tab-btn").forEach(u=>{u.addEventListener("click",()=>n(u.dataset.tab))});const v=()=>{const u=window.location.hash.replace("#","").trim();if(!u)return;const m=`tab-${u}`;t(`#${m}`)&&n(m)};v(),window.addEventListener("hashchange",v);const o=t("#gatePassword"),c=t("#toggleGatePassword"),h=t("#authGateMessage");c==null||c.addEventListener("click",u=>{if(u.preventDefault(),!o)return;const m=o.type==="password";o.type=m?"text":"password",c.textContent=m?"Hide":"Show"}),(w=t("#fillDemoLoginBtn"))==null||w.addEventListener("click",()=>{t("#gateEmail").value="admin@agentic-harness.local",t("#gatePassword").value="demo-admin-2026",h&&(h.textContent="")}),(y=t("#authLoginForm"))==null||y.addEventListener("submit",async u=>{var L,$;u.preventDefault();const m=(L=t("#gateEmail"))==null?void 0:L.value.trim(),x=(($=t("#gatePassword"))==null?void 0:$.value)||"",E=t("#gateLoginBtn"),C=E.innerHTML;h&&(h.textContent=""),E.disabled=!0,E.innerHTML='<span class="status-dot"></span> Signing in…';try{const T=await j.signIn(m,x);f(T),g(`Signed in (demo) as ${T.email}`,"success")}catch(T){h&&(h.textContent=T.message,h.style.color="var(--accent-rose)"),g(T.message,"error")}finally{E.disabled=!1,E.innerHTML=C}}),(k=t("#signOutBtn"))==null||k.addEventListener("click",()=>{j.signOut(),f(null),g("Signed out of Agentic-HARNESS console","info")}),(A=t("#refreshBtn"))==null||A.addEventListener("click",async()=>{const u=t("#refreshBtn");u.classList.add("spinning"),u.disabled=!0;try{await p(),g("Release data synchronized","success")}finally{setTimeout(()=>{u.classList.remove("spinning"),u.disabled=!1},320)}}),ue({getActiveRelease:()=>a.activeRelease,feedEndpoint:s}),ve({onSwitchTab:n,getUser:()=>a.user,onPublish:async u=>{const m=await U.publishRelease(u);a.activeRelease=m.activeRelease,a.history=m.history,l()}}),ge({getHistory:()=>a.history,onFilterChange:()=>l(),onClearHistory:async()=>{a.history=await U.clearHistory(a.activeRelease),l(),g("Archived release registry cleared","info")}}),we({onApplyToForm:u=>{var m;t("#sha512").value=u.sha512Base64,t("#fileSize").value=String(u.size),R(((m=a.user)==null?void 0:m.uid)||"demo-admin"),n("tab-publish"),g("SHA-512 checksum and byte size applied to publish form","success")}}),ke({getActiveRelease:()=>a.activeRelease}),f(a.user)}const Z=document.getElementById("app");Z&&Ae(Z);
