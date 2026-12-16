/**
 * Agentic Harness - Central Tool Registry & Security Dispatcher
 * Consolidates the built-in tool registry and execution dispatcher.
 */

const fsTool = require('./fsTool');
const shellTool = require('./shellTool');
const httpTool = require('./httpTool');
const systemTool = require('./systemTool');
const gitTool = require('./gitTool');
const searchTool = require('./searchTool');
const {
  robot,
  ghost,
  windowsOperator,
  windowsControl
} = require('./windowsControl');
const {
  playwright,
  browserUse,
  stagehand,
  browserMcp,
  chromeDevToolsMcp,
  playwrightMcp,
  browserSuite
} = require('./browser');
const {
  personaPlex,
  liveAudio,
  audioSuite
} = require('./audio');
const customToolManager = require('./customToolManager');
const { logAction, getRecentActions } = require('./actionLog');

const TOOL_REGISTRY = {
  fsTool,
  shellTool,
  httpTool,
  robot,
  robotTool: robot,
  systemTool,
  gitTool,
  searchTool,
  ghost,
  ghostTool: ghost,
  windowsOperator,
  operator: windowsOperator,
  windowsControl,

  // Browser Tools Suite
  playwright,
  browserUse,
  stagehand,
  browserMcp,
  chromeDevToolsMcp,
  playwrightMcp,
  browserSuite,

  // Custom Tools Engine
  customToolManager,
  customTools: customToolManager,

  // Live Audio Mode remains callable; PersonaPlex is the internal default
  // speech engine and is intentionally not exposed as a model-selectable tool.
  liveAudio,
  audioSuite
};

const TOOL_SCHEMAS = [
  {
    id: 'fsTool',
    name: 'File System Engine',
    description: 'Read, write, append, search, copy, and manage local filesystem paths.',
    actions: ['readFile', 'writeFile', 'appendFile', 'deleteFile', 'listDirectory', 'createDirectory', 'fileExists', 'searchFiles']
  },
  {
    id: 'shellTool',
    name: 'Shell & Process Terminal',
    description: 'Execute terminal commands and inspect or manage processes.',
    actions: ['runCommand', 'listProcesses', 'killProcess']
  },
  {
    id: 'httpTool',
    name: 'HTTP & Web Scraper',
    description: 'Query REST APIs, submit web payloads, and extract clean text from web pages.',
    actions: ['httpGet', 'httpPost', 'httpPut', 'httpDelete', 'fetchWebPage', 'checkHealth']
  },
  {
    id: 'robot',
    name: 'Windows Desktop Automation (Robot.js)',
    description: 'Mouse movement and clicks, keyboard typing, key shortcuts, screenshots, active window control, and nested conditional sequences (runSequence).',
    actions: ['getScreenSize', 'getMousePos', 'moveMouse', 'moveMouseSmooth', 'mouseClick', 'dragMouse', 'mouseScroll', 'typeString', 'keyTap', 'captureScreen', 'getActiveWindow', 'getClipboard', 'setClipboard', 'beep', 'runSequence']
  },
  {
    id: 'systemTool',
    name: 'System & Hardware Telemetry',
    description: 'Inspect CPU load, RAM allocation, disk capacity, and network adapters.',
    actions: ['getSystemInfo', 'getCpuInfo', 'getMemoryInfo', 'getDiskInfo', 'getNetworkInfo']
  },
  {
    id: 'gitTool',
    name: 'Git Version Control',
    description: 'Query repo status, inspect commits, diff branches, and stage changes.',
    actions: ['gitStatus', 'gitLog', 'gitDiff', 'gitBranch', 'gitAdd', 'gitCommit']
  },
  {
    id: 'searchTool',
    name: 'Live Web Search',
    description: 'Search web indexes and developer knowledge bases for technical answers.',
    actions: ['webSearch']
  },
  {
    id: 'ghost',
    name: 'Ghost Background OS Automation',
    description: 'Zero-hijack background desktop automation with a visible, click-through AI cursor: discover and inspect windows, find/read controls, invoke/select/expand controls, set text, scroll, send safe keys, wait for controls, and capture windows.',
    actions: ['listWindows', 'inspectElements', 'findElements', 'getElementText', 'waitForElement', 'clickElement', 'clickCoordinates', 'setText', 'selectElement', 'expandElement', 'scrollWindow', 'scrollPercent', 'pressKeyBackground', 'sendTextBackground', 'captureWindow', 'focusWindow', 'actThenVerify']
  },
  {
    id: 'windowsOperator',
    name: 'Full Windows Human Operator',
    description: 'Complete human-like desktop access: smooth mouse, double-click, right-click, drag & drop, typing, system hotkeys (Win+R, Alt+Tab, Ctrl+C/V/S, Alt+F4), app launching/closing, text-only UIA+OCR screen perception with exact (x,y) click pixels (seeScreen), and voice.',
    actions: ['moveMouseSmooth', 'click', 'doubleClick', 'rightClick', 'dragAndDrop', 'scroll', 'scrollAt', 'clickAndType', 'type', 'pressHotkey', 'openStartMenu', 'openRunDialog', 'showDesktop', 'switchApp', 'copy', 'paste', 'selectAll', 'save', 'closeActiveWindow', 'openTaskManager', 'launchApp', 'openWithDefault', 'closeWindow', 'setWindowState', 'switchWindow', 'seeScreen', 'seeScreenRegion', 'getActiveWindow', 'speak', 'notify', 'runHumanWorkflow']
  },
  {
    id: 'playwright',
    name: 'Playwright Browser Automation',
    description: 'Web browser navigation, selector clicking, typing, screenshots, and page evaluation (microsoft/playwright).',
    actions: ['navigate', 'click', 'type', 'screenshot', 'getContent', 'evaluate', 'close']
  },
  {
    id: 'browserUse',
    name: 'Browser Use Autonomous Agent',
    description: 'Autonomous multi-step browser agent loop with interactive element perception (browser-use/browser-use).',
    actions: ['runBrowserAgent', 'getInteractiveElements', 'getAgentState']
  },
  {
    id: 'stagehand',
    name: 'Stagehand AI-Driven Browser',
    description: 'Natural language browser automation with act(), extract(), and observe() primitives (browserbase/stagehand).',
    actions: ['act', 'extract', 'observe']
  },
  {
    id: 'browserMcp',
    name: 'Browser MCP Bridge',
    description: 'Browser automation exposed through Model Context Protocol (nicholasoxford/browsermcp).',
    actions: ['navigate', 'click', 'type', 'screenshot', 'getDom']
  },
  {
    id: 'chromeDevToolsMcp',
    name: 'Chrome DevTools MCP',
    description: 'Chrome inspection and debugging via CDP: network, console logs, performance, device emulation (ChromeDevTools/chrome-devtools-mcp).',
    actions: ['inspectNetwork', 'captureConsoleLogs', 'inspectPerformance', 'emulateDevice']
  },
  {
    id: 'playwrightMcp',
    name: 'Playwright MCP',
    description: 'Structured browser interaction via Playwright MCP protocol (microsoft/playwright-mcp).',
    actions: ['pageGoto', 'pageClick', 'pageFill', 'pageScreenshot', 'pageEvaluate']
  },
  {
    id: 'customToolManager',
    name: 'Custom AI Tool Manager',
    description: 'Create and execute AI-generated custom tools saved on device.',
    actions: ['createCustomTool', 'executeCustomTool', 'listCustomTools', 'deleteCustomTool']
  },
  {
    id: 'liveAudio',
    name: 'Live Audio Mode & Stream Bridge',
    description: 'Bidirectional low-latency audio stream protocol with Voice Activity Detection (VAD) and WebRTC audio bridging.',
    actions: ['startLiveMode', 'sendChunk', 'interrupt', 'speak', 'stopLiveMode', 'getStatus']
  }
];

/**
 * Execute a registered tool action directly.
 * @param {string} toolName - e.g. 'fsTool', 'robot', 'shellTool'
 * @param {string} action - Function name e.g. 'readFile', 'moveMouse', 'runCommand'
 * @param {Array<any>|Object} params - Arguments
 * @param {Object} [options]
 */
async function executeTool(toolName, action, params = [], options = {}) {
  const targetTool = TOOL_REGISTRY[toolName];
  if (!targetTool) {
    throw new Error(`Tool "${toolName}" is not registered in the harness.`);
  }

  const fn = targetTool[action];
  if (typeof fn !== 'function') {
    throw new Error(`Action "${action}" does not exist on tool "${toolName}". Available: [${Object.keys(targetTool).filter(k => typeof targetTool[k] === 'function').join(', ')}]`);
  }

  const startTime = Date.now();
  const args = Array.isArray(params) ? [...params] : [params];

  // 2. Execute action
  let rawResult;
  try {
    rawResult = await fn(...args);
  } catch (err) {
    const durationMs = Date.now() - startTime;
    logAction({ tool: toolName, action, params, status: 'error', durationMs, error: err?.message || String(err) });
    throw err;
  }
  const durationMs = Date.now() - startTime;

  logAction({ tool: toolName, action, params, status: 'ok', durationMs });

  return {
    success: true,
    tool: toolName,
    action,
    durationMs,
    result: rawResult
  };
}

/**
 * Get all available tools and schema specifications
 */
function getAvailableTools() {
  return TOOL_SCHEMAS;
}

robot.setNestedExecutor(executeTool);

module.exports = {
  // Modules
  fsTool,
  shellTool,
  httpTool,
  robot,
  robotTool: robot,
  systemTool,
  gitTool,
  searchTool,
  ghost,
  ghostTool: ghost,
  windowsOperator,
  operator: windowsOperator,
  windowsControl,

  // Browser Suite
  playwright,
  browserUse,
  stagehand,
  browserMcp,
  chromeDevToolsMcp,
  playwrightMcp,
  browserSuite,

  // Custom Tools Engine
  customToolManager,

  // Audio APIs used internally by IPC. PersonaPlex is not a selectable tool.
  personaPlex,
  liveAudio,
  audioSuite,

  // Dispatcher & Schema
  executeTool,
  getAvailableTools,
  getRecentActions,
  TOOL_REGISTRY,
  TOOL_SCHEMAS
};

