export function renderAuthGateMarkup() {
  return `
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
  `;
}
