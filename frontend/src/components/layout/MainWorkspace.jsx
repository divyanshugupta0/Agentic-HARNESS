import React, { useEffect } from 'react';
import { useWorkspace } from '../../hooks/useWorkspace';
import { TABS } from '../../constants/navigation';
import { Header } from './Header';
import { ChatWorkspace } from '../chat/ChatWorkspace';
import { OrchestrationView } from '../orchestration/OrchestrationView';
import { FilesWorkspace } from '../files/FilesWorkspace';
import { Marketplace } from '../marketplace/Marketplace';
import { LiveAudioOverlay } from '../audio/LiveAudioOverlay';
import { AuthLayout } from '../auth/AuthLayout';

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
        {currentTab === TABS.CHAT && <ChatWorkspace />}
        {currentTab === TABS.ORCHESTRATION && <OrchestrationView />}
        {currentTab === TABS.FILES && <FilesWorkspace />}
        {currentTab === TABS.MARKETPLACE && <Marketplace />}
      </div>
      <AuthLayout />

      {/* Singleton Live Audio PersonaPlex & Liquid Orb Overlay */}
      <LiveAudioOverlay
        isOpen={isLiveAudioOpen}
        onClose={closeLiveAudio}
      />
    </main>
  );
}


