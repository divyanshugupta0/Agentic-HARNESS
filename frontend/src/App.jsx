import React from 'react';
import './styles/variables.css';
import './styles/global.css';
import './styles/layout.css';
import './styles/components.css';
import './styles/platform.css';
import './styles/responsive.css';

import { AuthProvider } from './context/AuthContext';
import { ThemeProvider } from './context/ThemeContext';
import { WorkspaceProvider } from './context/WorkspaceContext';
import { ChatProvider } from './context/ChatContext';
import { Workspace } from './pages/Workspace';
import { AuthCallback } from './pages/AuthCallback';
import { UpdateNotice } from './components/UpdateNotice';

class AppErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { error: null };
  }

  static getDerivedStateFromError(error) {
    return { error };
  }

  render() {
    if (this.state.error) {
      return (
        <div
          style={{
            minHeight: '100vh',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '12px',
            padding: '24px',
            backgroundColor: '#0a0d14',
            color: '#f8fafc',
            textAlign: 'center'
          }}
        >
          <h2 style={{ margin: 0, fontSize: '18px' }}>Workspace recovered from a UI error</h2>
          <p style={{ margin: 0, fontSize: '13px', color: '#94a3b8', maxWidth: '480px' }}>
            {this.state.error?.message || 'Unexpected rendering error'}
          </p>
          <button
            type="button"
            onClick={() => window.location.reload()}
            style={{
              padding: '8px 16px',
              borderRadius: '8px',
              border: 'none',
              backgroundColor: '#38bdf8',
              color: '#04121f',
              fontWeight: 600,
              cursor: 'pointer'
            }}
          >
            Reload App
          </button>
        </div>
      );
    }
    return this.props.children;
  }
}

export function App() {
  const isAuthCallback = window.location.pathname === '/auth/callback';

  return (
    <AppErrorBoundary>
      <ThemeProvider>
        <AuthProvider>
          {isAuthCallback ? (
            <AuthCallback />
          ) : (
            <WorkspaceProvider>
              <ChatProvider>
                <UpdateNotice />
                <Workspace />
              </ChatProvider>
            </WorkspaceProvider>
          )}
        </AuthProvider>
      </ThemeProvider>
    </AppErrorBoundary>
  );
}

export default App;

