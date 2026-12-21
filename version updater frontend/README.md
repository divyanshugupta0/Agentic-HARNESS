# Open Anchor Updater Portal

## Firebase setup

The portal is a static frontend. It uses Firebase Authentication for email/password and Google sign-in, and Firebase Realtime Database for release history. Google sign-in uses a redirect flow to work with cross-origin opener policies. Create the administrator account in Firebase Authentication; the portal has no demo login or public sign-up flow.

Set these variables in the static site's **build environment**. Vite embeds them into the files in `dist`, so rebuild after changing them:

```env
VITE_FIREBASE_API_KEY=your-firebase-web-api-key
VITE_FIREBASE_AUTH_DOMAIN=your-project.firebaseapp.com
VITE_FIREBASE_PROJECT_ID=your-project-id
VITE_FIREBASE_APP_ID=your-firebase-web-app-id
VITE_FIREBASE_DATABASE_URL=https://your-project-default-rtdb.firebaseio.com
```

In Firebase Console, enable Email/Password and Google providers, register the deployed portal domain under Authentication's authorized domains, create the administrator account, and enable Realtime Database. Deploy the rules in `database.rules.json` to Realtime Database. Then add `updaterAdmins/<FIREBASE_AUTH_UID>` with the boolean value `true` in the database data view. The UID is available in Firebase Authentication for the administrator account.

The active release is publicly readable at `<VITE_FIREBASE_DATABASE_URL>/updater/active.json`; only UIDs listed under `updaterAdmins` can read or change release history. Published skill manifests and JavaScript bundles are publicly readable by the app, while publishing remains restricted to updater admins. `VITE_` values are public client configuration, not secrets.

## Marketplace skill security

The static portal publishes manifests directly to Firebase after Firebase
Authentication confirms the publisher is an updater admin. Realtime Database
rules are the security boundary: public users can read `skills/active`, but
only authenticated UIDs listed under `updaterAdmins` can write skill records.
Deploy `database.rules.json` to the same Firebase project used by both portal
and app.

The portal accepts a ZIP containing a root `tool-bundle.json` and one root-level
JavaScript entry file per tool. The manifest defines each tool's ID, display name,
description, entry path, and JSON object-parameters schema. Tool source exports
an async CommonJS function: `module.exports = async function(args, api) { ... }`.
`api.callTool(toolId, action, ...params)` is the only host capability bridge.

Admins choose the built-in capability IDs a bundle may call. Users do not see a
per-tool approval prompt; the bundle is stored with those admin-defined grants.
The app runs bundle code in an isolated browser worker without Node.js access
and enforces the declared capability list at the host bridge. ZIPs are limited
to 256 KB compressed, 1 MB unpacked, 64 files, 32 tools, and 128 KB per entry.

Firebase Realtime Database rules are the publishing access boundary: public
users can read active catalog records and bundles, but only authenticated UIDs
listed under `updaterAdmins` can write them. This is not a code-signing system;
only grant admin publishing access to trusted accounts, and keep the rules
deployed to the same project used by the app.

## Render static site

- Root Directory: `version updater frontend`
- Build Command: `npm install && npm run build`
- Publish Directory: `dist`

The generated site is in `dist/`. Release records are stored in Firebase Realtime Database; no separate backend service is required.
