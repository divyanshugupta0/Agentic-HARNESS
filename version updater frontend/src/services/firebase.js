import { getApp, getApps, initializeApp } from '@firebase/app';
import {
  browserLocalPersistence,
  getAuth,
  GoogleAuthProvider,
  getRedirectResult,
  setPersistence,
  signInWithEmailAndPassword,
  signInWithRedirect,
  signOut,
  onAuthStateChanged
} from '@firebase/auth';

const config = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
  appId: import.meta.env.VITE_FIREBASE_APP_ID
};

const isConfigured = Object.values(config).every((value) => typeof value === 'string' && value.trim());
export const firebaseApp = isConfigured
  ? (getApps().length ? getApp() : initializeApp(config))
  : null;
const firebaseAuth = firebaseApp ? getAuth(firebaseApp) : null;
let persistenceReady;

function requireAuth() {
  if (!firebaseAuth) {
    throw new Error('Firebase is not configured. Set the VITE_FIREBASE_* values for the updater portal, then rebuild it.');
  }
  persistenceReady ||= setPersistence(firebaseAuth, browserLocalPersistence);
  return persistenceReady.then(() => firebaseAuth);
}

function normalizeUser(user) {
  return user ? {
    uid: user.uid,
    email: user.email || '',
    displayName: user.displayName || '',
    photoURL: user.photoURL || ''
  } : null;
}

function readableAuthError(error) {
  const messages = {
    'auth/invalid-credential': 'The email or password is incorrect.',
    'auth/user-not-found': 'No Firebase account exists for this email.',
    'auth/wrong-password': 'The email or password is incorrect.',
    'auth/too-many-requests': 'Firebase temporarily blocked sign-in attempts. Try again later.',
    'auth/popup-closed-by-user': 'Google sign-in was canceled.'
  };
  return new Error(messages[error?.code] || error?.message || 'Firebase sign-in failed.');
}

export const authService = {
  isConfigured,

  onAuthStateChanged(callback) {
    if (!firebaseAuth) {
      queueMicrotask(() => callback(null));
      return () => {};
    }
    return onAuthStateChanged(firebaseAuth, (user) => callback(normalizeUser(user)));
  },

  async signIn(email, password) {
    const auth = await requireAuth();
    try {
      const result = await signInWithEmailAndPassword(auth, email.trim(), password);
      return normalizeUser(result.user);
    } catch (error) {
      throw readableAuthError(error);
    }
  },

  async signInWithGoogle() {
    const auth = await requireAuth();
    const provider = new GoogleAuthProvider();
    provider.setCustomParameters({ prompt: 'select_account' });
    try {
      await signInWithRedirect(auth, provider);
    } catch (error) {
      throw readableAuthError(error);
    }
  },

  async completeRedirectSignIn() {
    if (!firebaseAuth) return null;
    const auth = await requireAuth();
    try {
      const result = await getRedirectResult(auth);
      return normalizeUser(result?.user);
    } catch (error) {
      throw readableAuthError(error);
    }
  },

  async getIdToken() {
    const auth = await requireAuth();
    if (!auth.currentUser) throw new Error('Sign in to continue.');
    return auth.currentUser.getIdToken();
  },

  async getCurrentUserId() {
    const auth = await requireAuth();
    if (!auth.currentUser) throw new Error('Sign in to continue.');
    return auth.currentUser.uid;
  },

  async signOut() {
    if (firebaseAuth?.currentUser) await signOut(firebaseAuth);
  }
};
