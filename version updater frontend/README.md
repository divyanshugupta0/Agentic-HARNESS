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
VITE_AUTH_API_URL=https://your-auth-service.example
```

In Firebase Console, enable Email/Password and Google providers, register the deployed portal domain under Authentication's authorized domains, create the administrator account, and enable Realtime Database. Deploy the rules in `database.rules.json` to Realtime Database. Then add `updaterAdmins/<FIREBASE_AUTH_UID>` with the boolean value `true` in the database data view. The UID is available in Firebase Authentication for the administrator account.

The active release is publicly readable at `<VITE_FIREBASE_DATABASE_URL>/updater/active.json`; only UIDs listed under `updaterAdmins` can read or change release history. Published skill manifests are publicly readable under `skills/active` for the app marketplace, while publishing remains restricted to updater admins. Installed skills register their signed app tool IDs; no tool code is downloaded or executed. `VITE_` values are public client configuration, not secrets.

## Signed tool bundles

The portal sends a validated tool manifest to `POST /api/updater/skills/sign`.
The authenticated backend signs it with `SKILL_BUNDLE_PRIVATE_KEY`; the private
key must exist only in the backend's secret environment, never in the portal or
Firebase. Set `UPDATER_ADMIN_UIDS` on the backend to the same Firebase admin
UIDs allowed by `updaterAdmins`.

The app verifies each bundle with `VITE_SKILL_MARKETPLACE_PUBLIC_KEY`, a
base64-encoded RSA SPKI public key in the app's `frontend/.env` when building
from the repository root.
Generate a matching key pair in a secure directory with:

```powershell
node -e "const c=require('node:crypto'),f=require('node:fs'),k=c.generateKeyPairSync('rsa',{modulusLength:3072});f.writeFileSync('skill-bundle-private.pem',k.privateKey.export({type:'pkcs8',format:'pem'}));f.writeFileSync('skill-bundle-public.b64',k.publicKey.export({type:'spki',format:'der'}).toString('base64'))"
```

Store the private PEM as the backend secret and the public base64 value in the
app's build environment. Tool implementations are shipped in signed app
releases; portal bundles can register only supported app tool IDs. Publish a
new app release before adding a tool implementation that is not already shipped.
Existing unsigned skill records must be republished with a newer version before
the app will accept them.

## Render static site

- Root Directory: `version updater frontend`
- Build Command: `npm install && npm run build`
- Publish Directory: `dist`

The generated site is in `dist/`. Release records are stored in Firebase Realtime Database; no separate backend service is required.
