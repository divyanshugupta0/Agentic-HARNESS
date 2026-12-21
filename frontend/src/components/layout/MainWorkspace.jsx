import React, { lazy, Suspense, useEffect } from 'react';
import { useWorkspace } from '../../hooks/useWorkspace';
import { TABS } from '../../constants/navigation';
import { Header } from './Header';
import { AuthLayout } from '../auth/AuthLayout';

const ChatWorkspace = lazy(() =>
  import('../chat/ChatWorkspace').then((module) => ({ default: module.ChatWorkspace }))
);
const OrchestrationView = lazy(() =>
  import('../orchestration/OrchestrationView').then((module) => ({ default: module.OrchestrationView }))
);
const FilesWorkspace = lazy(() =>
  import('../files/FilesWorkspace').then((module) => ({ default: module.FilesWorkspace }))
);
const Marketplace = lazy(() =>
  import('../marketplace/Marketplace').then((module) => ({ default: module.Marketplace }))
);
const LiveAudioOverlay = lazy(() =>
  import('../audio/LiveAudioOverlay').then((module) => ({ default: module.LiveAudioOverlay }))
);

export function MainWorkspace() {
  const { currentTab, isLiveAudioOpen, openLiveAudio, closeLiveAudio } = useWorkspace();

  useEffect(() => {
    const onOrbWake = () => {
      if (isLiveAudioOpen) {
        if (typeof closeLiveAudio === 'function') closeLiveAudio();
      } else if (typeof openLiveAudio === 'function') {
        openLiveAudio();
      }
    };
    window.addEventListener('openanchor:orb-wake', onOrbWake);
    return () => window.removeEventListener('openanchor:orb-wake', onOrbWake);
  }, [isLiveAudioOpen, openLiveAudio, closeLiveAudio]);

  return (
    <main className="main-workspace" id="main-workspace">
      <Header />
      <div className="main-workspace__content">
        <Suspense fallback={<div role="status" style={{ padding: 24, color: 'var(--text-muted)' }}>Loading view…</div>}>
          {currentTab === TABS.CHAT && <ChatWorkspace />}
          {currentTab === TABS.ORCHESTRATION && <OrchestrationView />}
          {currentTab === TABS.FILES && <FilesWorkspace />}
          {currentTab === TABS.MARKETPLACE && <Marketplace />}
        </Suspense>
      </div>
      <AuthLayout />

      {/* Singleton Live Audio PersonaPlex & Liquid Orb Overlay */}
      {isLiveAudioOpen && (
        <Suspense fallback={null}>
          <LiveAudioOverlay isOpen={isLiveAudioOpen} onClose={closeLiveAudio} />
        </Suspense>
      )}
    </main>
  );
}


