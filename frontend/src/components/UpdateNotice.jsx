import React, { useEffect, useState } from 'react';

const DATABASE_URL = String(import.meta.env.VITE_FIREBASE_DATABASE_URL || '').replace(/\/+$/, '');
const FEED_URL = DATABASE_URL ? `${DATABASE_URL}/updater/active.json` : '';

function parseVersion(value) {
  const match = String(value || '').trim().replace(/^v/i, '').match(/^(\d+)\.(\d+)\.(\d+)(?:[-+]([0-9A-Za-z.-]+))?$/);
  return match ? [Number(match[1]), Number(match[2]), Number(match[3]), match[4] || ''] : null;
}

function isNewer(remote, current) {
  const a = parseVersion(remote);
  const b = parseVersion(current);
  if (!a || !b) return false;
  for (let i = 0; i < 3; i += 1) {
    if (a[i] !== b[i]) return a[i] > b[i];
  }
  return Boolean(b[3]) && !a[3];
}

export function UpdateNotice() {
  const [release, setRelease] = useState(null);
  const [dismissed, setDismissed] = useState(false);
  const [hidden, setHidden] = useState(false);
  const [download, setDownload] = useState({ status: 'idle', progress: null, received: 0, total: 0, error: '', path: '' });

  useEffect(() => {
    if (!FEED_URL || !window.api?.getAppVersion) return undefined;
    let cancelled = false;
    const check = async () => {
      try {
        const [version, response] = await Promise.all([
          window.api.getAppVersion(),
          fetch(FEED_URL, { cache: 'no-store', signal: AbortSignal.timeout(8000) })
        ]);
        if (!response.ok) return;
        const published = await response.json();
        if (!cancelled && published && isNewer(published.version, version)
          && typeof published.downloadUrl === 'string' && published.downloadUrl.startsWith('https://')) {
          setRelease({ ...published, currentVersion: version });
        }
      } catch (error) {
        console.info('Update check unavailable:', error?.message || error);
      }
    };
    check();
    const timer = window.setInterval(check, 6 * 60 * 60 * 1000);
    return () => {
      cancelled = true;
      window.clearInterval(timer);
    };
  }, []);

  useEffect(() => {
    if (!window.api?.onMessage) return undefined;
    return window.api.onMessage('update:download-progress', (progress) => {
      setDownload((current) => current.status === 'downloading'
        ? { ...current, ...progress }
        : current);
    });
  }, []);

  const startDownload = async () => {
    setDownload({ status: 'downloading', progress: null, received: 0, total: Number(release.size) || 0, error: '', path: '' });
    try {
      const result = await window.api.downloadUpdate(release);
      if (!result?.success) {
        setDownload((current) => ({ ...current, status: 'error', error: result?.error || 'The update download failed.' }));
        return;
      }
      setDownload((current) => ({ ...current, status: 'complete', progress: 100, path: result.path, received: result.size, total: result.size }));
    } catch (error) {
      setDownload((current) => ({ ...current, status: 'error', error: error?.message || 'The update download failed.' }));
    }
  };

  const runInstaller = async () => {
    try {
      const result = await window.api.openDownloadedUpdate(download.path);
      if (!result?.success) {
        setDownload((current) => ({ ...current, status: 'error', error: result?.error || 'The installer could not be opened.' }));
      }
    } catch (error) {
      setDownload((current) => ({ ...current, status: 'error', error: error?.message || 'The installer could not be opened.' }));
    }
  };

  const formatBytes = (bytes) => {
    if (!bytes) return 'Starting download…';
    const mb = bytes / (1024 * 1024);
    return `${mb >= 100 ? mb.toFixed(0) : mb.toFixed(1)} MB`;
  };

  if (!release || dismissed) return null;
  const showHeaderProgress = hidden && ['downloading', 'complete', 'error'].includes(download.status);
  const headerProgressLabel = download.status === 'complete'
    ? 'Update ready · 100%'
    : download.status === 'error'
      ? 'Update download needs attention'
      : download.progress == null
        ? 'Downloading update…'
        : `Downloading update · ${download.progress}%`;
  return (
    <>
      {showHeaderProgress && (
        <button
          type="button"
          className="update-notice-header-progress"
          onClick={() => setHidden(false)}
          aria-label={`${headerProgressLabel}. Show update details.`}
          title="Show update download"
        >
          <span className="update-notice-header-progress__icon" aria-hidden="true">↓</span>
          <span>{headerProgressLabel}</span>
          {download.status === 'downloading' && (
            <span className="update-notice-header-progress__track" aria-hidden="true">
              <span style={{ width: download.progress == null ? '32%' : `${download.progress}%` }} />
            </span>
          )}
        </button>
      )}
      {!hidden && <div className="update-notice-backdrop">
      <section className="update-notice" role="dialog" aria-modal="true" aria-labelledby="update-notice-title">
        <div className="update-notice__icon" aria-hidden="true">⬆️</div>
        <div className="update-notice__eyebrow">A new version is ready</div>
        <h2 id="update-notice-title">Update OpenAnchor</h2>
        <p className="update-notice__version">Version <strong>{release.version}</strong> is available for download.</p>
        <p className="update-notice__current">You’re currently using v{release.currentVersion}</p>
        {release.releaseNotes && <div className="update-notice__notes">{release.releaseNotes}</div>}
        {download.status === 'downloading' && (
          <div className="update-notice__download-status" aria-live="polite">
            <div className="update-notice__download-label">
              <span>Downloading installer in background…</span>
              <span>{download.progress == null ? formatBytes(download.received) : `${download.progress}%`}</span>
            </div>
            <div className="update-notice__progress-track">
              <div className={`update-notice__progress-fill${download.progress == null ? ' is-indeterminate' : ''}`} style={download.progress == null ? undefined : { width: `${download.progress}%` }} />
            </div>
            {download.total > 0 && <small>{formatBytes(download.received)} of {formatBytes(download.total)}</small>}
          </div>
        )}
        {download.status === 'error' && <p className="update-notice__download-error" role="alert">{download.error}</p>}
        {download.status === 'complete' && <p className="update-notice__download-complete" role="status">✓ Download complete and verified.</p>}
        <div className="update-notice__actions">
          {download.status === 'downloading' ? (
            <button type="button" className="update-notice__later" onClick={() => setHidden(true)}>Hide</button>
          ) : !release.mandatory && (
            <button type="button" className="update-notice__later" onClick={() => setDismissed(true)}>
              {download.status === 'complete' ? 'Done' : 'Later'}
            </button>
          )}
          {download.status === 'complete' ? (
            <button type="button" className="update-notice__download" onClick={runInstaller}>Run installer <span aria-hidden="true">→</span></button>
          ) : (
            <button type="button" className="update-notice__download" disabled={download.status === 'downloading'} onClick={startDownload}>
              {download.status === 'downloading' ? 'Downloading…' : download.status === 'error' ? 'Retry download' : 'Download update'}
              {download.status !== 'downloading' && <span aria-hidden="true">→</span>}
            </button>
          )}
        </div>
        {release.mandatory && <p className="update-notice__required">This update is required.</p>}
      </section>
      </div>}
    </>
  );
}

export default UpdateNotice;
