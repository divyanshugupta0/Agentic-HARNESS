export function renderAuthGateMarkup() {
  return `
    <div id="authGate" class="auth-gate-wrapper">
      <div class="auth-ambient-bg" aria-hidden="true">
        <div class="ambient-grid-pattern"></div>
        <div class="ambient-orb orb-blue"></div>
        <div class="ambient-orb orb-teal"></div>
      </div>

      <div class="auth-gate-card">
        <div class="auth-brand-badge">
          <div class="auth-brand-lockup">
            <img src="./assets/branding/open-anchor-icon.svg" alt="" class="auth-brand-mark" />
            <div class="auth-brand-wordmark">
              <strong>Open Anchor</strong>
              <span>Version Updater</span>
            </div>
          </div>
          <p class="auth-subtitle">Sign in to manage Open Anchor releases</p>
        </div>

        <form id="authLoginForm" novalidate>
          <div class="form-group" style="margin-bottom: 14px;">
            <label class="form-label" for="gateEmail">Email</label>
            <input id="gateEmail" type="email" autocomplete="email" required placeholder="you@example.com" />
          </div>

          <div class="form-group" style="margin-bottom: 16px;">
            <label class="form-label" for="gatePassword">
              Password
              <span class="form-hint">
                <a href="#" id="toggleGatePassword" style="color: var(--brand-blue); text-decoration: none; font-weight: 600;">Show</a>
              </span>
            </label>
            <input id="gatePassword" type="password" autocomplete="current-password" required minlength="6" placeholder="Enter your password" />
          </div>

          <div id="authGateMessage" class="auth-message" aria-live="polite"></div>

          <button type="submit" id="gateLoginBtn" class="btn btn-primary btn-lg" style="width: 100%;">
            <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <path d="M15 3h4a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-4" />
              <polyline points="10 17 15 12 10 7" />
              <line x1="15" y1="12" x2="3" y2="12" />
            </svg>
            Sign In
          </button>
          <button type="button" id="googleLoginBtn" class="btn btn-secondary btn-lg" style="width: 100%; margin-top: 10px;">
            Continue with Google
          </button>
          <p class="auth-subtitle" style="margin-top: 16px; text-align: center;">
            Access is limited to Firebase accounts authorized for this portal.
          </p>
        </form>
      </div>
    </div>
  `;
}
