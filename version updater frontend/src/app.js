import { $, $$ } from './utils/dom.js';
import { authService } from './services/authService.js';
import { releaseService } from './services/releaseService.js';
import { renderAuthGateMarkup } from './components/authGate.js';
import { renderHeaderMarkup } from './components/header.js';
import { renderKpiGridMarkup } from './components/kpiGrid.js';
import { renderTabNavMarkup } from './components/tabNav.js';
import { renderModalMarkup } from './components/modal.js';
import { showToast } from './components/toast.js';
import {
  renderOverviewPageMarkup,
  updateOverviewView,
  bindOverviewEvents
} from './pages/overviewPage.js';
import {
  renderPublishPageMarkup,
  updatePayloadPreview,
  bindPublishEvents
} from './pages/publishPage.js';
import {
  renderHistoryPageMarkup,
  renderHistoryLoading,
  updateHistoryView,
  bindHistoryEvents
} from './pages/historyPage.js';
import { renderHashStudioPageMarkup, bindHashStudioEvents } from './pages/hashStudioPage.js';
import {
  renderSimulatorPageMarkup,
  syncSimulatorRemoteVersion,
  runSimulatorCheck,
  bindSimulatorEvents
} from './pages/simulatorPage.js';

export function mountApp(rootElement) {
  const feedEndpoint = releaseService.getFeedEndpoint();

  rootElement.innerHTML = `
    ${renderAuthGateMarkup()}
    <div id="appInterface" class="app-layout hidden">
      ${renderTabNavMarkup()}
      <div class="main-workspace">
        ${renderHeaderMarkup()}
        <main class="dashboard-scroll">
          <div class="platform-container">
            ${renderKpiGridMarkup()}
            ${renderOverviewPageMarkup(feedEndpoint)}
            ${renderPublishPageMarkup()}
            ${renderHistoryPageMarkup()}
            ${renderHashStudioPageMarkup()}
            ${renderSimulatorPageMarkup()}
          </div>
        </main>
      </div>
      ${renderModalMarkup()}
    </div>
    <div id="toastContainer" class="toast-container" aria-live="polite"></div>
  `;

  const state = {
    user: authService.getSession(),
    activeRelease: null,
    history: {}
  };

  function closeMobileSidebar() {
    $('#appSidebar')?.classList.remove('open');
    $('#sidebarBackdrop')?.classList.remove('visible');
  }

  function switchTab(tabId) {
    let activeTitle = 'Release & Update Orchestrator';
    $$('.tab-btn').forEach((btn) => {
      const isActive = btn.dataset.tab === tabId;
      btn.classList.toggle('active', isActive);
      btn.setAttribute('aria-selected', isActive ? 'true' : 'false');
      if (isActive && btn.dataset.title) {
        activeTitle = btn.dataset.title;
      }
    });

    const titleEl = $('#activeSectionTitle');
    if (titleEl) titleEl.textContent = activeTitle;

    $$('.tab-content').forEach((panel) => {
      panel.classList.toggle('active', panel.id === tabId);
    });

    closeMobileSidebar();

    const hashName = tabId.replace('tab-', '');
    if (window.location.hash !== `#${hashName}`) {
      window.location.hash = hashName;
    }
  }

  function renderAllData() {
    updateOverviewView(state.activeRelease);
    syncSimulatorRemoteVersion(state.activeRelease);
    runSimulatorCheck(state.activeRelease);
    updateHistoryView({
      history: state.history,
      activeRelease: state.activeRelease,
      onPromote: async (key) => {
        const res = await releaseService.promoteRelease(key);
        state.activeRelease = res.activeRelease;
        state.history = res.history;
        renderAllData();
        showToast(`v${res.activeRelease.version} promoted to active release`, 'success');
      },
      onDelete: async (key) => {
        state.history = await releaseService.deleteHistoryEntry(key);
        renderAllData();
        showToast('Removed release entry from registry', 'info');
      }
    });
  }

  async function syncRegistry() {
    renderHistoryLoading();
    const { activeRelease, history } = await releaseService.fetchState();
    state.activeRelease = activeRelease;
    state.history = history;
    renderAllData();
  }

  function applyAuthState(user) {
    state.user = user;
    const authGate = $('#authGate');
    const appInterface = $('#appInterface');

    if (!user) {
      authGate?.classList.remove('hidden');
      appInterface?.classList.add('hidden');
      return;
    }

    const email = user.email || 'admin@agentic-harness.local';
    $('#headerUserEmail').textContent = email;
    $('#userAvatar').textContent = (email[0] || 'A').toUpperCase();

    authGate?.classList.add('hidden');
    appInterface?.classList.remove('hidden');
    syncRegistry();
  }

  // Mobile sidebar controls
  $('#mobileMenuBtn')?.addEventListener('click', () => {
    $('#appSidebar')?.classList.add('open');
    $('#sidebarBackdrop')?.classList.add('visible');
  });
  $('#mobileCloseBtn')?.addEventListener('click', closeMobileSidebar);
  $('#sidebarBackdrop')?.addEventListener('click', closeMobileSidebar);

  // Tab routing
  $$('.tab-btn').forEach((btn) => {
    btn.addEventListener('click', () => switchTab(btn.dataset.tab));
  });

  const applyHashRoute = () => {
    const rawHash = window.location.hash.replace('#', '').trim();
    if (!rawHash) return;
    const targetId = `tab-${rawHash}`;
    if ($(`#${targetId}`)) {
      switchTab(targetId);
    }
  };
  applyHashRoute();
  window.addEventListener('hashchange', applyHashRoute);

  // Auth gate interactions
  const passwordInput = $('#gatePassword');
  const togglePasswordBtn = $('#toggleGatePassword');
  const authMsg = $('#authGateMessage');

  togglePasswordBtn?.addEventListener('click', (e) => {
    e.preventDefault();
    if (!passwordInput) return;
    const isHidden = passwordInput.type === 'password';
    passwordInput.type = isHidden ? 'text' : 'password';
    togglePasswordBtn.textContent = isHidden ? 'Hide' : 'Show';
  });

  $('#fillDemoLoginBtn')?.addEventListener('click', () => {
    $('#gateEmail').value = 'admin@agentic-harness.local';
    $('#gatePassword').value = 'demo-admin-2026';
    if (authMsg) authMsg.textContent = '';
  });

  $('#authLoginForm')?.addEventListener('submit', async (e) => {
    e.preventDefault();
    const email = $('#gateEmail')?.value.trim();
    const password = $('#gatePassword')?.value || '';
    const loginBtn = $('#gateLoginBtn');
    const originalHtml = loginBtn.innerHTML;

    if (authMsg) authMsg.textContent = '';

    loginBtn.disabled = true;
    loginBtn.innerHTML = '<span class="status-dot"></span> Signing in…';

    try {
      const session = await authService.signIn(email, password);
      applyAuthState(session);
      showToast(`Signed in (demo) as ${session.email}`, 'success');
    } catch (err) {
      if (authMsg) {
        authMsg.textContent = err.message;
        authMsg.style.color = 'var(--accent-rose)';
      }
      showToast(err.message, 'error');
    } finally {
      loginBtn.disabled = false;
      loginBtn.innerHTML = originalHtml;
    }
  });

  $('#signOutBtn')?.addEventListener('click', () => {
    authService.signOut();
    applyAuthState(null);
    showToast('Signed out of Agentic-HARNESS console', 'info');
  });

  $('#refreshBtn')?.addEventListener('click', async () => {
    const btn = $('#refreshBtn');
    btn.classList.add('spinning');
    btn.disabled = true;
    try {
      await syncRegistry();
      showToast('Release data synchronized', 'success');
    } finally {
      setTimeout(() => {
        btn.classList.remove('spinning');
        btn.disabled = false;
      }, 320);
    }
  });

  // Page event bindings
  bindOverviewEvents({
    getActiveRelease: () => state.activeRelease,
    feedEndpoint
  });

  bindPublishEvents({
    onSwitchTab: switchTab,
    getUser: () => state.user,
    onPublish: async (payload) => {
      const res = await releaseService.publishRelease(payload);
      state.activeRelease = res.activeRelease;
      state.history = res.history;
      renderAllData();
    }
  });

  bindHistoryEvents({
    getHistory: () => state.history,
    onFilterChange: () => renderAllData(),
    onClearHistory: async () => {
      state.history = await releaseService.clearHistory(state.activeRelease);
      renderAllData();
      showToast('Archived release registry cleared', 'info');
    }
  });

  bindHashStudioEvents({
    onApplyToForm: (hashData) => {
      $('#sha512').value = hashData.sha512Base64;
      $('#fileSize').value = String(hashData.size);
      updatePayloadPreview(state.user?.uid || 'demo-admin');
      switchTab('tab-publish');
      showToast('SHA-512 checksum and byte size applied to publish form', 'success');
    }
  });

  bindSimulatorEvents({
    getActiveRelease: () => state.activeRelease
  });

  applyAuthState(state.user);
}
