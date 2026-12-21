/**
 * Agentic Harness - Playwright Browser Tool
 * Inspired by Microsoft Playwright (https://github.com/microsoft/playwright)
 * Provides programmatic web browser navigation, interaction, clicking, typing,
 * and page evaluation (supporting installed Playwright or native Edge/Chromium).
 */

const { spawn, execSync } = require('child_process');
const path = require('path');
const os = require('os');
const fs = require('fs');

const { CdpBrowserSession } = require('./cdpClient');

// Attempt to load official playwright if installed
let pw = null;
try {
  pw = require('playwright');
} catch (_) {
  try {
    pw = require('playwright-core');
  } catch (__) {}
}

class PlaywrightBrowserSession {
  constructor() {
    this.browser = null;
    this.context = null;
    this.page = null;
    this.cdp = null;
    this.activeUrl = 'about:blank';
    this.history = [];
  }

  _getCdp() {
    if (!this.cdp) this.cdp = new CdpBrowserSession();
    return this.cdp;
  }

  async launch(options = { headless: true }) {
    if (pw) {
      this.browser = await pw.chromium.launch({ headless: options.headless !== false });
      this.context = await this.browser.newContext();
      this.page = await this.context.newPage();
      return { success: true, mode: 'playwright-native' };
    }

    await this._getCdp().ensureConnected({ headless: options.headless !== false });
    return { success: true, mode: 'cdp-chromium-bridge' };
  }

  /**
   * Navigate to a URL
   * @param {string} url
   */
  async navigate(url) {
    if (!/^(?:https?|file|about|data):/i.test(String(url || ''))) {
      url = `https://${url}`;
    }

    this.activeUrl = url;
    this.history.push({ url, timestamp: new Date().toISOString() });

    if (this.page) {
      await this.page.goto(url, { waitUntil: 'domcontentloaded', timeout: 30000 });
      const title = await this.page.title();
      return { success: true, url, title };
    }

    const res = await this._getCdp().navigate(url);
    this.activeUrl = res.url || url;
    return res;
  }

  /**
   * Click an element matching a CSS or text selector
   * @param {string} selector
   */
  async click(selector) {
    if (this.page) {
      await this.page.click(selector);
      return { success: true, action: 'click', selector };
    }
    return await this._getCdp().click(selector);
  }

  /**
   * Type text into an input element
   * @param {string} selector
   * @param {string} text
   */
  async type(selector, text) {
    if (this.page) {
      await this.page.fill(selector, text);
      return { success: true, action: 'type', selector, length: text.length };
    }
    return await this._getCdp().type(selector, text);
  }

  /**
   * Take a screenshot of the active browser page
   * @param {string} [outputPath]
   */
  async screenshot(outputPath = null) {
    const targetPath = outputPath || path.join(os.tmpdir(), `playwright_${Date.now()}.png`);
    if (this.page) {
      await this.page.screenshot({ path: targetPath, fullPage: true });
      return { success: true, path: path.resolve(targetPath) };
    }
    return await this._getCdp().screenshot(targetPath);
  }

  /**
   * Get page text content
   */
  async getContent() {
    if (this.page) {
      return await this.page.content();
    }
    const dom = await this._getCdp().getDom({ previewLength: 1000000 });
    return dom.preview || '';
  }

  /**
   * Evaluate a JavaScript expression inside the browser page context
   * @param {string} script
   */
  async evaluate(script) {
    if (this.page) {
      return await this.page.evaluate(script);
    }
    return await this._getCdp().evaluate(script);
  }

  /**
   * Close the browser
   */
  async close() {
    if (this.browser) {
      await this.browser.close();
      this.browser = null;
      this.page = null;
      this.context = null;
    }
    if (this.cdp) {
      await this.cdp.close();
      this.cdp = null;
    }
    return { success: true, status: 'closed' };
  }
}

// Default session instance
const defaultSession = new PlaywrightBrowserSession();

module.exports = {
  PlaywrightBrowserSession,
  // Convenience functions
  navigate: (url) => defaultSession.navigate(url),
  click: (selector) => defaultSession.click(selector),
  type: (selector, text) => defaultSession.type(selector, text),
  screenshot: (path) => defaultSession.screenshot(path),
  getContent: () => defaultSession.getContent(),
  evaluate: (script) => defaultSession.evaluate(script),
  close: () => defaultSession.close(),
  sourceRepo: 'https://github.com/microsoft/playwright'
};

