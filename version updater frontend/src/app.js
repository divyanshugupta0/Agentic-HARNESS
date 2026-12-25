import { $, $$ } from './utils/dom.js';
import { authService } from './services/firebase.js';
import { releaseService } from './services/releaseService.js';
import { skillService } from './services/skillService.js';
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
import {
  renderSkillsPageMarkup,
  renderSkillsLoading,
  renderSkillsError,
  updateSkillsView,
  bindSkillsEvents
} from './pages/skillsPage.js';

const SIDEBAR_COLLAPSE_KEY = 'agentic_harness_updater_sidebar_collapsed';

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
            ${renderSkillsPageMarkup()}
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

  let savedCollapsed = false;
  try {
    savedCollapsed = localStorage.getItem(SIDEBAR_COLLAPSE_KEY) === 'true';
  } catch {
    savedCollapsed = false;
  }

  const state = {
    user: null,
    activeRelease: null,
    history: {},
    skills: {},
    sidebarCollapsed: savedCollapsed,
    mobileMenuOpen: false
  };

  const mobileQuery = window.matchMedia('(max-width: 768px)');

  function syncNavigationControls() {
    const isMobile = mobileQuery.matches;
    const sidebar = $('#appSidebar');
    const sidebarHeader = $('#sidebarHeader');
    const backdrop = $('#sidebarBackdrop');
    const toggleBtn = $('#sidebarToggleBtn');
    const existingCloseBtn = $('#mobileCloseBtn');

    if (isMobile) {
      sidebar?.classList.remove('sidebar--collapsed');
      sidebar?.classList.toggle('open', state.mobileMenuOpen);
      backdrop?.classList.toggle('visible', state.mobileMenuOpen);
      backdrop?.setAttribute('aria-hidden', state.mobileMenuOpen ? 'false' : 'true');

      if (toggleBtn) {
        toggleBtn.setAttribute('aria-expanded', state.mobileMenuOpen ? 'true' : 'false');
        toggleBtn.title = state.mobileMenuOpen ? 'Close navigation' : 'Open navigation';
        toggleBtn.setAttribute(
          'aria-label',
          state.mobileMenuOpen ? 'Close navigation' : 'Open navigation'
        );
      }

      if (state.mobileMenuOpen) {
        if (!existingCloseBtn && sidebarHeader) {
          const closeBtn = document.createElement('button');
          closeBtn.id = 'mobileCloseBtn';
          closeBtn.type = 'button';
          closeBtn.className = 'icon-btn sidebar__mobile-close';
          closeBtn.setAttribute('aria-label', 'Close navigation');
          closeBtn.innerHTML =
            '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="18" y1="6" x2="6" y2="18" /><line x1="6" y1="6" x2="18" y2="18" /></svg>';
          closeBtn.addEventListener('click', closeMobileSidebar);
          sidebarHeader.appendChild(closeBtn);
        }
      } else if (existingCloseBtn) {
        existingCloseBtn.remove();
      }
    } else {
      state.mobileMenuOpen = false;
      sidebar?.classList.remove('open');
      backdrop?.classList.remove('visible');
      backdrop?.setAttribute('aria-hidden', 'true');
      sidebar?.classList.toggle('sidebar--collapsed', state.sidebarCollapsed);

      if (existingCloseBtn) {
        existingCloseBtn.remove();
      }

      if (toggleBtn) {
        toggleBtn.setAttribute('aria-expanded', state.sidebarCollapsed ? 'false' : 'true');
        toggleBtn.title = state.sidebarCollapsed ? 'Expand sidebar' : 'Collapse sidebar';
        toggleBtn.setAttribute(
          'aria-label',
          state.sidebarCollapsed ? 'Expand sidebar' : 'Collapse sidebar'
        );
      }
    }
  }

  function closeMobileSidebar() {
    if (!state.mobileMenuOpen) return;
    state.mobileMenuOpen = false;
    syncNavigationControls();
  }

  function toggleSidebar() {
    if (mobileQuery.matches) {
      state.mobileMenuOpen = !state.mobileMenuOpen;
    } else {
      state.sidebarCollapsed = !state.sidebarCollapsed;
      try {
        localStorage.setItem(SIDEBAR_COLLAPSE_KEY, String(state.sidebarCollapsed));
      } catch {
        // Ignore storage errors
      }
    }
    syncNavigationControls();
  }

  function switchTab(tabId) {
    let activeTitle = 'Overview & Endpoint';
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
    try {
      const { activeRelease, history } = await releaseService.fetchState();
      state.activeRelease = activeRelease;
      state.history = history;
      renderAllData();
      return true;
    } catch (error) {
      state.activeRelease = null;
      state.history = {};
      renderAllData();
      showToast(error.message || 'Unable to load the release registry.', 'error');
      if (error.status === 401 || error.status === 403) {
        authMsg.textContent = error.message || 'Your sign-in expired. Please sign in again.';
        authMsg.style.color = 'var(--status-error)';
        if (error.status === 401) await authService.signOut();
      }
      return false;
    }
  }

  async function syncSkills() {
    renderSkillsLoading();
    try {
      state.skills = await skillService.fetchPublishedSkills();
      updateSkillsView(state.skills);
      return true;
    } catch (error) {
      state.skills = {};
      renderSkillsError(error);
      showToast(error.message || 'Unable to load the skills registry.', 'error');
      if (error.status === 401 || error.status === 403) {
        authMsg.textContent = error.message || 'Your sign-in expired. Please sign in again.';
        authMsg.style.color = 'var(--status-error)';
        if (error.status === 401) await authService.signOut();
      }
      return false;
    }
  }

  function applyAuthState(user) {
    state.user = user;
    const authGate = $('#authGate');
    const appInterface = $('#appInterface');

    if (!user) {
      authGate?.classList.remove('hidden');
      appInterface?.classList.add('hidden');
      state.skills = {};
      return;
    }

    const email = user.email || user.displayName || 'Firebase user';
    $('#headerUserEmail').textContent = email;
    $('#userAvatar').textContent = (email[0] || 'A').toUpperCase();

    authGate?.classList.add('hidden');
    appInterface?.classList.remove('hidden');
    syncNavigationControls();
    syncRegistry();
    syncSkills();
  }

  // Unified sidebar toggle & mobile drawer controls
  $('#sidebarToggleBtn')?.addEventListener('click', toggleSidebar);
  $('#sidebarBackdrop')?.addEventListener('click', closeMobileSidebar);

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && state.mobileMenuOpen) {
      closeMobileSidebar();
    }
  });

  if (typeof mobileQuery.addEventListener === 'function') {
    mobileQuery.addEventListener('change', syncNavigationControls);
  } else if (typeof mobileQuery.addListener === 'function') {
    mobileQuery.addListener(syncNavigationControls);
  }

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

  if (!authService.isConfigured) {
    authMsg.textContent = 'Firebase is not configured. Add the VITE_FIREBASE_* values to the static-site build environment.';
    authMsg.style.color = 'var(--status-error)';
  }

  togglePasswordBtn?.addEventListener('click', (e) => {
    e.preventDefault();
    if (!passwordInput) return;
    const isHidden = passwordInput.type === 'password';
    passwordInput.type = isHidden ? 'text' : 'password';
    togglePasswordBtn.textContent = isHidden ? 'Hide' : 'Show';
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
      showToast(`Signed in as ${session.email || session.displayName}`, 'success');
    } catch (err) {
      if (authMsg) {
        authMsg.textContent = err.message;
        authMsg.style.color = 'var(--status-error)';
      }
      showToast(err.message, 'error');
    } finally {
      loginBtn.disabled = false;
      loginBtn.innerHTML = originalHtml;
    }
  });

  $('#googleLoginBtn')?.addEventListener('click', async (event) => {
    const button = event.currentTarget;
    const originalText = button.textContent;
    button.disabled = true;
    button.textContent = 'Connecting to Google…';
    if (authMsg) authMsg.textContent = '';
    try {
      await authService.signInWithGoogle();
    } catch (err) {
      if (authMsg) {
        authMsg.textContent = err.message;
        authMsg.style.color = 'var(--status-error)';
      }
      showToast(err.message, 'error');
    } finally {
      button.disabled = false;
      button.textContent = originalText;
    }
  });

  $('#signOutBtn')?.addEventListener('click', async () => {
    await authService.signOut();
    applyAuthState(null);
    showToast('Signed out of Open Anchor', 'info');
  });

  $('#refreshBtn')?.addEventListener('click', async () => {
    const btn = $('#refreshBtn');
    btn.classList.add('spinning');
    btn.disabled = true;
    try {
      const results = await Promise.all([syncRegistry(), syncSkills()]);
      if (results.every(Boolean)) {
        showToast('Release and skill registries synchronized', 'success');
      }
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
    onPublish: async (payload) => {
      const res = await releaseService.publishRelease(payload);
      state.activeRelease = res.activeRelease;
      state.history = res.history;
      renderAllData();
    }
  });

  bindSkillsEvents({
    onPublish: async (payload) => {
      state.skills = await skillService.publishSkill(payload);
      updateSkillsView(state.skills);
    },
    onDelete: async (skillId) => {
      state.skills = await skillService.deleteSkill(skillId);
      updateSkillsView(state.skills);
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
      updatePayloadPreview();
      switchTab('tab-publish');
      showToast('SHA-512 checksum and byte size applied to publish form', 'success');
    }
  });

  bindSimulatorEvents({
    getActiveRelease: () => state.activeRelease
  });

  syncNavigationControls();
  applyAuthState(state.user);
  authService.onAuthStateChanged(applyAuthState);
  authService.completeRedirectSignIn().catch((err) => {
    if (authMsg) {
      authMsg.textContent = err.message;
      authMsg.style.color = 'var(--status-error)';
    }
    showToast(err.message, 'error');
  });
}
