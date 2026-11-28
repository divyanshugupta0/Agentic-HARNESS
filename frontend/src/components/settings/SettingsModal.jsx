<<<<<<< HEAD
import React, { useState } from 'react';
import { ArrowLeft, Shield, Sliders, SunMoon } from 'lucide-react';
import { Modal } from '../common/Modal';
import { AppearanceSettings } from './AppearanceSettings';
import { GeneralSettings } from './GeneralSettings';
import { PrivacySettings } from './PrivacySettings';
=======
import React, { useState, useEffect } from 'react';
import {
  ArrowLeft,
  SunMoon,
  Key,
  Sliders,
  Cpu,
  Shield
} from 'lucide-react';
import { Modal } from '../common/Modal';
import { AppearanceSettings } from './AppearanceSettings';
import { ApiProvidersSettings } from './ApiProvidersSettings';
import { GeneralSettings } from './GeneralSettings';
import { ModelsSettings } from './ModelsSettings';
import { PrivacySettings } from './PrivacySettings';
import { SETTINGS_CATEGORIES as RAW_CATEGORIES } from '../../constants/navigation';
>>>>>>> 2b20bd65ef68d25a0243eaccf8ab5e251a197607

const ICON_MAP = {
  general: Sliders,
  providers: Key,
  models: Cpu,
  appearance: SunMoon,
  privacy: Shield
};

export const SETTINGS_CATEGORIES = RAW_CATEGORIES.map((cat) => ({
  ...cat,
  icon: ICON_MAP[cat.id] || Sliders
}));

export function SettingsModal({
  isOpen,
  onClose,
  initialCategory = 'providers',
  id = 'settings-modal'
}) {
  const [activePage, setActivePage] = useState(initialCategory);

  useEffect(() => {
    if (isOpen && initialCategory) {
      setActivePage(initialCategory);
    }
  }, [initialCategory, isOpen]);

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Settings" id={id} maxWidth="980px">
      <div className="settings-layout">
        <aside className="settings-sidebar" aria-label="Settings navigation">
          <button type="button" className="settings-sidebar__back" onClick={onClose}>
            <ArrowLeft size={14} />
            Back to app
          </button>
          <span className="settings-sidebar__category">Workspace</span>
<<<<<<< HEAD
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
=======

          {SETTINGS_CATEGORIES.map((cat) => {
            const Icon = cat.icon;
            const isActive = activePage === cat.id;

            return (
              <button
                key={cat.id}
                type="button"
                className={`settings-sidebar__item${isActive ? ' settings-sidebar__item--active' : ''}`}
                aria-current={isActive ? 'page' : undefined}
                onClick={() => setActivePage(cat.id)}
              >
                <Icon size={15} />
                <span>{cat.label}</span>
              </button>
            );
          })}
>>>>>>> 2b20bd65ef68d25a0243eaccf8ab5e251a197607
        </aside>

        <main className="settings-layout__content">
          {activePage === 'general' && <GeneralSettings />}
<<<<<<< HEAD
=======
          {activePage === 'providers' && <ApiProvidersSettings />}
          {activePage === 'models' && (
            <ModelsSettings onNavigateToProviders={() => setActivePage('providers')} />
          )}
>>>>>>> 2b20bd65ef68d25a0243eaccf8ab5e251a197607
          {activePage === 'appearance' && <AppearanceSettings />}
          {activePage === 'privacy' && <PrivacySettings />}
        </main>
      </div>
    </Modal>
  );
}
