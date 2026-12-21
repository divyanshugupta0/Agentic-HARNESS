# Firebase Authentication Setup

The web and Electron apps use Firebase Authentication for email/password and
social sign-in. Configure providers in Firebase Console; never put OAuth client
secrets in frontend environment files or source code.

## Apple sign-in

Enable the Apple provider in **Firebase Console → Authentication → Sign-in
method**. In the Apple Developer portal, create a Services ID and configure the
Firebase callback URL as a return URL. Add the Apple team ID, Services ID
(client ID), and private key in Firebase Console, then ensure the app's web
domain is authorized under Firebase Authentication settings.

For local testing, also add `localhost` under **Authentication → Settings →
Authorized domains**. After changing Firebase provider settings, restart Vite
so the frontend reloads the provider configuration.

Packaged Electron builds serve the renderer from a loopback `http://localhost`
origin so Firebase OAuth popups have an authorized web origin. Add `localhost`
under **Firebase Console â†’ Authentication â†’ Settings â†’ Authorized domains**
for the Firebase project used by the desktop build. The local port is selected
at runtime; authorize the hostname `localhost` without a port.

## Local configuration

Copy `frontend/.env.example` to `frontend/.env` and set the Firebase web app's
public configuration values. Start the Firebase profile backend using
`backend/.env.example` as a reference. The backend verifies Firebase ID tokens.

## Marketplace skills

Set `VITE_FIREBASE_DATABASE_URL` in `frontend/.env` to the Realtime Database URL
used by the version updater portal, then deploy
`version updater frontend/database.rules.json` to that Firebase project. The
app reads signed manifests from `skills/active`; users install a manifest
locally, and the agent can then load its instructions and registered app tool
IDs. Tool implementations must be shipped in signed app releases; manifests
cannot download or execute code.

Set `VITE_SKILL_MARKETPLACE_PUBLIC_KEY` in the app build environment to the
base64-encoded RSA SPKI public key. Keep the matching `SKILL_BUNDLE_PRIVATE_KEY`
only in the backend secret environment. The portal calls the authenticated
backend signing endpoint before publishing a manifest to Firebase; never put
the private key in frontend code or database data.
Republish existing unsigned skills with a higher version before users install
them; the app rejects unsigned or modified manifests.
