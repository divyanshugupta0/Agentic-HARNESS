const AUTH_STORAGE_KEY = 'agentic_harness_updater_demo_session';
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/**
 * Demo authentication service for local dashboard evaluation.
 * NOTE: This does NOT provide real cryptographic authentication or server-side access control.
 * Replace with Firebase Authentication / backend session verification before production use.
 */
export const authService = {
  getSession() {
    try {
      const raw = localStorage.getItem(AUTH_STORAGE_KEY);
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  },

  async signIn(email, password) {
    const trimmedEmail = String(email || '').trim();
    const rawPassword = String(password || '');

    if (!EMAIL_REGEX.test(trimmedEmail)) {
      throw new Error('Please enter a valid administrator email address.');
    }
    if (rawPassword.length < 6) {
      throw new Error('Password must be at least 6 characters.');
    }

    await new Promise((resolve) => setTimeout(resolve, 260));

    const session = {
      uid: 'demo-admin',
      email: trimmedEmail,
      role: 'Demo Administrator',
      signedInAt: Date.now()
    };

    try {
      localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(session));
    } catch {
      // Ignore storage quota errors in restricted contexts
    }

    return session;
  },

  signOut() {
    try {
      localStorage.removeItem(AUTH_STORAGE_KEY);
    } catch {
      // Ignore storage errors
    }
  }
};
