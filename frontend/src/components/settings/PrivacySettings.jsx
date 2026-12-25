import React, { useState } from 'react';
import { Shield, Lock, FileCode } from 'lucide-react';
import { MAX_USER_MEMORY_CHARS, userMemory } from '../../services/userMemory';

export function PrivacySettings() {
  const [memory, setMemory] = useState(() => userMemory.get());
  const [saveState, setSaveState] = useState('');
  const saveMemory = () => {
    setSaveState(userMemory.save(memory) ? 'Saved on this device.' : 'Could not save in this browser.');
  };

  return (
    <div className="appearance-settings">
      <h2 className="appearance-settings__title">Privacy, Security & Sandboxing</h2>
      <p style={{ fontSize: '13px', color: 'var(--text-muted)', marginBottom: '16px' }}>
        OpenAnchor is built with a local-first security architecture ensuring complete code isolation.
      </p>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
        <section className="appearance-settings__panel" aria-labelledby="private-memory-title">
          <h3 id="private-memory-title" style={{ marginTop: 0 }}>Private user memory</h3>
          <p style={{ fontSize: '12px', color: 'var(--text-muted)', lineHeight: 1.5 }}>
            Saved notes stay on this device and are added once to the beginning of each chat run’s context. The active model provider receives them as part of the conversation context for that run. Avoid passwords, API keys, and other secrets.
          </p>
          <label htmlFor="private-user-memory" style={{ display: 'block', fontSize: '13px', margin: '12px 0 6px' }}>Your notes</label>
          <textarea
            id="private-user-memory"
            value={memory}
            maxLength={MAX_USER_MEMORY_CHARS}
            onChange={(event) => { setMemory(event.target.value); setSaveState(''); }}
            rows={7}
            placeholder="Examples: preferred name, communication style, ongoing goals, useful accessibility preferences…"
            style={{ width: '100%', resize: 'vertical', padding: '10px', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-default)', background: 'var(--bg-primary)', color: 'var(--text-primary)' }}
          />
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginTop: '8px' }}>
            <button type="button" className="button button--primary" onClick={saveMemory}>Save memory</button>
            <button type="button" className="button" onClick={() => { setMemory(''); userMemory.clear(); setSaveState('Memory cleared from this device.'); }}>Clear</button>
            <span role="status" style={{ fontSize: '12px', color: 'var(--text-muted)' }}>{saveState || `${memory.length}/${MAX_USER_MEMORY_CHARS}`}</span>
          </div>
        </section>
        <div
          style={{
            display: 'flex',
            alignItems: 'flex-start',
            gap: '12px',
            padding: '14px 16px',
            borderRadius: 'var(--radius-lg)',
            backgroundColor: 'var(--bg-secondary)',
            border: '1px solid var(--border-default)'
          }}
        >
          <Shield size={20} style={{ color: 'var(--status-success)', marginTop: '2px' }} />
          <div>
            <span style={{ fontWeight: 600, fontSize: '13px', color: 'var(--text-primary)' }}>
              Local Workstation Execution
            </span>
            <p style={{ fontSize: '12px', color: 'var(--text-muted)', marginTop: '4px', lineHeight: 1.5 }}>
              All filesystem actions, terminal processes, and memory indexes run exclusively on your machine. No telemetry or source code is uploaded to third-party tracking services.
            </p>
          </div>
        </div>

        <div
          style={{
            display: 'flex',
            alignItems: 'flex-start',
            gap: '12px',
            padding: '14px 16px',
            borderRadius: 'var(--radius-lg)',
            backgroundColor: 'var(--bg-secondary)',
            border: '1px solid var(--border-default)'
          }}
        >
          <Lock size={20} style={{ color: 'var(--accent-indigo)', marginTop: '2px' }} />
          <div>
            <span style={{ fontWeight: 600, fontSize: '13px', color: 'var(--text-primary)' }}>
              Electron Context Isolation & Sandboxing
            </span>
            <p style={{ fontSize: '12px', color: 'var(--text-muted)', marginTop: '4px', lineHeight: 1.5 }}>
              The renderer process is strictly isolated from Node.js runtime primitives. All system tool invocations transit through verified IPC handlers with strict parameter validation.
            </p>
          </div>
        </div>

        <div
          style={{
            display: 'flex',
            alignItems: 'flex-start',
            gap: '12px',
            padding: '14px 16px',
            borderRadius: 'var(--radius-lg)',
            backgroundColor: 'var(--bg-secondary)',
            border: '1px solid var(--border-default)'
          }}
        >
          <FileCode size={20} style={{ color: 'var(--status-info)', marginTop: '2px' }} />
          <div>
            <span style={{ fontWeight: 600, fontSize: '13px', color: 'var(--text-primary)' }}>
              Credential Storage
            </span>
            <p style={{ fontSize: '12px', color: 'var(--text-muted)', marginTop: '4px', lineHeight: 1.5 }}>
              API tokens and provider keys are persisted only in sandboxed application local storage and never exposed in browser console logs or error dumps.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
