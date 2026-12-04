# Agentic Harness (OpenAnchor) — Full Application Architecture, Features & Implementation Report

**Repository Root:** `e:\Java Based Agentic Harness\Agentic-HARNESS`  
**Generated:** 2026-12-04

---

## 1. High-Level Architecture

Agentic Harness (**OpenAnchor**) is a multi-package autonomous local AI desktop & web platform structured into four primary workspaces:

| Directory | Role | Entry Point / Stack |
| :--- | :--- | :--- |
| `agentic-harness/` | Electron Desktop Client, IPC Bridge, Native OS/Browser/Audio Tools, Guardrails & Docker Sandbox | Electron `^45.2.0`, Node.js (`src/main/main.js`) |
| `frontend/` | React UI Workspace (Chat, Editor + Integrated Terminal, Live Voice Overlay, Orchestration Map, Marketplace, Settings) | React 18, Vite `^5.4.11` (`src/main.jsx`, `src/App.jsx`) |
| `backend/` | Express API Server, Multi-Provider Model Router, Auth/Session Store, SQLite Persistence, Extension & Updater APIs | Express, `better-sqlite3` (`src/server.js`, `src/app.js`) |
| `version updater frontend/` | Dedicated Version Updater UI | Vite frontend (`npm run updater:dev` / `updater:build`) |

### Root Workspace Scripts (`package.json`)
- `npm run dev` / `npm run web:dev` — Runs `node scripts/web-dev.js`
- `npm run start` / `npm run desktop:dev` — Launches Electron desktop dev mode (`agentic-harness`)
- `npm run build` / `npm run frontend:build` — Builds production bundles
- `npm run auth:dev` — Starts the Express backend (`backend/src/server.js`)

---

## 2. Core Features & Component Working

### 2.1 Autonomous Agent Loop & Multi-Provider Routing
- **Frontend Orchestrator:** `frontend/src/services/chatService.js` (`ChatService`)
  - Manages conversations, `AbortController` cancellation, tool-turn execution (`maxToolTurns = 30`), undo snapshots for file mutations, and automatic context compaction (`compactLoopMessages`) when conversation history or tool outputs grow large.
  - Parses both fenced ```` ```tool_call ```` JSON blocks and XML-style tool calls via `frontend/src/utils/toolLoop.js` (`parseToolCalls`, `stripToolCallBlocks`).
  - Streams responses in real time from `/api/chat/stream` and maintains an ordered `blocks` timeline (`thinking`, `tool`, `qa`, `text`) rendered by `frontend/src/components/chat/ChatMessage.jsx`.
- **Backend Model Router:** `backend/src/services/modelRouter.js`
  - Routes requests strictly to the selected provider's native API using only that provider's key:
    - **Google Gemini:** `:generateContent` / `:streamGenerateContent?alt=sse` (`x-goog-api-key`)
    - **Anthropic:** `/messages` (`x-api-key`, `anthropic-version`)
    - **Ollama:** `/api/chat` (local, no key required)
    - **OpenAI-Compatible (`openai`, `deepseek`, `openrouter`, `groq`, `custom`):** `/chat/completions` (`Bearer` token)
  - Supports SSE streaming, thinking/reasoning deltas (`reasoning_content`, `reasoning`, `thinking_delta`, Gemini `thought` parts), multimodal image/audio/PDF inputs, and non-streaming JSON fallback for custom Colab/Cloudflare endpoints.

### 2.2 Interactive Questioning Tool (`questionTool`)
- **Tool Registration & Prompting:** `frontend/src/constants/tools.js`, `frontend/src/utils/toolLoop.js`
- **UI Component:** `frontend/src/components/chat/QuestionPromptCard.jsx`
- **Supported Types:** `single_choice` (with `"Other..."`), `multi_choice` (with `"Other..."`), `confirm` (Yes/No), `text`, `password` (with show/hide toggle), `number`, plus `askMultiple` multi-question forms.
- **How It Works:**
  1. When the LLM calls `questionTool`, `ChatService` suspends the loop on a `Promise` stored in `this.pendingQuestions`.
  2. Multi-question forms step sequentially one question at a time; each answered question is cleared from inputs and appended as a `{ type: 'qa', items }` block in `assistantMessage.blocks` (rendered as normal italic text).
  3. Once answered, skipped, or stopped via `abortActiveRun()`, `assistantMessage.questionRequest` is cleared so the card auto-hides.
  4. `askedQuestionAnswers` deduplicates repeated questions within the same turn by returning cached answers directly to the LLM.

### 2.3 Editor Workspace & Real System Streamed Terminal
- **Editor Components:** `frontend/src/components/files/` (`FilesWorkspace.jsx`, `FileExplorer.jsx`, `FileTabs.jsx`, `FileEditor.jsx`, `IntegratedTerminal.jsx`)
- **Project Lifecycle:** `frontend/src/context/WorkspaceContext.jsx` & `agentic-harness/src/main/ipcHandlers.js`
  - `projectTool.askOpenProject` renders an **Open Project** card below the message.
  - Clicking **Open Project** reads the folder via `project:read-folder` and opens the Editor tab (`TABS.FILES`). If the project is not saved on disk yet, it triggers `dialog:save-project` (Windows native `dialog.showSaveDialog`), creates the directory, writes any in-memory files, and opens it in the Editor.
- **System Streamed Terminal:**
  - `agentic-harness/src/main/terminalManager.js` spawns persistent OS shell processes (`powershell.exe` / `cmd.exe` on Windows, `bash`/`sh` on POSIX) via Node `child_process.spawn`.
  - Streams `stdout`/`stderr` in real time over Electron IPC (`terminal:data`, `terminal:exit`) and also exposes HTTP + SSE endpoints (`/api/terminal/create`, `/api/terminal/stream/:id`, `/api/terminal/write`, `/api/terminal/interrupt`, `/api/terminal/kill`) in `backend/src/routes/apiRoutes.js` for browser mode.
  - `IntegratedTerminal.jsx` provides multi-tab shells, shell switcher, draggable resize handle, `Ctrl+C` interrupt, `Ctrl+L` clear, `ArrowUp`/`ArrowDown` history, and automatic `shellTool` fallback if IPC/SSE isn't loaded yet.

### 2.4 Corner Picture-in-Picture (PiP) Floating HUD
- **Main Process & Renderer:** `agentic-harness/src/main/pipWindow.js`, `agentic-harness/src/renderer/pip.html`
- **Sync:** `frontend/src/context/ChatContext.jsx` (`pip:update`, `pip:stop-agent`, `pip:send-prompt`)
- **How It Works:**
  - When the main window blurs or minimizes while `isAgentRunning()` is true (`agentic-harness/src/main/main.js`), Electron shows an always-on-top corner PiP window (`400×276`, excluded from screen capture via `setContentProtection(true)`).
  - Displays live phase colors, animated equalizer, elapsed timer, token count & throughput (`tok/s`), recent execution steps, and a corner quick-input bar to answer pending `questionTool` prompts or send follow-up prompts without switching back to the main window.
  - Includes **Copy**, **Opacity** (`◐`), **Compact/Expand** (`▾/▴`), **Stop**, **Open**, and **×** controls.

### 2.5 Full-Duplex Live Voice Mode
- **Components:** `frontend/src/components/audio/LiveAudioOverlay.jsx`, `LiquidOrbVisualizer.jsx`
- **Backend & Local Audio Tools:** `agentic-harness/src/tools/audio/` (`liveAudioStream.js`, `personaPlex.js`, `synthesize_neural.py`), `agentic-harness/src/tools/localStt.js`, `backend/src/routes/apiRoutes.js` (`/api/audio/transcribe-local`, `/api/audio/transcribe-whisper`)
- **How It Works:**
  - Captures microphone audio via Web Audio API (`AnalyserNode` + PCM/WAV recording) with voice activity detection (VAD) and barge-in interruption while the assistant is speaking.
  - Supports SpeechRecognition, Groq/OpenAI Whisper, Gemini multimodal audio transcription, and local STT fallback.
  - Synthesizes replies via neural TTS (`liveAudio:speak`) with automatic browser `window.speechSynthesis` fallback.
  - Integrates `questionTool` directly in voice: spoken questions + options are read aloud via TTS, and the user's spoken reply resolves `pendingVoiceQuestionRef` to continue the agent loop hands-free.

### 2.6 Sub-Agent Orchestration & Concept Map
- **Service & UI:** `frontend/src/services/multiAgentService.js` (`liveSubAgentStore`), `frontend/src/components/orchestration/OrchestrationView.jsx`, `ConceptMapGraph.jsx`
- Supports `subAgent.spawn`, `spawnParallel`, `sendMessage`, `getReport`, `list`, and `terminate` / `terminateAll`, visualizing live coordinator-to-worker handoffs and tool nodes in a real-time concept graph.

### 2.7 Autonomous Whole-Windows Control (3-Engine Desktop Automation)

The platform can autonomously perceive and control the entire Windows OS—launching apps, reading UI trees & OCR text, clicking, typing, managing windows, and executing multi-step conditional workflows—through three complementary engines in `agentic-harness/src/tools/windowsControl/`:

1. **`windowsOperator` (`windowsOperator.js`) — Full Human-Like Desktop Operator**
   - **Win32 P/Invoke Core (`WinHumanCore`):** Compiles C# `user32.dll` and `System.Drawing` interop once inside a shared persistent PowerShell worker (`mouse_event`, `keybd_event`, `SetCursorPos`, `GetForegroundWindow`, `GetWindowText`, `SetForegroundWindow`, `ShowWindow`, `SendMessage`, `GetWindowRect`).
   - **Screen Perception (`seeScreen`):** Combines **Windows UI Automation (`UIAutomationClient` / `ControlViewWalker`)** + **WinRT OCR (`Windows.Media.Ocr.OcrEngine`)** in a single pass:
     - Walks the foreground window's control tree (up to depth 9, bounded by 800ms / 250 visited nodes) to extract interactive controls (`Button`, `Edit`, `Hyperlink`, `MenuItem`, `TabItem`, `CheckBox`, `RadioButton`, `ComboBox`, `ListItem`, `TreeItem`) with exact `(x, y)` center click coordinates.
     - Runs `Windows.Media.Ocr.OcrEngine` on the screen bitmap via WinRT `AsTask` reflection to capture text-only/non-UIA elements and their coordinates, optionally returning a JPEG screenshot when `includeImage: true`.
   - **Input & App Control:**
     - `click(x, y, button)` / `moveMouseSmooth` / `dragMouse` / `scroll`
     - `type(text)` (escapes SendKeys special characters `{ } + ^ % ~ ( ) [ ]`) & `clickAndType(x, y, text)`
     - `pressHotkey(...keys)` using `VK_MAP` virtual-key codes (presses down in order, releases in reverse order—supports `Win+R`, `Win+D`, `Alt+Tab`, `Ctrl+C/V`, etc.)
     - `launchApp(appNameOrPath)` with UWP URI alias mapping and `Start-Process`, plus window focus/minimize/maximize/close helpers.

2. **`ghost` (`ghost.js`) — Zero-Hijack Background Desktop Automation**
   - **No Cursor/Focus Stealing:** Built around Windows **UI Automation (`AutomationElement.RootElement`)** and Win32 background messaging (`PostMessage` / `PrintWindow`) so the AI can inspect windows, find elements (`AutomationId` or `Name` match), invoke buttons, set text, select items, expand menus, scroll, wait for elements (`waitForElement`), capture specific windows (`captureWindow`), and verify actions (`actThenVerify`) **in the background without hijacking the user's physical mouse cursor or stealing active focus**.
   - **Helpers:** `Find-GhostWindow`, `Find-GhostElement`, `Get-GhostElementInfo` returning structured bounding rectangles, control types, enabled/offscreen/password flags, and coordinates.

3. **`robot` (`robot.js`) — High-Speed Persistent Worker & Conditional Sequence Engine**
   - **Persistent PowerShell Worker (`getOrStartWorker` / `execOnWorker`):** Keeps a single hidden `powershell.exe -NoProfile -NoLogo -Command -` process alive and serialized via `psQueue`, using unique per-command end/error markers (`__ROBOT_DONE_<id>__`, `__ROBOT_ERR_<id>__`). C# `Add-Type` Win32 bindings compile **once**, making subsequent mouse/keyboard/screen calls execute in milliseconds (with optional native `robotjs` acceleration if installed).
   - **Batch & Conditional Macro Engine (`runSequence`):**
     - Executes up to `MAX_STEPS = 60` and `MAX_DEPTH = 8` nested steps in a single tool call—supporting `wait`/`sleep`, per-step `retries` & `retryDelayMs`, `when`/`condition` predicates (`evaluateStepCondition` against `prev` / `results`), and `onSuccess` / `onFailed` / `onError` branching across **any** registered tool via `robot.setNestedExecutor(executeTool)`.

---

### 2.8 How Every Tool Works (Execution Pipeline & Tool Suite)

1. **Tool Dispatch Pipeline (`chatService.js` → `api.js` → `tools/index.js`):**
   - **Prompt Selection:** `buildToolSystemPrompt` (`frontend/src/utils/toolLoop.js`) injects only relevant tool specs into the LLM system prompt and instructs the model to emit ```` ```tool_call ```` JSON blocks (with XML fallback parsing).
   - **Dispatch:** `ChatService.runSingleTool` routes UI/meta tools (`questionTool`, `projectTool`, `chatTool`, `subAgent`) directly in the frontend, and sends OS/file/shell/desktop/browser tools over `api.send('tool:execute', ...)`—which goes through **Electron IPC** (`ipcHandlers.js`) in desktop mode or **`POST /api/tool/execute`** (`backend/src/routes/apiRoutes.js`) in browser mode.
   - **Guardrails & Execution (`executeTool` in `agentic-harness/src/tools/index.js`):**
     1. `validateToolExecution` checks tool permissions and arguments.
     2. Looks up the tool module in `TOOL_REGISTRY` and invokes `targetTool[action](...args)`.
     3. `validateOutput` redacts any sensitive tokens/secrets from string outputs before returning `{ success, tool, action, durationMs, result }`.
     4. For `fsTool` mutations (`writeFile`, `appendFile`, `deleteFile`, `createDirectory`), `ChatService` captures undo snapshots and fires `workspace:refresh-project` so the Editor file tree updates automatically.

2. **Complete Tool Suite (`agentic-harness/src/tools/`):**
   - **`fsTool` (`fsTool.js`):** `readFile`, `writeFile`, `appendFile`, `deleteFile`, `listDirectory`, `createDirectory`, `fileExists`, `searchFiles` with path-traversal protection.
   - **`shellTool` (`shellTool.js`):** `runCommand` (supports `cwd` injection from active project, `timeoutMs`, Guardrails `validateCommand`, and optional Docker `AgentSandbox`), `listProcesses` (`tasklist` on Windows / `ps` on POSIX), `killProcess`.
   - **`gitTool` (`gitTool.js`):** `gitStatus`, `gitLog`, `gitDiff`, `gitBranch`, `gitAdd`, `gitCommit`.
   - **`httpTool` & `searchTool` (`httpTool.js`, `searchTool.js`):** `httpGet`, `httpPost`, `httpPut`, `httpDelete`, `fetchWebPage`, `checkHealth`, and `webSearch`.
   - **`systemTool` (`systemTool.js`):** `getSystemInfo`, `getCpuInfo`, `getMemoryInfo`, `getDiskInfo`, `getNetworkInfo`.
   - **Browser Suite (`browser/`):** `playwright`, `browserUse`, `stagehand`, `browserMcp`, `chromeDevToolsMcp`, `playwrightMcp`, `browserSuite`.
   - **Audio Suite (`audio/` & `localStt.js`):** `personaPlex`, `liveAudio`, `audioSuite`, `transcribeWavBase64`.
   - **Custom Tools (`customToolManager.js`):** Dynamic user-created tools with verification gate (`PENDING_VERIFICATION` → `VERIFIED`) before execution.

### 2.9 Authentication, Settings, Marketplace & Diagnostics
- **Auth & SQLite Session Store:** `backend/src/server.js`, `app.js`, `routes/auth.js`, `sqliteDatabase.js` (WAL mode + foreign keys), `sqliteSessionStore.js`, `firebaseAdmin.js`, plus `frontend/src/context/AuthContext.jsx`
- **Settings:** `frontend/src/components/settings/` (`GeneralSettings.jsx` with **Open DevTools**, `ApiProvidersSettings.jsx`, `ModelsSettings.jsx`, `AppearanceSettings.jsx`, `PrivacySettings.jsx`)
- **Marketplace:** `frontend/src/components/marketplace/` (`Marketplace.jsx`, `PluginCard.jsx`, `PluginDetails.jsx`)
- **Error Diagnostics:** `frontend/src/utils/diagnostics.js` (sanitizes secret tokens and classifies configuration/auth/network errors)

---

## 3. Notable Implementation Techniques & Tricks

### 3.1 Vision-Bypass Screen Perception (`seeScreen` UIA + Dedicated In-Memory OCR)
Instead of requiring an expensive multimodal vision model to understand the Windows desktop, `windowsOperator.seeScreen()` (`agentic-harness/src/tools/windowsControl/windowsOperator.js`) defaults to **`mode: 'text-only-uia-ocr'`** (`includeImage = false`) so **any text-only LLM** can read the screen and click exact coordinates:

1. **Dual-Pass Local Extraction (No Image Sent by Default):**
   - **Pass 1 — Windows UI Automation (`__UIA_JSON__`):** Walks the active foreground window's `AutomationElement` tree (`ControlViewWalker`, up to depth 9 / 250 nodes / 800ms) for interactive controls (`Button`, `Edit`, `Hyperlink`, `MenuItem`, `TabItem`, `CheckBox`, `RadioButton`, `ComboBox`, `ListItem`, `TreeItem`) and computes each element's exact click center `(cx, cy)` from `BoundingRectangle`.
   - **Pass 2 — Hidden In-Memory Screen Capture + WinRT OCR (`__OCR_JSON__`):** Captures the primary screen into an in-memory `System.Drawing.Bitmap` via `Graphics.CopyFromScreen` (without saving a file to disk unless `includeImage` / `outputPath` is requested), streams the BMP bytes into `InMemoryRandomAccessStream` → `BitmapDecoder` → `SoftwareBitmap`, and runs `Windows.Media.Ocr.OcrEngine.RecognizeAsync` locally. For each recognized line, it computes the union bounding box across all `line.Words` (`x0, y0, x1, y1`) and derives the exact center `(x, y)` coordinate (`Math.round((x0 + x1) / 2)`, `Math.round((y0 + y1) / 2)`).
   - **Self-Exclusion:** Because the corner PiP HUD sets `pipWindow.setContentProtection(true)`, `CopyFromScreen` excludes the PiP overlay from OCR/screenshots so the agent never reads or clicks its own HUD.
   - **Optional Vision Mode (`includeImage: true`):** Only when explicitly requested does it downscale the bitmap to max width `1280` (JPEG quality `72`), encode it as `base64` (`mimeType: 'image/jpeg'`), and attach it to `pendingTurnImages` in `ChatService`.

2. **Exact Format Sent to the LLM (`screenText`):**
   `seeScreen()` returns `{ width, height, cursor, activeWindow, mode: 'text-only-uia-ocr', screenText, uiElementsCount, ocrLinesCount }`, where `screenText` is formatted as compact, coordinate-indexed plain text (capped at 60 UI elements and 80 OCR lines):
   ```text
   Screen: 1920x1080 | Cursor: (640,420) | ActiveWindow: "WhatsApp"
   UI Elements (exact click x,y):
   - Edit "Type a message" @ (820,980)
   - Button "Send" @ (1420,980)
   OCR Text (exact center x,y):
   - "Aditya Saxena Sec-T" @ (280,336)
   - "Groups in common" @ (540,210)
   ```
   The text-only LLM reads this structured coordinate map and immediately issues `windowsOperator.click(x, y)` or `robot.runSequence([...])` without ever needing vision tokens.

1. **Dynamic Prompt Tool Pruning (`selectRelevantTools` in `frontend/src/utils/toolLoop.js`):**  
   Instead of dumping every tool schema into every prompt, `selectRelevantTools(userText, activeTools)` inspects the user's intent via regex heuristics and injects only relevant tool specs (while always keeping `subAgent`, `chatTool`, and `questionTool` available), reducing token usage and improving tool accuracy.
2. **Automatic Context Compaction (`compactLoopMessages` in `frontend/src/services/chatService.js`):**  
   Protects the initial system/user prefix (`protectedPrefixCount`) and compacts older intermediate tool outputs/assistant turns when character count approaches context limits—and also retries automatically on upstream context-length errors.
3. **Dual-Transport `ApiService` (`frontend/src/services/api.js`):**  
   Uses Electron `contextBridge` (`window.api.sendMessage`) when running inside Electron, and seamlessly routes `tool:execute` and `terminal:*` calls to the Express backend (`/api/tool/execute`, `/api/terminal/*` + SSE) when running in a standard browser.
4. **Resilient OpenAI-Compatible Stream/JSON Handling (`backend/src/services/modelRouter.js`):**  
   Handles both SSE (`data: ...`) streams and non-streaming JSON responses (including Colab/Cloudflare endpoints that omit `application/json` headers or trailing newlines) by buffering raw chunks, flushing trailing lines, and falling back to full-body JSON parsing when no SSE chunks were emitted.
5. **Screen-Capture-Excluded PiP (`pipWindow.setContentProtection(true)`):**  
   Prevents the floating corner PiP HUD from appearing in desktop screenshots captured by `seeScreen()` / `captureScreen()`, so visual desktop automation never clicks or gets confused by its own status widget.
6. **ANSI & Fixed-Width Padding Cleanup (`stripAnsi` in `terminalManager.js`) + Proper IPC Cleanup (`preload.js`):**  
   `preload.js` returns an `ipcRenderer.removeListener` unsubscribe callback so React StrictMode remounts and tab switches never duplicate streamed terminal lines, while `stripAnsi` normalizes `\r\n` and trims PowerShell's 120-column trailing spaces.
7. **Sequential `questionTool` Suspension & Deduplication:**  
   Uses a `Map` of pending `Promise` resolvers (`pendingQuestions` in `ChatService`, `pendingVoiceQuestionRef` in `LiveAudioOverlay`) to pause the async tool loop cleanly for either UI or voice input, with automatic cleanup on abort/stop and per-run question deduplication (`askedQuestionAnswers`).
8. **DevTools Access with Hidden Menu (`main.js` + `ipcHandlers.js`):**  
   Because `Menu.setApplicationMenu(null)` disables default Electron DevTools shortcuts, `before-input-event` explicitly binds `F12` and `Ctrl+Shift+I` (`Cmd+Option+I` on macOS) alongside an `app:toggle-devtools` button in **Settings → General**.

---

## 4. Security, Guardrails & Sandboxing

- **Guardrails Engine (`agentic-harness/Guardrails/guardrails.js`):**  
  Validates prompts against prompt-injection/jailbreak signatures, checks shell commands (`validateCommand`) against dangerous patterns (`rm -rf /`, etc.) and optional strict allowlists, enforces path traversal checks, and redacts sensitive tokens from tool outputs (`validateOutput`).
- **Docker Sandbox (`agentic-harness/SandBox/sandbox.js`):**  
  Supports optional isolated command execution (`AgentSandbox`) when Docker is available and sandbox mode is enabled in Privacy & Security settings.
- **Electron Hardening (`main.js`, `preload.js`):**  
  `contextIsolation: true`, `nodeIntegration: false`, `enableRemoteModule: false`, explicit permission allowlist (`media`, `audioCapture`, `microphone`, `clipboard-read`, `clipboard-sanitized-write`).
- **Backend Hardening (`backend/src/app.js`):**  
  `helmet()`, strict CORS origin check (`file://`, configured frontend/updater origins), `express-session` with `httpOnly` cookies backed by SQLite (`SQLiteSessionStore`).

---

## 5. Verification Status (Last Run)

- **Frontend Production Build:** `npm run frontend:build` (`vite build`, 1656 modules transformed) — Passed.
- **Automated Unit Tests:** `node --test frontend/src/__tests__/appEnhancements.test.js backend/test/modelRouter.test.js` — 18/18 tests passed, 0 failed.

