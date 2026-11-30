import React, { useEffect } from 'react';
import { createPortal } from 'react-dom';
import { X } from 'lucide-react';

let openModalCount = 0;

/**
 * Reusable Accessible Modal Component
 */
export function Modal({ isOpen, onClose, title, children, footer, id, maxWidth = '520px' }) {
  useEffect(() => {
    if (!isOpen) return undefined;
    openModalCount += 1;
    window.dispatchEvent(new CustomEvent('app:modal-open-change', { detail: { hasOpenModal: true } }));
    return () => {
      openModalCount = Math.max(0, openModalCount - 1);
      window.dispatchEvent(
        new CustomEvent('app:modal-open-change', { detail: { hasOpenModal: openModalCount > 0 } })
      );
    };
  }, [isOpen]);

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape' && isOpen) {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return createPortal(
    <div className="modal-overlay" onClick={onClose} id={id}>
      <div
        className="modal-content"
        style={{ maxWidth }}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="modal-header">
          <h3 className="modal-title">{title}</h3>
          <button
            type="button"
            className="btn-icon"
            onClick={onClose}
            aria-label="Close modal"
          >
            <X size={18} />
          </button>
        </div>
        <div className="modal-body">{children}</div>
        {footer && <div className="modal-footer">{footer}</div>}
      </div>
    </div>,
    document.body
  );
}
