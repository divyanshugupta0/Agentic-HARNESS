import { $ } from '../utils/dom.js';

export function confirmAction({ title, message, confirmLabel = 'Confirm', isDanger = true }) {
  return new Promise((resolve) => {
    const overlay = $('#confirmModalOverlay');
    const titleEl = $('#confirmModalTitle');
    const msgEl = $('#confirmModalMessage');
    const proceedBtn = $('#confirmProceedBtn');
    const cancelBtn = $('#confirmCancelBtn');
    const closeBtn = $('#closeConfirmModalBtn');

    if (!overlay || !titleEl || !msgEl || !proceedBtn || !cancelBtn || !closeBtn) {
      resolve(window.confirm(message));
      return;
    }

    titleEl.textContent = title || 'Confirm Action';
    msgEl.textContent = message || 'Are you sure you want to proceed?';
    proceedBtn.textContent = confirmLabel;
    proceedBtn.className = `btn btn-sm ${isDanger ? 'btn-danger' : 'btn-primary'}`;
    overlay.classList.remove('hidden');

    const cleanup = (result) => {
      overlay.classList.add('hidden');
      proceedBtn.removeEventListener('click', onProceed);
      cancelBtn.removeEventListener('click', onCancel);
      closeBtn.removeEventListener('click', onCancel);
      overlay.removeEventListener('click', onBackdropClick);
      document.removeEventListener('keydown', onKeyDown);
      resolve(result);
    };

    const onProceed = () => cleanup(true);
    const onCancel = () => cleanup(false);
    const onBackdropClick = (event) => {
      if (event.target === overlay) cleanup(false);
    };
    const onKeyDown = (event) => {
      if (event.key === 'Escape') cleanup(false);
    };

    proceedBtn.addEventListener('click', onProceed);
    cancelBtn.addEventListener('click', onCancel);
    closeBtn.addEventListener('click', onCancel);
    overlay.addEventListener('click', onBackdropClick);
    document.addEventListener('keydown', onKeyDown);
    proceedBtn.focus();
  });
}

export function renderModalMarkup() {
  return `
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
  `;
}
