const PROVIDER_LABELS = {
  google: 'Google',
  github: 'GitHub',
  microsoft: 'Microsoft',
  facebook: 'Facebook'
};

function escapeHtml(value) {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function getProviderLabel(provider) {
  const key = String(provider || '').toLowerCase();
  return PROVIDER_LABELS[key] || 'Connected Provider';
}

function renderDesktopCallbackPage({ status, provider, user = null, message = '' }) {
  const isSuccess = status === 'success' && user;
  const providerLabel = getProviderLabel(provider);
  const displayName = user?.name || 'Developer';
  const email = user?.email || '';
  const avatar = user?.avatar && /^https?:\/\//i.test(user.avatar) ? user.avatar : null;
  const initial = (displayName.trim()[0] || 'O').toUpperCase();

  const iconMarkup = isSuccess
    ? `<div class="icon-badge icon-badge--success" aria-hidden="true">
        <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
          <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" />
          <polyline points="22 4 12 14.01 9 11.01" />
        </svg>
      </div>`
    : `<div class="icon-badge icon-badge--error" aria-hidden="true">
        <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
          <circle cx="12" cy="12" r="10" />
          <line x1="12" y1="8" x2="12" y2="12" />
          <line x1="12" y1="16" x2="12.01" y2="16" />
        </svg>
      </div>`;

  const userCardMarkup = isSuccess
    ? `<div class="user-card">
        ${
          avatar
            ? `<img class="avatar-img" src="${escapeHtml(avatar)}" alt="${escapeHtml(displayName)}" referrerpolicy="no-referrer" />`
            : `<div class="avatar-fallback" aria-hidden="true">${escapeHtml(initial)}</div>`
        }
        <div class="user-meta">
          <div class="user-name">${escapeHtml(displayName)}</div>
          ${email ? `<div class="user-email">${escapeHtml(email)}</div>` : ''}
        </div>
        <span class="provider-pill">
          <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" aria-hidden="true">
            <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
          </svg>
          ${escapeHtml(providerLabel)}
        </span>
      </div>`
    : '';

  const title = isSuccess ? 'Authentication Successful' : 'Authentication Canceled';
  const subtitle = isSuccess
    ? `Welcome back, <strong>${escapeHtml(displayName)}</strong>. Your OpenAnchor desktop session is ready.`
    : escapeHtml(message || 'Sign-in was canceled or could not be verified.');

  const hint = isSuccess
    ? 'You can close this browser tab and return to OpenAnchor.'
    : 'You can close this browser tab and try signing in again from OpenAnchor.';

  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>${escapeHtml(title)} · OpenAnchor</title>
  <style>
    :root {
      color-scheme: dark;
      --bg-primary: #090b10;
      --bg-secondary: #0f1219;
      --bg-tertiary: #151a23;
      --border-default: #283244;
      --border-strong: #37455d;
      --text-primary: #f3f6fb;
      --text-secondary: #a6b1c2;
      --text-muted: #7b8798;
      --accent-blue: #3b82f6;
      --accent-violet: #8b5cf6;
      --accent-cyan: #38bdf8;
      --accent-emerald: #10b981;
      --accent-rose: #f43f5e;
    }

    * { box-sizing: border-box; margin: 0; padding: 0; }

    body {
      min-height: 100vh;
      display: flex;
      align-items: center;
      justify-content: center;
      padding: 24px 16px;
      background-color: var(--bg-primary);
      background-image: radial-gradient(ellipse 80% 55% at 50% -10%, rgba(59, 130, 246, 0.16), transparent 70%);
      color: var(--text-primary);
      font-family: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif;
      -webkit-font-smoothing: antialiased;
    }

    .card {
      width: min(460px, 100%);
      background: linear-gradient(180deg, #131822 0%, var(--bg-secondary) 100%);
      border: 1px solid var(--border-default);
      border-radius: 18px;
      box-shadow: 0 18px 40px -10px rgba(0, 0, 0, 0.72), 0 6px 14px -4px rgba(0, 0, 0, 0.45);
      padding: 34px 28px;
      display: flex;
      flex-direction: column;
      align-items: center;
      text-align: center;
      gap: 18px;
      animation: slideUp 220ms cubic-bezier(0.22, 1, 0.36, 1);
    }

    @keyframes slideUp {
      from { opacity: 0; transform: translateY(10px); }
      to { opacity: 1; transform: translateY(0); }
    }

    .brand-tag {
      font-size: 11px;
      font-weight: 600;
      letter-spacing: 0.08em;
      text-transform: uppercase;
      color: var(--accent-cyan);
      background: rgba(56, 189, 248, 0.1);
      border: 1px solid rgba(56, 189, 248, 0.25);
      padding: 4px 10px;
      border-radius: 9999px;
    }

    .icon-badge {
      width: 58px;
      height: 58px;
      border-radius: 9999px;
      display: grid;
      place-items: center;
    }

    .icon-badge--success {
      background: rgba(16, 185, 129, 0.14);
      border: 1px solid rgba(16, 185, 129, 0.32);
      color: var(--accent-emerald);
    }

    .icon-badge--error {
      background: rgba(244, 63, 94, 0.14);
      border: 1px solid rgba(244, 63, 94, 0.32);
      color: var(--accent-rose);
    }

    h1 {
      font-size: 20px;
      font-weight: 700;
      letter-spacing: -0.02em;
      color: var(--text-primary);
    }

    .subtitle {
      font-size: 13.5px;
      color: var(--text-secondary);
      line-height: 1.55;
    }

    .user-card {
      width: 100%;
      display: flex;
      align-items: center;
      gap: 12px;
      padding: 12px 14px;
      border-radius: 14px;
      background-color: var(--bg-tertiary);
      border: 1px solid var(--border-default);
      text-align: left;
    }

    .avatar-img,
    .avatar-fallback {
      width: 42px;
      height: 42px;
      border-radius: 9999px;
      flex-shrink: 0;
    }

    .avatar-img {
      object-fit: cover;
      border: 1px solid var(--border-strong);
    }

    .avatar-fallback {
      background: linear-gradient(135deg, var(--accent-blue), var(--accent-violet));
      display: grid;
      place-items: center;
      font-weight: 700;
      font-size: 16px;
      color: #ffffff;
    }

    .user-meta {
      min-width: 0;
      flex: 1;
    }

    .user-name {
      font-size: 13.5px;
      font-weight: 600;
      color: var(--text-primary);
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
    }

    .user-email {
      font-size: 12px;
      color: var(--text-secondary);
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
      margin-top: 2px;
    }

    .provider-pill {
      display: inline-flex;
      align-items: center;
      gap: 5px;
      padding: 4px 10px;
      border-radius: 9999px;
      font-size: 11px;
      font-weight: 600;
      background: var(--bg-secondary);
      border: 1px solid var(--border-default);
      color: var(--accent-cyan);
      flex-shrink: 0;
    }

    .hint-box {
      width: 100%;
      padding: 11px 14px;
      border-radius: 10px;
      background: rgba(59, 130, 246, 0.08);
      border: 1px solid rgba(59, 130, 246, 0.2);
      font-size: 12.5px;
      color: var(--text-secondary);
      line-height: 1.5;
    }

    @media (max-width: 480px) {
      .card { padding: 26px 20px; }
      .user-card { flex-wrap: wrap; }
    }
  </style>
</head>
<body>
  <main class="card" role="status" aria-live="polite">
    <span class="brand-tag">OpenAnchor Auth</span>
    ${iconMarkup}
    <div>
      <h1>${escapeHtml(title)}</h1>
      <p class="subtitle" style="margin-top: 6px;">${subtitle}</p>
    </div>
    ${userCardMarkup}
    <div class="hint-box">${escapeHtml(hint)}</div>
  </main>
</body>
</html>`;
}

module.exports = { renderDesktopCallbackPage };
