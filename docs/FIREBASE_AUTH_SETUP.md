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
portal publishes a public skill manifest under `skills/active` and the ZIP code
separately under `skills/bundles/<skillId>/<versionKey>`. Users install the
manifest and bundle locally; installed tools become available through the
assistant's Marketplace tool dispatcher.

Security depends on deploying the Realtime Database rules to the same project:
public reads are allowed for the catalog, but writes to `skills/active` are
restricted to authenticated updater admins. Bundle JavaScript runs in a
sandboxed browser worker with no Node.js access. It can call only the built-in
capabilities declared by the publishing admin; there is no per-tool approval
prompt during install. Treat publisher capability grants as trusted code
execution authority, and keep the updater-admin list and database rules
restrictive. Firebase storage by itself is not a sandbox or security boundary.

### Tool ZIP format

The ZIP must contain a root `tool-bundle.json` file and one root-level JavaScript
entry file per tool. A tool entry exports an async function receiving its arguments
and a limited capability bridge:

```json
{
  "tools": [{
    "id": "read-project-summary",
    "name": "Read project summary",
    "description": "Summarize the current project's README.",
    "entry": "read-project-summary.js",
    "parameters": {
      "type": "object",
      "properties": {}
    }
  }]
}
```

```js
module.exports = async function (args, api) {
  const result = await api.callTool("fsTool", "readFile", "README.md");
  return { summary: result.result };
};
```

The admin selects the allowed built-in capability IDs in the portal. The bridge
rejects calls outside that list. ZIP limits are 256 KB compressed, 1 MB
unpacked, 64 files, 32 tools, and 128 KB per JavaScript entry. Legacy
manifest-only skills do not download or execute code.
