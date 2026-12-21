/**
 * Agentic Harness - Zero-Dependency Chrome DevTools Protocol (CDP) Client
 * Drives real Chrome / Edge over WebSocket for Browser MCP & Chrome DevTools MCP.
 */

const { spawn } = require('child_process');
const fs = require('fs');
const net = require('net');
const os = require('os');
const path = require('path');

const CHROME_CANDIDATES = [
  process.env.CHROME_PATH,
  'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
  'C:\\Program Files (x86)\\Google\\Chrome\\Application\\chrome.exe',
  'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe',
  'C:\\Program Files\\Microsoft\\Edge\\Application\\msedge.exe',
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  '/usr/bin/google-chrome',
  '/usr/bin/chromium',
  '/usr/bin/chromium-browser'
].filter(Boolean);

function findBrowserBinary() {
  for (const candidate of CHROME_CANDIDATES) {
    if (fs.existsSync(candidate)) return candidate;
  }
  return null;
}

function getFreePort() {
  return new Promise((resolve, reject) => {
    const srv = net.createServer();
    srv.unref();
    srv.on('error', reject);
    srv.listen(0, '127.0.0.1', () => {
      const port = srv.address().port;
      srv.close(() => resolve(port));
    });
  });
}

class CdpBrowserSession {
  constructor() {
    this.proc = null;
    this.ws = null;
    this.port = null;
    this.userDataDir = null;
    this.nextId = 1;
    this.pending = new Map();
    this.listeners = new Map();
    this.activeUrl = 'about:blank';
    this.networkLogs = [];
    this.consoleLogs = [];
    this.connecting = null;
  }

  isConnected() {
    return Boolean(this.ws && this.ws.readyState === 1);
  }

  async ensureConnected({ headless = false } = {}) {
    if (this.isConnected()) return;
    if (this.connecting) return this.connecting;

    this.connecting = (async () => {
      const binary = findBrowserBinary();
      if (!binary) {
        throw new Error('No Chrome or Edge binary found. Set CHROME_PATH or install Chrome/Edge.');
      }

      this.port = await getFreePort();
      this.userDataDir = fs.mkdtempSync(path.join(os.tmpdir(), 'ag_cdp_'));

      const args = [
        `--remote-debugging-port=${this.port}`,
        `--user-data-dir=${this.userDataDir}`,
        '--no-first-run',
        '--no-default-browser-check',
        '--disable-background-networking',
        '--disable-gpu'
      ];
      if (headless !== false) {
        args.push('--headless=new');
      }
      args.push('about:blank');

      this.proc = spawn(binary, args, {
        stdio: 'ignore',
        windowsHide: true
      });
      this.proc.once('exit', () => {
        this._cleanupConnection();
      });

      const wsUrl = await this._waitForPageTarget(this.port, 12000);
      await this._connectWebSocket(wsUrl);
      await Promise.all([
        this.send('Page.enable'),
        this.send('Runtime.enable'),
        this.send('DOM.enable'),
        this.send('Network.enable'),
        this.send('Performance.enable'),
        this.send('Log.enable')
      ]);
    })();

    try {
      await this.connecting;
    } finally {
      this.connecting = null;
    }
  }

  async _waitForPageTarget(port, timeoutMs) {
    const deadline = Date.now() + timeoutMs;
    while (Date.now() < deadline) {
      try {
        const res = await fetch(`http://127.0.0.1:${port}/json/list`);
        if (res.ok) {
          const targets = await res.json();
          const page = targets.find((t) => t.type === 'page' && t.webSocketDebuggerUrl);
          if (page) return page.webSocketDebuggerUrl;
        }
      } catch (_) {}
      await new Promise((r) => setTimeout(r, 150));
    }
    throw new Error('Timed out waiting for Chrome DevTools target');
  }

  _connectWebSocket(wsUrl) {
    return new Promise((resolve, reject) => {
      const ws = new WebSocket(wsUrl);
      this.ws = ws;
      const onOpen = () => {
        ws.removeEventListener('error', onErr);
        resolve();
      };
      const onErr = (err) => {
        ws.removeEventListener('open', onOpen);
        reject(new Error(err?.message || 'CDP WebSocket connection failed'));
      };
      ws.addEventListener('open', onOpen, { once: true });
      ws.addEventListener('error', onErr, { once: true });
      ws.addEventListener('message', (event) => this._handleMessage(event.data));
      ws.addEventListener('close', () => this._cleanupConnection());
    });
  }

  _handleMessage(raw) {
    let msg;
    try {
      msg = JSON.parse(typeof raw === 'string' ? raw : raw.toString());
    } catch (_) {
      return;
    }

    if (msg.id && this.pending.has(msg.id)) {
      const { resolve, reject, timer } = this.pending.get(msg.id);
      this.pending.delete(msg.id);
      clearTimeout(timer);
      if (msg.error) reject(new Error(msg.error.message || JSON.stringify(msg.error)));
      else resolve(msg.result || {});
      return;
    }

    if (msg.method) {
      this._recordEvent(msg.method, msg.params || {});
      const set = this.listeners.get(msg.method);
      if (set) {
        for (const fn of set) {
          try { fn(msg.params || {}); } catch (_) {}
        }
      }
    }
  }

  _recordEvent(method, params) {
    if (method === 'Network.requestWillBeSent') {
      this.networkLogs.push({
        type: 'request',
        requestId: params.requestId,
        url: params.request?.url,
        method: params.request?.method,
        resourceType: params.type,
        timestamp: new Date().toISOString()
      });
      if (this.networkLogs.length > 200) this.networkLogs.shift();
    } else if (method === 'Network.responseReceived') {
      this.networkLogs.push({
        type: 'response',
        requestId: params.requestId,
        url: params.response?.url,
        status: params.response?.status,
        mimeType: params.response?.mimeType,
        timestamp: new Date().toISOString()
      });
      if (this.networkLogs.length > 200) this.networkLogs.shift();
    } else if (method === 'Network.loadingFailed') {
      this.networkLogs.push({
        type: 'failed',
        requestId: params.requestId,
        errorText: params.errorText,
        timestamp: new Date().toISOString()
      });
      if (this.networkLogs.length > 200) this.networkLogs.shift();
    } else if (method === 'Runtime.consoleAPICalled') {
      const text = (params.args || [])
        .map((a) => (a.value !== undefined ? String(a.value) : a.description || a.type))
        .join(' ');
      this.consoleLogs.push({
        type: params.type || 'log',
        message: text,
        timestamp: new Date().toISOString()
      });
      if (this.consoleLogs.length > 200) this.consoleLogs.shift();
    } else if (method === 'Runtime.exceptionThrown') {
      const ex = params.exceptionDetails;
      this.consoleLogs.push({
        type: 'error',
        message: ex?.exception?.description || ex?.text || 'Uncaught exception',
        timestamp: new Date().toISOString()
      });
      if (this.consoleLogs.length > 200) this.consoleLogs.shift();
    } else if (method === 'Log.entryAdded') {
      const entry = params.entry || {};
      this.consoleLogs.push({
        type: entry.level || 'info',
        source: entry.source,
        message: entry.text || '',
        timestamp: new Date().toISOString()
      });
      if (this.consoleLogs.length > 200) this.consoleLogs.shift();
    }
  }

  send(method, params = {}, timeoutMs = 20000) {
    if (!this.isConnected()) {
      return Promise.reject(new Error('CDP WebSocket is not connected'));
    }
    const id = this.nextId++;
    return new Promise((resolve, reject) => {
      const timer = setTimeout(() => {
        if (this.pending.has(id)) {
          this.pending.delete(id);
          reject(new Error(`CDP timeout: ${method}`));
        }
      }, timeoutMs);
      this.pending.set(id, { resolve, reject, timer });
      this.ws.send(JSON.stringify({ id, method, params }));
    });
  }

  waitForEvent(method, timeoutMs = 15000) {
    return new Promise((resolve) => {
      const set = this.listeners.get(method) || new Set();
      this.listeners.set(method, set);
      let done = false;
      const timer = setTimeout(() => {
        if (done) return;
        done = true;
        set.delete(handler);
        resolve(null);
      }, timeoutMs);
      const handler = (params) => {
        if (done) return;
        done = true;
        clearTimeout(timer);
        set.delete(handler);
        resolve(params);
      };
      set.add(handler);
    });
  }

  async navigate(url) {
    let target = String(url || '').trim();
    if (!/^(?:https?|file|about|data):/i.test(target)) {
      target = `https://${target}`;
    }
    await this.ensureConnected();
    const loadWait = this.waitForEvent('Page.loadEventFired', 15000);
    const nav = await this.send('Page.navigate', { url: target });
    if (nav.errorText) {
      return { success: false, url: target, error: nav.errorText };
    }
    await loadWait;
    const info = await this.evaluate('({ url: location.href, title: document.title })');
    this.activeUrl = info?.url || target;
    return { success: true, url: this.activeUrl, title: info?.title || '' };
  }

  async evaluate(expression) {
    await this.ensureConnected();
    const res = await this.send('Runtime.evaluate', {
      expression: String(expression),
      awaitPromise: true,
      returnByValue: true
    });
    if (res.exceptionDetails) {
      throw new Error(res.exceptionDetails.exception?.description || res.exceptionDetails.text || 'Evaluation failed');
    }
    return res.result?.value;
  }

  async findSelectorByText(description) {
    const expression = String.raw`(() => {
      const normalize = (value) => String(value || '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
      const words = normalize(${JSON.stringify(String(description || ''))})
        .split(' ')
        .filter((word) => word && !['the', 'a', 'an', 'button', 'link', 'field', 'box', 'input', 'element'].includes(word));
      const query = words.join(' ');
      if (!query) return null;

      const candidates = Array.from(document.querySelectorAll(
        'button, a, [role="button"], input, textarea, select, [contenteditable="true"]'
      ));
      let best = null;
      for (const element of candidates) {
        const rect = element.getBoundingClientRect();
        const style = window.getComputedStyle(element);
        if (!rect.width || !rect.height || style.display === 'none' || style.visibility === 'hidden') continue;
        const labels = [
          element.innerText,
          element.textContent,
          element.getAttribute('aria-label'),
          element.getAttribute('title'),
          element.getAttribute('placeholder'),
          element.getAttribute('name'),
          element.value
        ].map(normalize).filter(Boolean);
        let score = 0;
        for (const label of labels) {
          if (label === query) score = Math.max(score, 100);
          else if (label.includes(query)) score = Math.max(score, 80);
          else if (words.every((word) => label.includes(word))) score = Math.max(score, 60);
        }
        if (score > (best?.score || 0)) best = { element, score };
      }
      if (!best || best.score < 60) return null;

      const unique = (selector) => {
        try { return document.querySelectorAll(selector).length === 1; }
        catch (_) { return false; }
      };
      const element = best.element;
      if (element.id) {
        const id = window.CSS?.escape
          ? window.CSS.escape(element.id)
          : element.id.replace(/[^a-zA-Z0-9_-]/g, (char) => String.fromCharCode(92) + char);
        const selector = '#' + id;
        if (unique(selector)) return selector;
      }
      for (const attribute of ['data-testid', 'aria-label', 'name', 'placeholder', 'title']) {
        const value = element.getAttribute(attribute);
        if (!value) continue;
        const selector = '[' + attribute + '=' + JSON.stringify(value) + ']';
        if (unique(selector)) return selector;
      }

      const parts = [];
      for (let node = element; node && node.nodeType === 1; node = node.parentElement) {
        let part = node.localName;
        if (node.parentElement) {
          const siblings = Array.from(node.parentElement.children).filter((sibling) => sibling.localName === node.localName);
          if (siblings.length > 1) part += ':nth-of-type(' + (siblings.indexOf(node) + 1) + ')';
        }
        parts.unshift(part);
        const selector = parts.join(' > ');
        if (unique(selector)) return selector;
      }
      return null;
    })()`;
    return await this.evaluate(expression);
  }

  async waitForSelector(selector, timeoutMs = 10000) {
    const deadline = Date.now() + timeoutMs;
    while (Date.now() < deadline) {
      const found = await this.evaluate(
        `(() => { try { return Boolean(document.querySelector(${JSON.stringify(String(selector || ''))})); } catch (_) { return false; } })()`
      );
      if (found) return true;
      await new Promise((resolve) => setTimeout(resolve, 150));
    }
    return false;
  }

  async click(selector) {
    await this.ensureConnected();
    const rect = await this.evaluate(`(() => {
      const el = document.querySelector(${JSON.stringify(String(selector || ''))});
      if (!el) return null;
      el.scrollIntoView({ block: 'center', inline: 'center' });
      const r = el.getBoundingClientRect();
      return { x: r.left + r.width / 2, y: r.top + r.height / 2, tag: el.tagName };
    })()`);
    if (!rect) {
      return { success: false, action: 'click', selector, error: `Element not found: ${selector}` };
    }
    await this.send('Input.dispatchMouseEvent', { type: 'mouseMoved', x: rect.x, y: rect.y });
    await this.send('Input.dispatchMouseEvent', { type: 'mousePressed', x: rect.x, y: rect.y, button: 'left', clickCount: 1 });
    await this.send('Input.dispatchMouseEvent', { type: 'mouseReleased', x: rect.x, y: rect.y, button: 'left', clickCount: 1 });
    return { success: true, action: 'click', selector, tag: rect.tag };
  }

  async type(selector, text) {
    await this.ensureConnected();
    const found = await this.evaluate(`(() => {
      const el = document.querySelector(${JSON.stringify(String(selector || ''))});
      if (!el) return false;
      el.focus();
      if ('value' in el) el.value = '';
      return true;
    })()`);
    if (!found) {
      return { success: false, action: 'type', selector, error: `Element not found: ${selector}` };
    }
    const str = String(text ?? '');
    await this.send('Input.insertText', { text: str });
    await this.evaluate(`(() => {
      const el = document.querySelector(${JSON.stringify(String(selector || ''))});
      if (el) {
        el.dispatchEvent(new Event('input', { bubbles: true }));
        el.dispatchEvent(new Event('change', { bubbles: true }));
      }
    })()`);
    return { success: true, action: 'type', selector, length: str.length };
  }

  async screenshot(outputPath = null) {
    await this.ensureConnected();
    const targetPath = outputPath || path.join(os.tmpdir(), `cdp_${Date.now()}.png`);
    const res = await this.send('Page.captureScreenshot', { format: 'png' });
    const buf = Buffer.from(res.data || '', 'base64');
    fs.mkdirSync(path.dirname(path.resolve(targetPath)), { recursive: true });
    fs.writeFileSync(targetPath, buf);
    return { success: true, path: path.resolve(targetPath), bytes: buf.length };
  }

  async getDom({ previewLength = 4000 } = {}) {
    await this.ensureConnected();
    const data = await this.evaluate('({ url: location.href, title: document.title, html: document.documentElement.outerHTML })');
    const html = data?.html || '';
    this.activeUrl = data?.url || this.activeUrl;
    return {
      success: true,
      url: this.activeUrl,
      title: data?.title || '',
      domLength: html.length,
      preview: html.slice(0, previewLength)
    };
  }

  async inspectNetwork({ limit = 50, filter = '' } = {}) {
    await this.ensureConnected();
    let entries = this.networkLogs;
    if (filter) {
      const f = String(filter).toLowerCase();
      entries = entries.filter((e) => String(e.url || '').toLowerCase().includes(f));
    }
    const sliced = entries.slice(-Math.max(1, Math.min(200, Number(limit) || 50)));
    return {
      success: true,
      activeUrl: this.activeUrl,
      totalRecorded: this.networkLogs.length,
      entries: sliced
    };
  }

  async captureConsoleLogs({ limit = 50, level = '' } = {}) {
    await this.ensureConnected();
    let entries = this.consoleLogs;
    if (level) {
      const lv = String(level).toLowerCase();
      entries = entries.filter((e) => String(e.type || '').toLowerCase() === lv);
    }
    return {
      success: true,
      activeUrl: this.activeUrl,
      totalRecorded: this.consoleLogs.length,
      logs: entries.slice(-Math.max(1, Math.min(200, Number(limit) || 50)))
    };
  }

  async inspectPerformance() {
    await this.ensureConnected();
    const [{ metrics = [] }, timing] = await Promise.all([
      this.send('Performance.getMetrics'),
      this.evaluate(`(() => {
        const nav = performance.getEntriesByType('navigation')[0];
        return nav ? {
          domContentLoadedMs: Math.round(nav.domContentLoadedEventEnd),
          loadTimeMs: Math.round(nav.loadEventEnd),
          domInteractiveMs: Math.round(nav.domInteractive),
          transferSize: nav.transferSize || 0
        } : null;
      })()`)
    ]);
    const map = {};
    for (const m of metrics) map[m.name] = m.value;
    return {
      success: true,
      url: this.activeUrl,
      navigation: timing,
      cdpMetrics: map
    };
  }

  async emulateDevice({ device = 'Custom', width = 1280, height = 800, deviceScaleFactor = 1, mobile = false } = {}) {
    await this.ensureConnected();
    await this.send('Emulation.setDeviceMetricsOverride', {
      width: Number(width) || 1280,
      height: Number(height) || 800,
      deviceScaleFactor: Number(deviceScaleFactor) || 1,
      mobile: Boolean(mobile)
    });
    return {
      success: true,
      emulatedDevice: device,
      viewport: { width: Number(width) || 1280, height: Number(height) || 800 },
      mobile: Boolean(mobile)
    };
  }

  _cleanupConnection() {
    for (const { reject, timer } of this.pending.values()) {
      clearTimeout(timer);
      reject(new Error('CDP session closed'));
    }
    this.pending.clear();
    this.ws = null;
  }

  async close() {
    try {
      if (this.ws) this.ws.close();
    } catch (_) {}
    this._cleanupConnection();
    if (this.proc) {
      try { this.proc.kill(); } catch (_) {}
      this.proc = null;
    }
    if (this.userDataDir) {
      try { fs.rmSync(this.userDataDir, { recursive: true, force: true }); } catch (_) {}
      this.userDataDir = null;
    }
    return { success: true };
  }
}

module.exports = { CdpBrowserSession };

