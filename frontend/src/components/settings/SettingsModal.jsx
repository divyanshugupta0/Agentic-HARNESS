import React, { useState } from 'react';
import { ArrowLeft, Shield, Sliders, SunMoon } from 'lucide-react';
import { Modal } from '../common/Modal';
import { AppearanceSettings } from './AppearanceSettings';
import { GeneralSettings } from './GeneralSettings';
import { PrivacySettings } from './PrivacySettings';

export function SettingsModal({ isOpen, onClose, id = 'settings-modal' }) {
  const [activePage, setActivePage] = useState('appearance');

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Settings" id={id} maxWidth="980px">
      <div className="settings-layout">
        <aside className="settings-sidebar" aria-label="Settings navigation">
          <button type="button" className="settings-sidebar__back" onClick={onClose}>
            <ArrowLeft size={14} />
            Back to app
          </button>
          <span className="settings-sidebar__category">Workspace</span>
          <button
            type="button"
            className={`settings-sidebar__item${activePage === 'general' ? ' settings-sidebar__item--active' : ''}`}
            aria-current={activePage === 'general' ? 'page' : undefined}
            onClick={() => setActivePage('general')}
          >
            <Sliders size={16} />
            General
          </button>
          <button
            type="button"
            className={`settings-sidebar__item${activePage === 'appearance' ? ' settings-sidebar__item--active' : ''}`}
            aria-current={activePage === 'appearance' ? 'page' : undefined}
            onClick={() => setActivePage('appearance')}
          >
            <SunMoon size={16} />
            Appearance
          </button>
          <button
            type="button"
            className={`settings-sidebar__item${activePage === 'privacy' ? ' settings-sidebar__item--active' : ''}`}
            aria-current={activePage === 'privacy' ? 'page' : undefined}
            onClick={() => setActivePage('privacy')}
          >
            <Shield size={16} />
            Privacy & Security
          </button>
        </aside>
        <main className="settings-layout__content">
          {activePage === 'general' && <GeneralSettings />}
          {activePage === 'appearance' && <AppearanceSettings />}
          {activePage === 'privacy' && <PrivacySettings />}
        </main>
      </div>
    </Modal>
  );
}
