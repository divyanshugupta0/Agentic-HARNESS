import React from 'react';
import { useWorkspace } from '../../hooks/useWorkspace';
import { Sidebar } from './Sidebar';
import { MainWorkspace } from './MainWorkspace';

export function AppLayout() {
  const { isMobileSidebarOpen, closeMobileSidebar } = useWorkspace();

  return (
    <div className="app-layout" id="app-layout">
      {isMobileSidebarOpen && (
        <div
          className="sidebar-backdrop"
          onClick={closeMobileSidebar}
          aria-hidden="true"
        />
      )}
      <Sidebar />
      <MainWorkspace />
    </div>
  );
}
