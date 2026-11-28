import { $, escapeHtml } from '../utils/dom.js';

export function showToast(message, type = 'info', duration = 3400) {
  const container = $('#toastContainer');
  if (!container) return;

  const toast = document.createElement('div');
  toast.className = `toast ${type}`;

  let iconSvg =
    '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><line x1="12" y1="16" x2="12" y2="12"/><line x1="12" y1="8" x2="12.01" y2="8"/></svg>';
  if (type === 'success') {
    iconSvg =
      '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#15803d" stroke-width="2"><polyline points="20 6 9 17 4 12"/></svg>';
  } else if (type === 'error') {
    iconSvg =
      '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#dc2626" stroke-width="2"><circle cx="12" cy="12" r="10"/><line x1="15" y1="9" x2="9" y2="15"/><line x1="9" y1="9" x2="15" y2="15"/></svg>';
  }

  toast.innerHTML = `
    ${iconSvg}
    <span style="flex: 1;">${escapeHtml(message)}</span>
    <button type="button" aria-label="Dismiss notification" style="background: transparent; border: 0; color: #64748b; cursor: pointer; padding: 2px 6px; font-size: 14px;">✕</button>
  `;

  const removeToast = () => {
    if (!toast.parentElement) return;
    toast.style.opacity = '0';
    toast.style.transform = 'translateX(100%)';
    setTimeout(() => toast.remove(), 200);
  };

  toast.querySelector('button').addEventListener('click', removeToast);
  container.appendChild(toast);
  setTimeout(removeToast, duration);
}
