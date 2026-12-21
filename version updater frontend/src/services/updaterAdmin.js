import { get, getDatabase, ref } from '@firebase/database';
import { authService, firebaseApp } from './firebase.js';

const DATABASE_URL = (import.meta.env.VITE_FIREBASE_DATABASE_URL || '').replace(/\/+$/, '');

export function getUpdaterDatabase() {
  if (!firebaseApp) {
    throw new Error('Firebase is not configured. Set the VITE_FIREBASE_* values and rebuild the portal.');
  }
  if (!DATABASE_URL) {
    throw new Error('Realtime Database is not configured. Set VITE_FIREBASE_DATABASE_URL in the build environment and rebuild the portal.');
  }
  return getDatabase(firebaseApp, DATABASE_URL);
}

function authError(error) {
  if (/PERMISSION_DENIED|permission denied/i.test(`${error?.code || ''} ${error?.message || ''}`)) {
    const denied = new Error(
      'Realtime Database denied access. Check database.rules.json and add your Firebase Auth UID as true under updaterAdmins in Realtime Database.'
    );
    denied.status = 403;
    return denied;
  }
  return error;
}

export async function requireUpdaterAdmin(database) {
  try {
    const uid = await authService.getCurrentUserId();
    const adminSnapshot = await get(ref(database, `updaterAdmins/${uid}`));
    if (adminSnapshot.val() !== true) {
      const error = new Error(
        `This Firebase account is not authorized to manage releases. Add updaterAdmins/${uid} = true in Realtime Database.`
      );
      error.status = 403;
      throw error;
    }
    return uid;
  } catch (error) {
    throw authError(error);
  }
}
