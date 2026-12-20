# Open Anchor Updater Portal

## Firebase setup

The portal uses Firebase Authentication for email/password and Google sign-in. Google sign-in uses a redirect flow to work with cross-origin opener policies. Create the administrator account in Firebase Authentication; the portal has no demo login or public sign-up flow.

Set these variables in the static site's **build environment**:

```env
VITE_API_BASE_URL=https://your-auth-api.example.com
VITE_FIREBASE_API_KEY=your-firebase-web-api-key
VITE_FIREBASE_AUTH_DOMAIN=your-project.firebaseapp.com
VITE_FIREBASE_PROJECT_ID=your-project-id
VITE_FIREBASE_APP_ID=your-firebase-web-app-id
```

In Firebase Console, enable Email/Password and Google providers, register the deployed portal domain under Authentication's authorized domains, and create the administrator account. The backend only grants updater access to UIDs in `UPDATER_ADMIN_UIDS`.

Set these variables on the backend service, not on the static site:

```env
FIREBASE_PROJECT_ID=your-project-id
UPDATER_ADMIN_UIDS=the-admin-firebase-uid
UPDATER_FRONTEND_URL=https://your-portal.onrender.com
```

The backend validates Firebase ID tokens against Google's signing keys and grants release-management access only to UIDs in `UPDATER_ADMIN_UIDS`. No Firebase service-account key is required. `VITE_` values are public web-app settings, not secrets.

## Render static site

- Root Directory: `version updater frontend`
- Build Command: `npm install && npm run build`
- Publish Directory: `dist`

The generated site is in `dist/`. Release records are stored by the backend updater service, not in browser storage.
