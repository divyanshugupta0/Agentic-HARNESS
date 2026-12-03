import React, { useEffect, useRef, useState } from 'react';
import {
  AlertCircle,
  ArrowRight,
  CheckCircle2,
  Loader2,
  RotateCcw,
  ShieldCheck,
  User
} from 'lucide-react';
import { useAuth } from '../hooks/useAuth';
import { authService } from '../services/authService';
import { Button } from '../components/common/Button';

const PROVIDER_LABELS = {
  google: 'Google',
  github: 'GitHub',
  microsoft: 'Microsoft',
  facebook: 'Facebook'
};

function getProviderLabel(rawProvider) {
  if (!rawProvider) return 'Connected Provider';
  const normalized = String(rawProvider).toLowerCase().replace(/\.com$/, '');
  return PROVIDER_LABELS[normalized] || rawProvider;
}

function getSafeErrorMessage(params) {
  const authStatus = params.get('auth');
  const errorParam = params.get('error');
  if (errorParam === 'access_denied') {
    return 'Sign-in was canceled before authorization completed.';
  }
  if (authStatus === 'error' || errorParam) {
    return 'Authentication could not be verified. Please try signing in again.';
  }
  return 'No active authentication session was found. Please sign in to continue.';
}

export function AuthCallback({ onComplete }) {
  const { user: contextUser, openSignInModal } = useAuth();
  const [status, setStatus] = useState('loading'); // 'loading' | 'success' | 'error'
  const [authenticatedUser, setAuthenticatedUser] = useState(null);
  const [errorMessage, setErrorMessage] = useState('');
  const [countdown, setCountdown] = useState(3);
  const hasProcessedRef = useRef(false);

  const navigateToApp = () => {
    if (typeof onComplete === 'function') {
      onComplete();
      return;
    }
    if (window.location.pathname !== '/') {
      window.location.replace('/');
    } else {
      window.history.replaceState({}, '', '/');
    }
  };

  useEffect(() => {
    if (hasProcessedRef.current) return;
    hasProcessedRef.current = true;

    let cancelled = false;

    async function verifyCallbackSession() {
      const params = new URLSearchParams(window.location.search);
      const authParam = params.get('auth');
      const hasErrorParam = authParam === 'error' || Boolean(params.get('error'));

      // Strip sensitive/transient callback query parameters from the address bar immediately
      if (window.location.search) {
        window.history.replaceState({}, '', `${window.location.pathname}${window.location.hash}`);
      }

      if (hasErrorParam) {
        authService.clearCurrentUser();
        if (!cancelled) {
          setErrorMessage(getSafeErrorMessage(params));
          setStatus('error');
        }
        return;
      }

      try {
        const sessionUser = await authService.getSessionUser();
        const resolvedUser =
          sessionUser && sessionUser.isAuthenticated
            ? sessionUser
            : contextUser?.isAuthenticated
              ? contextUser
              : null;

        if (!resolvedUser) {
          authService.clearCurrentUser();
          if (!cancelled) {
            setErrorMessage(getSafeErrorMessage(params));
            setStatus('error');
          }
          return;
        }

        authService.setCurrentUser(resolvedUser, true);
        if (!cancelled) {
          setAuthenticatedUser(resolvedUser);
          setStatus('success');
        }
      } catch (_err) {
        authService.clearCurrentUser();
        if (!cancelled) {
          setErrorMessage('Unable to reach the authentication service. Please try again.');
          setStatus('error');
        }
      }
    }

    verifyCallbackSession();

    return () => {
      cancelled = true;
    };
  }, [contextUser]);

  // Auto-redirect only after authentication is confirmed
  useEffect(() => {
    if (status !== 'success') return undefined;

    if (countdown <= 0) {
      navigateToApp();
      return undefined;
    }

    const timer = setTimeout(() => {
      setCountdown((prev) => prev - 1);
    }, 1000);

    return () => clearTimeout(timer);
  }, [status, countdown]);

  const handleRetry = () => {
    if (typeof openSignInModal === 'function') {
      navigateToApp();
      setTimeout(() => openSignInModal(), 50);
    } else {
      window.location.replace('/');
    }
  };

  const displayName = authenticatedUser?.name || 'Developer';
  const providerLabel = getProviderLabel(authenticatedUser?.provider);
  const avatarUrl = authenticatedUser?.avatar || authenticatedUser?.photoURL || null;

  return (
    <div
      style={{
        minHeight: '100vh',
        width: '100%',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '24px 16px',
        backgroundColor: 'var(--bg-primary)',
        backgroundImage: 'var(--surface-hero)',
        color: 'var(--text-primary)',
        fontFamily: 'var(--font-sans)'
      }}
    >
      <div
        role="status"
        aria-live="polite"
        style={{
          width: 'min(460px, 100%)',
          background: 'var(--surface-card)',
          border: '1px solid var(--border-default)',
          borderRadius: 'var(--radius-xl)',
          boxShadow: 'var(--shadow-lg)',
          padding: '32px 28px',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          textAlign: 'center',
          gap: '18px',
          animation: 'slideUp 220ms cubic-bezier(0.22, 1, 0.36, 1)'
        }}
      >
        {status === 'loading' && (
          <div
            style={{
              width: '56px',
              height: '56px',
              borderRadius: 'var(--radius-full)',
              display: 'grid',
              placeItems: 'center',
              backgroundColor: 'color-mix(in srgb, var(--accent-color) 14%, var(--bg-tertiary))',
              border: '1px solid color-mix(in srgb, var(--accent-color) 32%, transparent)',
              color: 'var(--accent-cyan)'
            }}
          >
            <Loader2 size={26} style={{ animation: 'spinSlow 1s linear infinite' }} />
          </div>
        )}

        {status === 'success' && (
          <div
            style={{
              width: '56px',
              height: '56px',
              borderRadius: 'var(--radius-full)',
              display: 'grid',
              placeItems: 'center',
              backgroundColor: 'rgba(16, 185, 129, 0.14)',
              border: '1px solid rgba(16, 185, 129, 0.32)',
              color: 'var(--accent-emerald)'
            }}
          >
            <CheckCircle2 size={28} />
          </div>
        )}

        {status === 'error' && (
          <div
            style={{
              width: '56px',
              height: '56px',
              borderRadius: 'var(--radius-full)',
              display: 'grid',
              placeItems: 'center',
              backgroundColor: 'rgba(244, 63, 94, 0.14)',
              border: '1px solid rgba(244, 63, 94, 0.32)',
              color: 'var(--accent-rose)'
            }}
          >
            <AlertCircle size={28} />
          </div>
        )}

        {status === 'loading' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
            <h1 style={{ fontSize: '19px', fontWeight: 700, margin: 0 }}>
              Completing Authentication
            </h1>
            <p style={{ fontSize: '13.5px', color: 'var(--text-secondary)', margin: 0 }}>
              Verifying your session securely with OpenAnchor…
            </p>
          </div>
        )}

        {status === 'success' && (
          <>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
              <h1 style={{ fontSize: '20px', fontWeight: 700, margin: 0 }}>
                Authentication Successful
              </h1>
              <p style={{ fontSize: '13.5px', color: 'var(--text-secondary)', margin: 0 }}>
                Welcome back, <strong style={{ color: 'var(--text-primary)' }}>{displayName}</strong>.
              </p>
            </div>

            <div
              style={{
                width: '100%',
                display: 'flex',
                alignItems: 'center',
                gap: '12px',
                padding: '12px 14px',
                borderRadius: 'var(--radius-lg)',
                backgroundColor: 'var(--bg-tertiary)',
                border: '1px solid var(--border-default)',
                textAlign: 'left'
              }}
            >
              {avatarUrl ? (
                <img
                  src={avatarUrl}
                  alt={displayName}
                  referrerPolicy="no-referrer"
                  style={{
                    width: '42px',
                    height: '42px',
                    borderRadius: 'var(--radius-full)',
                    objectFit: 'cover',
                    border: '1px solid var(--border-strong)',
                    flexShrink: 0
                  }}
                />
              ) : (
                <div
                  style={{
                    width: '42px',
                    height: '42px',
                    borderRadius: 'var(--radius-full)',
                    background: 'linear-gradient(135deg, var(--accent-blue), var(--accent-violet))',
                    display: 'grid',
                    placeItems: 'center',
                    color: '#ffffff',
                    flexShrink: 0
                  }}
                >
                  <User size={18} />
                </div>
              )}

              <div style={{ minWidth: 0, flex: 1 }}>
                <div
                  style={{
                    fontSize: '13.5px',
                    fontWeight: 600,
                    color: 'var(--text-primary)',
                    overflow: 'hidden',
                    textOverflow: 'ellipsis',
                    whiteSpace: 'nowrap'
                  }}
                >
                  {displayName}
                </div>
                {authenticatedUser?.email && (
                  <div
                    style={{
                      fontSize: '12px',
                      color: 'var(--text-secondary)',
                      overflow: 'hidden',
                      textOverflow: 'ellipsis',
                      whiteSpace: 'nowrap'
                    }}
                  >
                    {authenticatedUser.email}
                  </div>
                )}
              </div>

              <span
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '5px',
                  padding: '3px 9px',
                  borderRadius: 'var(--radius-full)',
                  fontSize: '11px',
                  fontWeight: 600,
                  backgroundColor: 'var(--bg-secondary)',
                  border: '1px solid var(--border-default)',
                  color: 'var(--accent-cyan)',
                  flexShrink: 0
                }}
              >
                <ShieldCheck size={12} />
                {providerLabel}
              </span>
            </div>

            <p style={{ fontSize: '12px', color: 'var(--text-muted)', margin: 0 }}>
              Redirecting to your workspace in {countdown}s…
            </p>

            <Button
              variant="primary"
              icon={ArrowRight}
              onClick={navigateToApp}
              style={{ width: '100%' }}
            >
              Continue to Workspace
            </Button>
          </>
        )}

        {status === 'error' && (
          <>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
              <h1 style={{ fontSize: '19px', fontWeight: 700, margin: 0 }}>
                Authentication Failed
              </h1>
              <p style={{ fontSize: '13.5px', color: 'var(--text-secondary)', margin: 0 }}>
                {errorMessage}
              </p>
            </div>

            <div
              style={{
                width: '100%',
                display: 'flex',
                gap: '10px',
                flexWrap: 'wrap',
                justifyContent: 'center'
              }}
            >
              <Button
                variant="primary"
                icon={RotateCcw}
                onClick={handleRetry}
                style={{ flex: 1, minWidth: '140px' }}
              >
                Retry Sign In
              </Button>
              <Button
                variant="secondary"
                onClick={navigateToApp}
                style={{ flex: 1, minWidth: '140px' }}
              >
                Return to Workspace
              </Button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}

export default AuthCallback;
