import React from 'react';
import { useWorkspace } from '../../hooks/useWorkspace';
import { TABS } from '../../constants/navigation';
import { Header } from './Header';
import { DashboardView } from '../dashboard/DashboardView';
import { ChatWorkspace } from '../chat/ChatWorkspace';
import { OrchestrationView } from '../orchestration/OrchestrationView';
import { FilesWorkspace } from '../files/FilesWorkspace';
import { Marketplace } from '../marketplace/Marketplace';
import { AuthLayout } from '../auth/AuthLayout';

export function MainWorkspace() {
  const { currentTab } = useWorkspace();

  return (
    <main className="main-workspace" id="main-workspace">
      <Header />
      <div className="main-workspace__content">
        {currentTab === TABS.DASHBOARD && <DashboardView />}
        {currentTab === TABS.CHAT && <ChatWorkspace />}
        {currentTab === TABS.ORCHESTRATION && <OrchestrationView />}
        {currentTab === TABS.FILES && <FilesWorkspace />}
        {currentTab === TABS.MARKETPLACE && <Marketplace />}
      </div>
      <AuthLayout />
    </main>
  );
}
