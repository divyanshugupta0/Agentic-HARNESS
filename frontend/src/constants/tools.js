export const BUILTIN_TOOLS = [
  { id: 'fsTool', name: 'File System', description: 'Read, write, search, copy, and manage local files' },
  { id: 'shellTool', name: 'Shell & Process Control', description: 'Run terminal commands and manage processes' },
  { id: 'httpTool', name: 'HTTP & Web Scraper', description: 'Make HTTP requests and retrieve web pages' },
  { id: 'projectTool', name: 'Project Workspace', description: 'Prompt user to open a project folder into the Files editor workspace', active: true },
  { id: 'systemTool', name: 'System Information', description: 'Inspect hardware and system status' },
  { id: 'gitTool', name: 'Git', description: 'Inspect and manage repository changes' },
  { id: 'searchTool', name: 'Web Search', description: 'Search the web for current information' },
  { id: 'robot', name: 'Windows Control (Robot.js)', description: 'Control mouse clicks, smooth movement, keyboard typing, shortcuts, and screenshots', active: true },
  { id: 'ghost', name: 'Ghost Background Automation', description: 'Find and read UI controls, click, select, expand, scroll, enter text, wait for controls, and show a click-through AI cursor without moving your physical mouse.', active: true },
  { id: 'windowsOperator', name: 'Human Windows Operator', description: 'Full human-level OS control: launch apps, hotkeys (Win+R, Alt+Tab), drag-and-drop, speech, and workflows', active: true },
  { id: 'playwright', name: 'Playwright Browser', description: 'Navigate and operate browser pages' },
  { id: 'browserUse', name: 'Browser Use Agent', description: 'Run autonomous browser workflows' },
  { id: 'stagehand', name: 'Stagehand Browser', description: 'Observe, act on, and extract page content' },
  { id: 'browserMcp', name: 'Browser MCP', description: 'Control a connected browser through MCP' },
  { id: 'chromeDevToolsMcp', name: 'Chrome DevTools MCP', description: 'Inspect Chrome network, console, and performance' },
  { id: 'playwrightMcp', name: 'Playwright MCP', description: 'Control browser pages through MCP' },
  { id: 'customToolManager', name: 'Custom AI Tools', description: 'Create, manage, and execute AI-generated tools saved on device', active: true },
  { id: 'subAgent', name: 'Sub-Agent Orchestrator', description: 'Deploy, inspect reports, message, and terminate specialist sub-agents in real time (spawn, spawnParallel, getReport, sendMessage, list, terminate)', active: true },
  { id: 'questionTool', name: 'Interactive Questioning', description: 'Ask the user structured questions (single_choice, multi_choice, confirm, text, password, number, askMultiple) like Claude Code & Codex', active: true },
  { id: 'chatTool', name: 'Chat Controls', description: 'Manage the active chat, including renaming it', active: true },
  { id: 'liveAudio', name: 'Live Audio', description: 'Manage live audio sessions, chunks, playback, and status', active: true }
];

export const DEFAULT_ACTIVE_TOOLS = BUILTIN_TOOLS.map((tool) => tool.id);
