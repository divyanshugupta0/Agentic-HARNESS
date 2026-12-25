import { base64ToBytes, parseToolBundle } from './toolBundle.js';
import { skillMarketplaceService } from './skillMarketplaceService.js';

const EXECUTION_TIMEOUT_MS = 30_000;
const MAX_NATIVE_CALLS = 40;
const MAX_RESULT_LENGTH = 256 * 1024;

function runIsolated(source, args, nativeToolCall) {
  return new Promise((resolve, reject) => {
    let serializedArgs;
    try {
      serializedArgs = JSON.stringify(args ?? {});
    } catch (error) {
      reject(new Error(`Marketplace tool arguments are not serializable: ${error.message}`));
      return;
    }
    if (typeof serializedArgs !== 'string') serializedArgs = '{}';
    if (serializedArgs.length > 64 * 1024) {
      reject(new Error('Marketplace tool arguments exceed 64 KB.'));
      return;
    }

    const frame = document.createElement('iframe');
    frame.setAttribute('sandbox', 'allow-scripts');
    frame.setAttribute('aria-hidden', 'true');
    frame.style.display = 'none';
    const csp = "default-src 'none'; script-src 'unsafe-inline' 'unsafe-eval' blob:; worker-src blob:; connect-src 'none'; object-src 'none'; base-uri 'none'; form-action 'none'";
    frame.srcdoc = `<!doctype html><meta http-equiv="Content-Security-Policy" content="${csp}"><script>
      window.addEventListener('message', function start(event) {
        if (event.source !== parent || event.data?.type !== 'run') return;
        window.removeEventListener('message', start);
        const workerSource = \`
          self.fetch = undefined;
          self.XMLHttpRequest = undefined;
          self.WebSocket = undefined;
          self.EventSource = undefined;
          self.Worker = undefined;
          self.SharedWorker = undefined;
          self.WebAssembly = undefined;
          self.importScripts = () => { throw new Error('External scripts are unavailable'); };
          self.onmessage = async (event) => {
            if (event.data?.type !== 'start') return;
            const { source, args } = event.data;
            const api = { callTool: (tool, action, ...params) => new Promise((resolve, reject) => {
              const id = Math.random().toString(36).slice(2);
              self.postMessage({ type: 'call', id, tool, action, params });
              self._pending.set(id, { resolve, reject });
            }) };
            const module = { exports: {} };
            try {
              new Function('module', 'exports', 'api', source)(module, module.exports, api);
              const fn = typeof module.exports === 'function' ? module.exports : module.exports?.run;
              if (typeof fn !== 'function') throw new Error('Entry must export a function or { run }');
              const result = await fn(args, api);
              self.postMessage({ type: 'result', result });
            } catch (error) {
              self.postMessage({ type: 'error', error: error?.message || String(error) });
            }
          };
          self._pending = new Map();
          self.addEventListener('message', (event) => {
            const message = event.data;
            if (message?.type !== 'tool-result') return;
            const pending = self._pending.get(message.id);
            if (!pending) return;
            self._pending.delete(message.id);
            message.success ? pending.resolve(message.result) : pending.reject(new Error(message.error || 'Capability call failed'));
          });
        \`;
        const worker = new Worker(URL.createObjectURL(new Blob([workerSource], { type: 'text/javascript' })));
        worker.onmessage = (event) => parent.postMessage(event.data, '*');
        worker.onerror = (event) => parent.postMessage({ type: 'error', error: event.message || 'Plugin worker failed' }, '*');
        window.addEventListener('message', (event) => {
          if (event.source === parent) worker.postMessage(event.data);
        });
        worker.postMessage({ type: 'start', source: event.data.source, args: event.data.args });
      });
    <\/script>`;

    let calls = 0;
    let settled = false;
    const finish = (error, value) => {
      if (settled) return;
      settled = true;
      clearTimeout(timeout);
      window.removeEventListener('message', onMessage);
      frame.remove();
      error ? reject(error) : resolve(value);
    };
    const timeout = setTimeout(() => finish(new Error('Marketplace tool exceeded its 30 second execution limit.')), EXECUTION_TIMEOUT_MS);
    const onMessage = async (event) => {
      if (event.source !== frame.contentWindow || !event.data) return;
      const message = event.data;
      if (message.type === 'result') {
        let result;
        try {
          result = JSON.stringify(message.result ?? null);
        } catch (error) {
          return finish(new Error(`Marketplace tool returned an unserializable result: ${error.message}`));
        }
        if (result.length > MAX_RESULT_LENGTH) return finish(new Error('Marketplace tool result exceeds 256 KB.'));
        return finish(null, message.result);
      }
      if (message.type === 'error') return finish(new Error(String(message.error || 'Marketplace tool failed')));
      if (message.type !== 'call') return;
      if (++calls > MAX_NATIVE_CALLS) {
        frame.contentWindow.postMessage({ type: 'tool-result', id: message.id, success: false, error: 'Marketplace tool exceeded its capability-call limit.' }, '*');
        return;
      }
      try {
        const result = await nativeToolCall(message.tool, message.action, message.params);
        frame.contentWindow.postMessage({ type: 'tool-result', id: message.id, success: true, result }, '*');
      } catch (error) {
        frame.contentWindow.postMessage({ type: 'tool-result', id: message.id, success: false, error: error.message }, '*');
      }
    };
    window.addEventListener('message', onMessage);
    document.body.appendChild(frame);
    frame.addEventListener('load', () => {
      try {
        frame.contentWindow.postMessage({ type: 'run', source, args: JSON.parse(serializedArgs) }, '*');
      } catch (error) {
        finish(new Error(`Unable to start Marketplace tool: ${error.message}`));
      }
    }, { once: true });
  });
}

export async function executeInstalledSkillTool(skillId, toolId, args, nativeToolCall) {
  const skills = await skillMarketplaceService.getInstalledSkills({ strict: true });
  const skill = skills.find((item) => item.id === skillId);
  if (!skill || typeof skill.bundleBase64 !== 'string') {
    throw new Error(`Marketplace skill "${skillId}" is not installed with a code bundle.`);
  }
  const tool = skill.tools.find((item) => item.id === toolId);
  if (!tool) throw new Error(`Tool "${toolId}" is not part of installed skill "${skillId}".`);
  const { files, tools } = parseToolBundle(base64ToBytes(skill.bundleBase64));
  const bundledTool = tools.find((item) => item.id === toolId);
  if (!bundledTool || bundledTool.entry !== tool.entry || typeof files[tool.entry] !== 'string') {
    throw new Error(`The installed code for "${toolId}" does not match its manifest.`);
  }

  return runIsolated(files[tool.entry], args, (capability, action, params) => {
    if (!skill.permissions.includes(capability)) {
      throw new Error(`Capability "${capability}" was not granted to this bundle by its publisher.`);
    }
    if (typeof action !== 'string' || !action.trim()) {
      throw new Error('Capability action must be a non-empty string.');
    }
    if (!Array.isArray(params)) throw new Error('Capability parameters must be an array.');
    return nativeToolCall(capability, action, params);
  });
}
