/**
 * Agentic Tool-Calling Loop Helpers
 * Builds tool-aware system prompts, parses ```tool_call and <tool_call> blocks
 * (JSON or XML function/parameter format), and strips raw tool tags from UI text.
 */

const TOOL_CATALOG = {
  projectTool: 'projectTool: askOpenProject(suggestedPath?, reason?) — displays an "Open Project" button to the user and loads the chosen folder into the Files editor',
  fsTool: 'fsTool: readFile(path), writeFile(path, content), appendFile(path, content), listDirectory(dirPath), searchFiles(dirPath, pattern), fileExists(path)',
  shellTool: 'shellTool: runCommand(cmd), listProcesses()',
  httpTool: 'httpTool: httpGet(url), httpPost(url, body), fetchWebPage(url), checkHealth(url)',
  gitTool: 'gitTool: gitStatus(), gitLog(), gitDiff(), gitBranch()',
  systemTool: 'systemTool: getSystemInfo(), getCpuInfo(), getMemoryInfo(), getDiskInfo(), getNetworkInfo()',
  searchTool: 'searchTool: webSearch(query)',
  webSearch: 'searchTool: webSearch(query)',
  robot: 'robot: getScreenSize(), getMousePos(), moveMouse(x, y), moveMouseSmooth(x, y, speed?), mouseClick(button), mouseScroll(direction, amount?, x?, y?), typeString(text), keyTap(key), captureScreen(), getActiveWindow(), runSequence(steps)',
  ghost: 'ghost: listWindows(titleFilter?), inspectElements(windowQuery, maxDepth?), findElements(windowQuery, query, maxResults?), getElementText(windowQuery, elementQuery), waitForElement(windowQuery, elementQuery, timeoutMs?, pollMs?), clickElement(windowQuery, elementQuery), clickCoordinates(windowQuery, x, y), setText(windowQuery, elementQuery, text), selectElement(windowQuery, elementQuery), expandElement(windowQuery, elementQuery, expand?), scrollWindow(windowQuery, direction, amount?), scrollPercent(windowQuery, verticalPercent?, horizontalPercent?), pressKeyBackground(windowQuery, key, elementQuery?), sendTextBackground(windowQuery, text), captureWindow(windowQuery, outputPath?), focusWindow(windowQuery), actThenVerify(actFn, verifyFn, timeoutMs?)',
  windowsOperator: 'windowsOperator: launchApp(name), pressHotkey(keys), moveMouseSmooth(x, y, speed?), seeScreen(options?) — returns UIA control centers and OCR word targets with exact pixel coordinates/bounds (supports region:{x,y,width,height}, windowQuery, includeImage, maxOcrWords), seeScreenRegion(x, y, width, height, options?), getActiveWindow(), click(x, y), scroll(direction, amount?, x?, y?), scrollAt(x, y, direction, amount?), type(text)',
  playwright: 'playwright: navigate(url), click(selector), type(selector, text), screenshot(path), getContent()',
  browserUse: 'browserUse: runBrowserAgent(task), getInteractiveElements(), getAgentState()',
  stagehand: 'stagehand: act(instruction), extract(instruction), observe(instruction)',
  customToolManager: 'customToolManager: listCustomTools(), executeCustomTool(name, args), createCustomTool(spec)',
  subAgent: 'subAgent: spawn(name, role, task, tools?), spawnParallel(tasks), getReport(id?), sendMessage(id, instruction), list(), terminate(id), terminateAll()',
  chatTool: 'chatTool: renameChat(title) — set a concise 3-5 word title for the current chat in the sidebar',
  questionTool: 'questionTool: askUser(question, type?, options?, placeholder?), askMultiple(questions, title?) — types: "single_choice" | "multi_choice" | "confirm" | "text" | "password" | "number"'
};

const ACTION_TO_TOOL = {
  readFile: 'fsTool',
  writeFile: 'fsTool',
  appendFile: 'fsTool',
  deleteFile: 'fsTool',
  listDirectory: 'fsTool',
  createDirectory: 'fsTool',
  fileExists: 'fsTool',
  searchFiles: 'fsTool',
  runCommand: 'shellTool',
  listProcesses: 'shellTool',
  httpGet: 'httpTool',
  httpPost: 'httpTool',
  fetchWebPage: 'httpTool',
  checkHealth: 'httpTool',
  gitStatus: 'gitTool',
  gitLog: 'gitTool',
  gitDiff: 'gitTool',
  gitBranch: 'gitTool',
  getSystemInfo: 'systemTool',
  getCpuInfo: 'systemTool',
  getMemoryInfo: 'systemTool',
  getDiskInfo: 'systemTool',
  getNetworkInfo: 'systemTool',
  webSearch: 'searchTool',
  findElements: 'ghost',
  getElementText: 'ghost',
  waitForElement: 'ghost',
  selectElement: 'ghost',
  expandElement: 'ghost',
  scrollWindow: 'ghost',
  scrollPercent: 'ghost',
  scroll: 'windowsOperator',
  scrollAt: 'windowsOperator',
  pressKeyBackground: 'ghost',
  getScreenSize: 'robot',
  getMousePos: 'robot',
  moveMouse: 'robot',
  mouseClick: 'robot',
  dragMouse: 'robot',
  mouseScroll: 'robot',
  typeString: 'robot',
  keyTap: 'robot',
  captureScreen: 'robot',
  getActiveWindow: 'robot',
  getClipboard: 'robot',
  setClipboard: 'robot',
  beep: 'robot',
  runSequence: 'robot',
  listWindows: 'ghost',
  inspectElements: 'ghost',
  launchApp: 'windowsOperator',
  pressHotkey: 'windowsOperator',
  seeScreen: 'windowsOperator',
  seeScreenRegion: 'windowsOperator',
  moveMouseSmooth: 'windowsOperator'
};

export function selectRelevantTools(userPrompt = '', activeToolIds = []) {
  if (!Array.isArray(activeToolIds) || activeToolIds.length === 0) return [];
  if (activeToolIds.length <= 4) return activeToolIds;

  const text = String(userPrompt || '').toLowerCase();
  if (!text.trim()) return activeToolIds;

  const selected = new Set();
  const addIfEnabled = (...ids) => {
    for (const id of ids) {
      if (activeToolIds.includes(id)) selected.add(id);
    }
  };

  if (/\b(file|folder|dir|directory|read|write|edit|code|fix|bug|refactor|project|repo|src|test|build|npm|node|python|script|run|command|terminal|process)\b/.test(text)) {
    addIfEnabled('fsTool', 'shellTool', 'projectTool');
  }
  if (/\b(git|commit|diff|branch|status|push|pull|merge|log)\b/.test(text)) {
    addIfEnabled('gitTool', 'shellTool');
  }
  if (/\b(search|web|google|lookup|find online|latest|news|docs|url|http|api|fetch|scrape)\b|https?:\/\//.test(text)) {
    addIfEnabled('searchTool', 'httpTool', 'webSearch');
  }
  if (/\b(browser|chrome|page|site|website|click|login|form|tab|playwright|stagehand)\b|https?:\/\//.test(text)) {
    addIfEnabled('playwright', 'browserUse', 'stagehand');
  }
  if (/\b(app|desktop|window|windows|screen|screenshot|mouse|cursor|click|button|buttons|press|type|hotkey|key|shortcut|whatsapp|spotify|notepad|vscode|chrome|edge|browser|youtube|play|song|music|video|open|launch|start|close|minimize|maximize|switch|focus|scroll|drag|move|os|pc|computer|gui|robot|ghost|ui|background)\b|separate mouse|independent mouse|without (?:disturbing|interrupting|taking over)|vs\s*code/i.test(text)) {
    addIfEnabled('ghost', 'shellTool');
    if (
      /\b(foreground|active screen|current screen|physical mouse|visible desktop)\b|move my mouse|take control of (?:the )?desktop/i.test(text) ||
      /\b(?:move|position|place|control)\s+(?:the\s+)?(?:mouse|cursor)\b|\b(?:see|view|inspect|capture|read)\s+(?:the\s+)?(?:screen|desktop)\b|\b(?:screenshot|screen capture)\b|\b(?:seeScreen|moveMouseSmooth)\b/i.test(text)
    ) {
      addIfEnabled('windowsOperator', 'robot');
    }
  }
  if (/\b(cpu|ram|memory|disk|system|hardware|network|ip)\b/.test(text)) {
    addIfEnabled('systemTool');
  }
  if (/\b(custom tool|create tool|customtool)\b/.test(text)) {
    addIfEnabled('customToolManager');
  }

  if (selected.size === 0) {
    addIfEnabled('fsTool', 'shellTool', 'windowsOperator', 'robot', 'ghost', 'searchTool', 'projectTool');
  }
  return selected.size > 0 ? activeToolIds.filter((id) => selected.has(id)) : activeToolIds;
}

export function buildToolSystemPrompt(activeToolIds = [], projectRoot = null, userPrompt = '') {
  const relevantIds = selectRelevantTools(userPrompt, activeToolIds);
  const specs = relevantIds
    .map((id) => TOOL_CATALOG[id])
    .filter(Boolean);

  if (specs.length === 0) {
    return 'You are OpenAnchor, a fast, concise AI assistant.';
  }

  if (relevantIds.includes('subAgent') && !specs.some((s) => s.startsWith('subAgent:'))) {
    specs.push(TOOL_CATALOG.subAgent);
  }
  if (!specs.some((s) => s.startsWith('chatTool:'))) {
    specs.push(TOOL_CATALOG.chatTool);
  }
  if (!specs.some((s) => s.startsWith('questionTool:'))) {
    specs.push(TOOL_CATALOG.questionTool);
  }

  const hasDesktopUi = relevantIds.some((id) => id === 'robot' || id === 'ghost' || id === 'windowsOperator');
  const lines = [
    'You are OpenAnchor, a fast autonomous AI assistant with direct local OS, desktop, shell, and file tools.',
    'NEVER claim you cannot control the desktop, open applications, or click OS buttons—use the provided tools directly.',
    projectRoot?.path
      ? `Workspace: "${projectRoot.path}"`
      : 'No workspace open (use projectTool.askOpenProject() if needed).',
    'Tools ("params" is positional array):',
    ...specs.map((s) => `- ${s}`)
  ];

  if (hasDesktopUi) {
    lines.push(
      'Desktop control default: use Ghost background mode so the user can keep using the active screen and physical mouse. Discover controls with findElements/inspectElements, read non-password controls with getElementText, use waitForElement before asynchronous UI changes, and prefer clickElement, setText, selectElement, or expandElement over coordinates. scrollWindow and pressKeyBackground target the chosen window without moving the physical pointer; background key messages are best-effort and some apps ignore them. A visible, click-through AI cursor is only a visual indicator, marks the target when unobscured, and hides at task completion. Use robot/windowsOperator when the user explicitly asks to move the visible cursor or inspect the full screen with seeScreen. For seeScreen results, prefer UIA control centers; otherwise click the exact OCR word target coordinates (not the center of an entire text line). Coordinates are absolute desktop pixels. Use seeScreen({includeImage:true}) when visual context is needed. If Ghost cannot perform the requested action, report the limitation instead of switching to foreground control.'
    );
  }

  if (relevantIds.includes('subAgent')) {
    lines.push(
      'Sub-Agents: You CAN deploy specialist sub-agents for multi-part, research+execution, or parallel tasks using subAgent.spawn(name, role, task, tools?) or subAgent.spawnParallel([...]). Always review subAgent.getReport(id?) before deciding whether to follow up via subAgent.sendMessage(id, instruction) or clean up via subAgent.terminate(id) / terminateAll().'
    );
  }

  lines.push(
    'Questioning: When requirements are ambiguous, need user preference/confirmation, or require missing inputs, use questionTool.askUser(question, type, options) or questionTool.askMultiple([...]) (types: single_choice, multi_choice, confirm, text, password, number) instead of guessing. Ask concise, non-repetitive questions (group related questions into one askMultiple call) and NEVER repeat a question the user already answered — proceed immediately with their answer.'
  );

  lines.push(
    'Call a tool with ONLY:\n```tool_call\n{"tool": "<tool>", "action": "<action>", "params": [...]}\n```',
    'Never stop halfway or claim completion until you have verified the user goal is achieved. Be concise.'
  );

  return lines.join('\n');
}

function coerceXmlParam(val) {
  if (/^-?\d+(\.\d+)?$/.test(val)) return Number(val);
  if (val === 'true') return true;
  if (val === 'false') return false;
  if ((val.startsWith('[') && val.endsWith(']')) || (val.startsWith('{') && val.endsWith('}'))) {
    try {
      return JSON.parse(val);
    } catch (_) { }
  }
  return val;
}

const DEFAULT_TOOL_ACTIONS = {
  searchTool: 'webSearch',
  browserUse: 'runBrowserAgent',
  fsTool: 'listDirectory',
  shellTool: 'runCommand',
  httpTool: 'httpGet',
  gitTool: 'gitStatus',
  systemTool: 'getSystemInfo',
  projectTool: 'askOpenProject',
  windowsOperator: 'launchApp'
};

function normalizeParsedCall(tool, action, params) {
  let cleanTool = String(tool || '').replace(/\(\)$/, '').trim();
  let resolvedTool =
    cleanTool === 'webSearch'
      ? 'searchTool'
      : cleanTool === 'robotTool'
        ? 'robot'
        : cleanTool === 'ghostTool'
          ? 'ghost'
          : cleanTool;
  let resolvedAction = action ? String(action).replace(/\(\)$/, '').trim() : action;

  if (!resolvedAction && resolvedTool.includes('.')) {
    const [t, a] = resolvedTool.split('.');
    resolvedTool = t.trim();
    resolvedAction = a.replace(/\(\)$/, '').trim();
  }
  if (!resolvedAction && ACTION_TO_TOOL[resolvedTool]) {
    resolvedAction = resolvedTool;
    resolvedTool = ACTION_TO_TOOL[resolvedTool];
  }
  if (!resolvedAction && DEFAULT_TOOL_ACTIONS[resolvedTool]) {
    resolvedAction = DEFAULT_TOOL_ACTIONS[resolvedTool];
  }

  if (!resolvedTool || !resolvedAction) return null;
  let normalizedParams;
  if (Array.isArray(params)) {
    normalizedParams = params.map((p) => (Array.isArray(p) && p.length === 1 ? p[0] : p));
  } else if (params && typeof params === 'object') {
    normalizedParams = Object.values(params).map((p) => (Array.isArray(p) && p.length === 1 ? p[0] : p));
  } else if (params !== undefined && params !== null) {
    normalizedParams = [params];
  } else {
    normalizedParams = [];
  }

  return { tool: resolvedTool, action: resolvedAction, params: normalizedParams };
}

function extractBalancedJsonObjects(str) {
  const results = [];
  for (let i = 0; i < str.length; i += 1) {
    if (str[i] !== '{') continue;
    let depth = 0;
    let inString = false;
    let escaped = false;
    for (let j = i; j < str.length; j += 1) {
      const ch = str[j];
      if (escaped) {
        escaped = false;
        continue;
      }
      if (ch === '\\' && inString) {
        escaped = true;
        continue;
      }
      if (ch === '"') {
        inString = !inString;
        continue;
      }
      if (!inString) {
        if (ch === '{') depth += 1;
        else if (ch === '}') {
          depth -= 1;
          if (depth === 0) {
            results.push(str.slice(i, j + 1));
            i = j;
            break;
          }
        }
      }
    }
  }
  return results;
}

export function parseToolCalls(text) {
  if (!text) return [];
  const str = String(text);
  const calls = [];

  // 1. All fenced ```tool_call / ```json { "tool": ... } ``` (including unclosed trailing fence) or <tool_call>{ ... }</tool_call>
  const jsonRegex = /```(?:tool_call|json)?\s*([\s\S]*?)(?:```|$)|<tool_call>\s*(\{[\s\S]*?\})\s*<\/tool_call>/gi;
  let jm;
  while ((jm = jsonRegex.exec(str)) !== null) {
    const rawBlock = (jm[1] || jm[2] || '').trim();
    if (!rawBlock) continue;
    try {
      const parsed = JSON.parse(rawBlock);
      if (parsed && typeof parsed.tool === 'string') {
        const call = normalizeParsedCall(parsed.tool, parsed.action, parsed.params ?? parsed.arguments);
        if (call) calls.push(call);
        continue;
      }
    } catch (_) { }
    for (const candidate of extractBalancedJsonObjects(rawBlock)) {
      try {
        const parsed = JSON.parse(candidate);
        if (parsed && typeof parsed.tool === 'string') {
          const call = normalizeParsedCall(parsed.tool, parsed.action, parsed.params ?? parsed.arguments);
          if (call) calls.push(call);
        }
      } catch (_) { }
    }
  }

  // 1b. Bare top-level JSON {"tool": "...", ...} with balanced braces when no fenced/XML blocks matched
  if (calls.length === 0) {
    for (const candidate of extractBalancedJsonObjects(str)) {
      if (!/"tool"\s*:/.test(candidate)) continue;
      try {
        const parsed = JSON.parse(candidate);
        if (parsed && typeof parsed.tool === 'string') {
          const call = normalizeParsedCall(parsed.tool, parsed.action, parsed.params ?? parsed.arguments);
          if (call) calls.push(call);
        }
      } catch (_) { }
    }
  }

  // 2. All XML <tool_call><function=NAME>...</function>(</tool_call> optional)
  const xmlRegex = /<tool_call>[\s\S]*?<function=([^>\s]+)>([\s\S]*?)<\/function>(?:[\s\S]*?<\/tool_call>)?/gi;
  let xm;
  while ((xm = xmlRegex.exec(str)) !== null) {
    const fnName = xm[1].trim();
    const body = xm[2];
    const paramRegex = /<parameter=([^>\s]+)>([\s\S]*?)<\/parameter>/gi;
    const paramMap = {};
    const orderedParams = [];
    let pm;

    while ((pm = paramRegex.exec(body)) !== null) {
      const key = pm[1].trim();
      const val = pm[2].trim();
      paramMap[key] = val;
      if (key !== 'action' && key !== 'tool') {
        orderedParams.push(coerceXmlParam(val));
      }
    }

    const action = paramMap.action || undefined;
    const tool = paramMap.tool || fnName;
    const call = normalizeParsedCall(tool, action, orderedParams);
    if (call) calls.push(call);
  }

  return calls;
}

export function parseToolCall(text) {
  return parseToolCalls(text)[0] || null;
}

export function stripToolCallBlocks(text) {
  return String(text || '')
    .replace(/```tool_call[\s\S]*?```/gi, '')
    .replace(/```tool_call[\s\S]*$/gi, '')
    .replace(/<tool_call>[\s\S]*?<\/tool_call>/gi, '')
    .replace(/<tool_call>[\s\S]*$/gi, '')
    .trim();
}
