/**
 * Agentic Harness - MCP Browser Integration Tools
 * Real Chrome DevTools Protocol (CDP) backed implementations for:
 * 1. Browser MCP (nicholasoxford/browsermcp)
 * 2. Chrome DevTools MCP (ChromeDevTools/chrome-devtools-mcp)
 * 3. Playwright MCP (microsoft/playwright-mcp)
 */

const { CdpBrowserSession } = require('./cdpClient');

const session = new CdpBrowserSession();

const DEVICE_PRESETS = {
  'Desktop HD': { width: 1920, height: 1080, deviceScaleFactor: 1, mobile: false },
  'iPhone 15': { width: 393, height: 852, deviceScaleFactor: 3, mobile: true },
  'Pixel 8': { width: 412, height: 915, deviceScaleFactor: 2.6, mobile: true },
  'iPad Pro': { width: 1024, height: 1366, deviceScaleFactor: 2, mobile: true }
};

// --- 1. Browser MCP (nicholasoxford/browsermcp) ---
const browserMcp = {
  name: 'browser-mcp',
  sourceRepo: 'https://github.com/nicholasoxford/browsermcp',

  async navigate(arg) {
    const url = typeof arg === 'string' ? arg : arg?.url;
    return await session.navigate(url);
  },

  async click(arg) {
    const selector = typeof arg === 'string' ? arg : arg?.selector;
    return await session.click(selector);
  },

  async type(arg, textArg) {
    const selector = typeof arg === 'string' ? arg : arg?.selector;
    const text = typeof arg === 'string' ? textArg : arg?.text;
    return await session.type(selector, text);
  },

  async screenshot(arg = {}) {
    const outputPath = typeof arg === 'string' ? arg : arg?.path;
    return await session.screenshot(outputPath);
  },

  async getDom(arg = {}) {
    return await session.getDom(arg || {});
  },

  async evaluate(arg) {
    const script = typeof arg === 'string' ? arg : arg?.script;
    const value = await session.evaluate(script);
    return { success: true, value };
  },

  async close() {
    return await session.close();
  }
};

// --- 2. Chrome DevTools MCP (ChromeDevTools/chrome-devtools-mcp) ---
const chromeDevToolsMcp = {
  name: 'chrome-devtools-mcp',
  sourceRepo: 'https://github.com/ChromeDevTools/chrome-devtools-mcp',

  async inspectNetwork(options = {}) {
    return await session.inspectNetwork(options || {});
  },

  async captureConsoleLogs(options = {}) {
    return await session.captureConsoleLogs(options || {});
  },

  async inspectPerformance() {
    return await session.inspectPerformance();
  },

  async emulateDevice(arg = {}) {
    const device = typeof arg === 'string' ? arg : (arg?.device || 'Desktop HD');
    const preset = DEVICE_PRESETS[device] || {};
    return await session.emulateDevice({
      device,
      width: arg?.width || preset.width || 1280,
      height: arg?.height || preset.height || 800,
      deviceScaleFactor: arg?.deviceScaleFactor || preset.deviceScaleFactor || 1,
      mobile: arg?.mobile !== undefined ? arg.mobile : Boolean(preset.mobile)
    });
  },

  async evaluate(arg) {
    const script = typeof arg === 'string' ? arg : arg?.script;
    const value = await session.evaluate(script);
    return { success: true, value };
  }
};

// --- 3. Playwright MCP (microsoft/playwright-mcp) ---
const playwrightMcp = {
  name: 'playwright-mcp',
  sourceRepo: 'https://github.com/microsoft/playwright-mcp',

  async pageGoto(arg) {
    const url = typeof arg === 'string' ? arg : arg?.url;
    return await session.navigate(url);
  },

  async pageClick(arg) {
    const selector = typeof arg === 'string' ? arg : arg?.selector;
    return await session.click(selector);
  },

  async pageFill(arg, valArg) {
    const selector = typeof arg === 'string' ? arg : arg?.selector;
    const value = typeof arg === 'string' ? valArg : arg?.value;
    return await session.type(selector, value);
  },

  async pageScreenshot(arg = {}) {
    const outPath = typeof arg === 'string' ? arg : arg?.path;
    return await session.screenshot(outPath);
  },

  async pageEvaluate(arg) {
    const script = typeof arg === 'string' ? arg : arg?.script;
    return await session.evaluate(script);
  }
};

module.exports = {
  browserMcp,
  chromeDevToolsMcp,
  playwrightMcp,
  cdpSession: session
};
