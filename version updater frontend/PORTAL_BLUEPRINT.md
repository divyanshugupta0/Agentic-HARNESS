# Agentic-HARNESS Version Updater Portal — Complete Blueprint

## A. Portal Architecture

### 1. Overall Application Structure
The **Version Updater Portal** (`version updater frontend/`) is a standalone, framework-free Single-Page Application (SPA) built with **HTML5**, **CSS3**, **Vanilla ES Modules (JavaScript)**, and **Vite**. It is designed to run identically in:
- A standard web browser (`http://localhost:5174/`)
- The **Agentic-HARNESS** Electron desktop shell (`agentic-harness/src/main/main.js` via `VITE_DEV_SERVER_URL`)

```text
version updater frontend/
├── index.html                          # Entry HTML document, light color-scheme & favicon
├── package.json                        # Independent Vite package manifest
├── vite.config.js                      # Vite dev server (port 5174) & dist build config
├── PORTAL_BLUEPRINT.md                 # This architecture & design specification
├── public/
│   └── assets/
│       └── branding/
│           ├── version-updater-logo.svg
│           ├── version-updater-logo.png
│           ├── version-updater-icon.svg
│           ├── version-updater-icon.png
│           └── version-updater-favicon.png
└── src/
    ├── main.js                         # Stylesheet imports & app mount bootstrap
    ├── app.js                          # Central state, routing, auth & lifecycle orchestration
    ├── styles/
    │   ├── main.css                    # Permanent light design tokens, reset & typography
    │   ├── components.css              # Layout, sidebar, header, cards, forms, modals, toasts
    │   └── responsive.css              # Desktop collapse & mobile drawer breakpoints
    ├── services/
    │   ├── firebase.js                 # Firebase Auth email/password + Google sign-in and ID tokens
    │   └── releaseService.js           # Authenticated requests to the updater backend API
    ├── components/
    │   ├── authGate.js                 # Full-screen login gate markup
    │   ├── header.js                   # Top workspace bar & connection status
    │   ├── kpiGrid.js                  # 4-card release telemetry summary
    │   ├── tabNav.js                   # Sidebar navigation, collapse toggle & mobile drawer
    │   ├── modal.js                    # Accessible confirmation dialog
    │   └── toast.js                    # Non-blocking notification stack
    ├── pages/
    │   ├── overviewPage.js             # Live feed endpoint, active release & compliance audit
    │   ├── publishPage.js              # Release dispatcher form, GitHub fast-fill & JSON preview
    │   ├── historyPage.js              # Searchable/filterable release registry & rollback
    │   ├── hashStudioPage.js           # Local Web Crypto SHA-512 & latest.yml generator
    │   └── simulatorPage.js            # SemVer desktop update evaluation workbench
    └── utils/
        ├── dom.js                      # DOM query helpers, HTML escaping & clipboard helper
        ├── format.js                   # Byte-size and timestamp formatters
        └── semver.js                   # Strict SemVer parser, comparator & key sanitizer
```

### 2. State Management Approach
State is centralized in `mountApp()` inside `src/app.js`:
- `state.user`: Current Firebase Auth user from the auth-state listener.
- `state.activeRelease`: Currently active desktop release object.
- `state.history`: Map of canonicalized version keys (`v1_2_0`) to release metadata objects.
- `state.sidebarCollapsed`: Boolean persisted in `localStorage` controlling desktop compact icon-rail mode (`72px`) vs expanded mode (`268px`).
- `state.mobileMenuOpen`: Boolean controlling the mobile slide-over drawer (`<= 768px`).

---

## B. Navigation Blueprint

### 1. Root Cause of Previous Toggle Redundancy
Previously, `#mobileMenuBtn` (hamburger) and `#mobileCloseBtn` (`✕`) were both present in the DOM and controlled solely via CSS media queries, while desktop had no dedicated collapse/expand control.

### 2. Corrected Navigation Architecture
- **Desktop (`> 768px`)**:
  - Single collapse/expand toggle (`#sidebarCollapseBtn`) inside `.sidebar__header`.
  - **Expanded (`268px`)**: Displays brand lockup, section group title (`ORCHESTRATOR`), icons + full labels, registry count badge, and full profile footer.
  - **Collapsed (`72px`)**: Displays standalone icon emblem, centered navigation icons with `title` tooltips, and compact avatar/sign-out icon. `.main-workspace` (`flex: 1`) expands smoothly to fill available width.
  - `#mobileMenuBtn` and `#mobileCloseBtn` are explicitly hidden (`hidden` + `aria-hidden="true"`) on desktop.
- **Mobile (`<= 768px`)**:
  - `#sidebarCollapseBtn` is hidden; `#mobileMenuBtn` (hamburger) appears in `.app-header`.
  - Clicking `#mobileMenuBtn` opens `.sidebar.open` with `#sidebarBackdrop.visible` and reveals `#mobileCloseBtn` (`✕`) inside the drawer header.
  - Selecting any navigation item, clicking the backdrop, clicking `✕`, or pressing `Escape` closes the drawer.

### 3. Navigation Sections & Hash Routes
| Tab ID | Hash Route | Label | Accent / Purpose |
|---|---|---|---|
| `tab-overview` | `#overview` | Overview & Endpoint | Primary Blue (`#356AE6`) — Live feed & audit |
| `tab-publish` | `#publish` | Publish Release | Indigo (`#635BDB`) — Release dispatcher |
| `tab-history` | `#history` | Release Registry | Violet (`#8B5CF6`) — Audit & rollback |
| `tab-tools` | `#tools` | SHA-512 & Manifest | Teal (`#0D9488`) — Web Crypto & `latest.yml` |
| `tab-simulator` | `#simulator` | Update Simulator | Cyan/Blue — SemVer client evaluation |

---

## C. Page-by-Page Blueprint

### 1. Authentication / Login (`authGate.js`, `firebase.js`)
- **Purpose**: Gate access to the console using Firebase Authentication and backend UID authorization.
- **Layout**: Centered elevated white card (`460px` max width) over a soft `#F5F7FC` geometric grid canvas with subtle blue/indigo/teal radial accents.
- **Inputs**: Administrator Email (`type="email"`), Password (`type="password"` with Show/Hide toggle).
- **Actions**: Firebase email/password sign-in and Google sign-in.
- **States**: Firebase validation and provider errors, loading state, Firebase-managed persistent session.

### 2. Overview Dashboard (`overviewPage.js`)
- **Purpose**: Present active release telemetry, distribution endpoint, and security compliance at a glance.
- **Components**: 4-card KPI grid (`Active Version`, `Release Channel`, `Package Size`, `Security Integrity`), Live Update Feed terminal box (`Copy URL`, `Copy Feed JSON`), Current Release Showcase, and 5-check Security Posture & Integrity Audit scorecard with visual score indicator.
- **States**: Unpublished draft state (`v0.0.0`), active release state, HTTPS/SHA-512 pass/warn/fail badges.

### 3. Publish Release (`publishPage.js`)
- **Purpose**: Validate, preview, and publish a new Windows desktop release payload.
- **Components**: GitHub Fast-Fill banner (`Auto-Detect`), Semantic Version, Update Policy (`Optional` / `Mandatory`), Direct Download URL, `latest.yml` URL, SHA-512 Checksum (`Compute in Studio →`), Installer Size (bytes + live MB hint), Release Notes (Markdown), Release Payload Preview.
- **Interactions**: Per-field inline validation, confirmation modal (`confirmAction`) before publishing, authenticated backend persistence, and switch to Overview.

### 4. Historical Release Registry (`historyPage.js`)
- **Purpose**: Inspect, search, filter, export, promote (rollback), or delete historical releases.
- **Components**: Search input (version, filename, notes, SHA-512), Policy filter (`All`, `Mandatory Only`, `Optional Only`), `Export JSON`, `Clear Registry`, release cards with `Rollback to this`, `Download .exe`, `Copy JSON`, `Copy Hash`, and `Delete`.
- **States**: Loading state during sync, empty registry state, empty search-match state.

### 5. SHA-512 Hash & Manifest Studio (`hashStudioPage.js`)
- **Purpose**: Compute `electron-updater`-compatible SHA-512 digests locally in the browser without uploading binaries.
- **Components**: Accessible drag-and-drop & file-browse zone, byte size display, Base64 SHA-512 output + Copy, Hexadecimal SHA-512 output + Copy, `Apply to Publisher Form`, `Generate & Download latest.yml`.

### 6. Desktop App Update Simulator (`simulatorPage.js`)
- **Purpose**: Test how `electron-updater` evaluates an installed client version against a remote release using strict SemVer.
- **Inputs**: Installed Version, Remote Release Version (auto-synced with active release, editable for testing).
- **Outcomes**: `Update Available`, `Mandatory Update Available`, `Already Up to Date`, `Ahead of Remote`, `Invalid Version`, `No Remote Release`.

---

## D. Component Blueprint

- **Sidebar (`tabNav.js`)**: Persistent desktop rail (expanded/collapsed) and mobile slide-over drawer with brand lockup, nav buttons, registry badge, and user profile footer.
- **Header (`header.js`)**: Sticky `58px` white surface bar with mobile menu trigger (mobile only), active section title, `Windows · x64` badge, live status pill, and refresh button.
- **KPI Cards (`kpiGrid.js`)**: 4-column responsive grid with subtle multicolour top accents and icon badges.
- **Modal (`modal.js`)**: Focus-managed confirmation dialog supporting Escape key, backdrop click, and primary/danger action styles.
- **Toast (`toast.js`)**: Bottom-right notification stack supporting `info`, `success`, and `error` variants.

---

## E. Functional Flow Blueprint

```mermaid
flowchart LR
  A[Drop .exe in SHA-512 Studio] -->|Web Crypto SHA-512| B[Base64 + Hex + Byte Size]
  B -->|Apply to Publisher Form| C[Publish Release Form]
  B -->|Generate| D[Download latest.yml]
  C -->|Validate & Confirm Modal| E[releaseService.publishRelease]
  E -->|Bearer Firebase ID token| F[Updater API]
  F -->|Verify token + admin UID| G[(SQLite Release Registry)]
  G --> H[Overview & KPIs]
  G --> I[Release Registry & Rollback]
  G --> J[SemVer Update Simulator]
```

```mermaid
flowchart TD
  Start[User clicks nav or toggle] --> Check{Viewport <= 768px?}
  Check -->|Yes Mobile| M1[Hamburger opens drawer + backdrop]
  M1 --> M2[Close via X, backdrop, Escape, or nav click]
  Check -->|No Desktop| D1[Collapse button toggles sidebar--collapsed]
  D1 --> D2[Persist preference in localStorage]
```

---

## F. Technical Blueprint

- **HTML5**: Single root `#app` container in `index.html`, semantic landmarks (`<aside>`, `<header>`, `<main>`, `<section>`), `color-scheme: light`.
- **CSS3**: Modular tokens in `main.css` (`#F5F7FC` canvas, `#FFFFFF` cards, `#356AE6` primary blue, `#635BDB` indigo, `#8B5CF6` violet, `#0D9488` teal, `#16A36A` emerald, `#E6A23C` amber, `#DC5252` red), component styles in `components.css`, responsive rules in `responsive.css`.
- **Vite**: Independent `vite.config.js` on port `5174` with `dist/` output.
- **Electron Integration**: Root `npm run updater:dev` runs `scripts/updater-dev.js`, starts Vite on `5174`, waits for readiness, and launches `agentic-harness/src/main/main.js` with `VITE_DEV_SERVER_URL` and the `version-updater-icon.png` window icon while preserving `contextIsolation: true` and `nodeIntegration: false`.
- **Authentication and storage**: Firebase Auth issues client ID tokens; the backend validates Google signing keys and accepts only UIDs configured in `UPDATER_ADMIN_UIDS`. Release state is stored by the authenticated updater API in the backend SQLite registry. Configure `VITE_FIREBASE_*` and `VITE_API_BASE_URL` for the static-site build, and set `FIREBASE_PROJECT_ID`, `UPDATER_ADMIN_UIDS`, and `UPDATER_FRONTEND_URL` on the backend.
