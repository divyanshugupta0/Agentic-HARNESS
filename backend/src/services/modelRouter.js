/**
 * Model Request Router
 * Routes chat completion requests strictly to the target provider's endpoint
 * using only that provider's credentials.
 */

const zlib = require('node:zlib');

const OPENAI_COMPATIBLE_TYPES = new Set(['openai', 'deepseek', 'openrouter', 'groq', 'nvidia', 'custom']);

function extractPdfTextFromBase64(b64) {
  try {
    const raw = Buffer.from(b64, 'base64').toString('latin1');
    const chunks = [];
    const streamRegex = /stream\r?\n([\s\S]*?)\r?\nendstream/g;
    let match;

    while ((match = streamRegex.exec(raw)) !== null) {
      let textBlock = match[1];
      try {
        textBlock = zlib.inflateSync(Buffer.from(match[1], 'latin1')).toString('latin1');
      } catch (_) {}

      const tjMatches = textBlock.match(/\(([^()]*)\)\s*Tj|\[([\s\S]*?)\]\s*TJ/g);
      if (tjMatches) {
        for (const item of tjMatches) {
          const inner = item.match(/\(([^()]*)\)/g);
          if (inner) {
            chunks.push(inner.map((s) => s.slice(1, -1).replace(/\\([()\\])/g, '$1')).join(''));
          }
        }
      }
    }
    return chunks.join(' ').replace(/\s+/g, ' ').trim().slice(0, 24000);
  } catch (_) {
    return '';
  }
}

function formatTextFilesContext(files) {
  if (!Array.isArray(files) || files.length === 0) return '';
  const sections = [];
  for (const f of files) {
    if (!f || !f.name) continue;
    if (f.content) {
      sections.push(`[Attached File: ${f.name}]\n${String(f.content).slice(0, 24000)}`);
    } else if (f.data && (f.mimeType === 'application/pdf' || f.name.toLowerCase().endsWith('.pdf'))) {
      const extracted = extractPdfTextFromBase64(f.data);
      sections.push(
        extracted
          ? `[Attached PDF: ${f.name}]\n${extracted}`
          : `[Attached PDF: ${f.name}] (Binary PDF attached; text extraction unavailable for this encoding.)`
      );
    }
  }
  return sections.join('\n\n');
}

const DEFAULT_BASE_URLS = {
  anthropic: 'https://api.anthropic.com/v1',
  openai: 'https://api.openai.com/v1',
  deepseek: 'https://api.deepseek.com/v1',
  gemini: 'https://generativelanguage.googleapis.com/v1beta',
  ollama: 'http://localhost:11434',
  openrouter: 'https://openrouter.ai/api/v1',
  groq: 'https://api.groq.com/openai/v1',
  nvidia: 'https://integrate.api.nvidia.com/v1'
};

function normalizeBaseUrl(baseURL, type) {
  const raw = (baseURL || DEFAULT_BASE_URLS[type] || '').trim();
  if (!raw) {
    throw new Error(`Missing base endpoint URL for provider "${type}"`);
  }
  let parsed;
  try {
    parsed = new URL(raw);
  } catch {
    throw new Error(`Invalid base endpoint URL for provider "${type}"`);
  }
  if (!['http:', 'https:'].includes(parsed.protocol)) {
    throw new Error('Provider base URL must use http or https');
  }
  return raw.replace(/\/+$/, '');
}

function buildTargetRequest({ provider, model, messages, audio, images, files }) {
  if (!provider || typeof provider !== 'object') {
    throw new Error('Provider configuration is required');
  }
  const type = String(provider.type || '').trim().toLowerCase();
  if (!type) {
    throw new Error('Provider type is required');
  }
  const modelId = String(model || '').trim();
  if (!modelId) {
    throw new Error('Model ID is required');
  }
  if (!Array.isArray(messages) || messages.length === 0) {
    throw new Error('At least one message is required');
  }

  const apiKey = typeof provider.apiKey === 'string' ? provider.apiKey.trim() : '';
  const requiresKey = type !== 'ollama' && type !== 'custom';
  if (requiresKey && !apiKey) {
    throw new Error(`API key is required for provider "${type}"`);
  }

  const base = normalizeBaseUrl(provider.baseURL, type);
  const validImages = Array.isArray(images) ? images.filter((img) => img && (img.data || img.dataUrl)) : [];
  const validFiles = Array.isArray(files) ? files.filter((f) => f && f.name) : [];

  if (type === 'gemini') {
    const contents = messages
      .filter((m) => m.role !== 'system')
      .map((m, idx, arr) => {
        const parts = [{ text: String(m.content || '') }];
        const isLastUser = idx === arr.length - 1 && m.role !== 'assistant';
        if (isLastUser && audio?.data) {
          parts.push({
            inlineData: {
              mimeType: audio.mimeType || 'audio/webm',
              data: audio.data
            }
          });
        }
        if (isLastUser && validImages.length > 0) {
          for (const img of validImages) {
            if (img.data) {
              parts.push({
                inlineData: {
                  mimeType: img.mimeType || 'image/png',
                  data: img.data
                }
              });
            }
          }
        }
        if (isLastUser && validFiles.length > 0) {
          for (const f of validFiles) {
            if (f.data && (f.mimeType === 'application/pdf' || f.name.toLowerCase().endsWith('.pdf'))) {
              parts.push({
                inlineData: {
                  mimeType: 'application/pdf',
                  data: f.data
                }
              });
            } else if (f.content) {
              parts.push({ text: `\n\n[Attached File: ${f.name}]\n${String(f.content).slice(0, 24000)}` });
            }
          }
        }
        return {
          role: m.role === 'assistant' ? 'model' : 'user',
          parts
        };
      });
    const systemMsg = messages.find((m) => m.role === 'system');
    const body = { contents };
    if (systemMsg?.content) {
      body.systemInstruction = { parts: [{ text: String(systemMsg.content) }] };
    }

    const headers = { 'Content-Type': 'application/json' };
    if (apiKey) headers['x-goog-api-key'] = apiKey;

    return {
      type,
      url: `${base}/models/${encodeURIComponent(modelId)}:generateContent`,
      headers,
      body
    };
  }

  if (type === 'anthropic') {
    const systemMsg = messages.find((m) => m.role === 'system');
    const nonSystem = messages
      .filter((m) => m.role !== 'system')
      .map((m) => ({
        role: m.role === 'assistant' ? 'assistant' : 'user',
        content: String(m.content || '')
      }));
    const body = {
      model: modelId,
      max_tokens: 4096,
      messages: nonSystem
    };
    if (systemMsg?.content) {
      body.system = String(systemMsg.content);
    }

    return {
      type,
      url: `${base}/messages`,
      headers: {
        'Content-Type': 'application/json',
        'x-api-key': apiKey,
        'anthropic-version': '2023-06-01'
      },
      body
    };
  }

  if (type === 'ollama') {
    return {
      type,
      url: `${base}/api/chat`,
      headers: { 'Content-Type': 'application/json' },
      body: {
        model: modelId,
        messages: messages.map((m, idx, arr) => {
          const isLastUser = idx === arr.length - 1 && m.role !== 'assistant';
          const imagesForMessage = isLastUser
            ? validImages
                .map((img) => img.data || img.dataUrl || '')
                .map((data) => data.includes(',') ? data.slice(data.indexOf(',') + 1) : data)
                .filter(Boolean)
            : [];
          return {
            role: m.role,
            content: String(m.content || ''),
            ...(imagesForMessage.length > 0 ? { images: imagesForMessage } : {})
          };
        }),
        stream: false
      }
    };
  }

  if (OPENAI_COMPATIBLE_TYPES.has(type)) {
    const headers = { 'Content-Type': 'application/json' };
    if (apiKey) {
      headers.Authorization = `Bearer ${apiKey}`;
    }
    const completionUrl = base.endsWith('/chat/completions') ? base : `${base}/chat/completions`;
    return {
      type,
      url: completionUrl,
      headers,
      body: {
        model: modelId,
        messages: messages.map((m, idx, arr) => {
          const isLastUser = idx === arr.length - 1 && m.role !== 'assistant';
          const fileContext = isLastUser ? formatTextFilesContext(validFiles) : '';
          const textContent = fileContext
            ? `${String(m.content || '')}\n\n${fileContext}`
            : String(m.content || '');
          if (isLastUser && validImages.length > 0) {
            return {
              role: m.role,
              content: [
                { type: 'text', text: textContent },
                ...validImages.map((img) => ({
                  type: 'image_url',
                  image_url: { url: img.dataUrl || `data:${img.mimeType || 'image/png'};base64,${img.data}` }
                }))
              ]
            };
          }
          return {
            role: m.role,
            content: textContent
          };
        })
      }
    };
  }

  throw new Error(`Unsupported provider type: ${type}`);
}

function extractResponseContent(type, data) {
  if (!data || typeof data !== 'object') return '';
  if (type === 'gemini') {
    const parts = data.candidates?.[0]?.content?.parts;
    return Array.isArray(parts) ? parts.map((p) => p.text || '').join('') : '';
  }
  if (type === 'anthropic') {
    const blocks = data.content;
    return Array.isArray(blocks) ? blocks.map((b) => b.text || '').join('') : '';
  }
  if (type === 'ollama') {
    return data.message?.content || data.response || '';
  }
  const choice = data.choices?.[0];
  const msgContent = choice?.message?.content ?? choice?.delta?.content;
  if (Array.isArray(msgContent)) {
    return msgContent.map((p) => (typeof p === 'string' ? p : p?.text || '')).join('');
  }
  return msgContent || choice?.text || data.output_text || data.generated_text || data.response || data.text || '';
}

async function routeModelRequest({ provider, model, messages, audio }, fetchImpl = fetch) {
  const target = buildTargetRequest({ provider, model, messages, audio });

  const response = await fetchImpl(target.url, {
    method: 'POST',
    headers: target.headers,
    body: JSON.stringify(target.body),
    signal: AbortSignal.timeout(60000)
  });

  const payload = await response.json().catch(() => ({}));
  if (!response.ok) {
    const upstreamMsg =
      payload?.error?.message ||
      payload?.error ||
      payload?.message ||
      `Upstream ${target.type} returned HTTP ${response.status}`;
    const err = new Error(typeof upstreamMsg === 'string' ? upstreamMsg : JSON.stringify(upstreamMsg));
    err.status = response.status;
    throw err;
  }

  return {
    provider: target.type,
    model,
    endpoint: target.url,
    content: extractResponseContent(target.type, payload),
    usage: payload.usage || payload.usageMetadata || null
  };
}

function formatTokenLimit(limit) {
  if (!Number.isFinite(limit) || limit <= 0) return '128k';
  if (limit >= 1000000) return `${Math.round(limit / 1000000)}M`;
  if (limit >= 1000) return `${Math.round(limit / 1000)}k`;
  return String(limit);
}

function buildModelsRequest(provider) {
  if (!provider || typeof provider !== 'object') {
    throw new Error('Provider configuration is required');
  }
  const type = String(provider.type || '').trim().toLowerCase();
  if (!type) {
    throw new Error('Provider type is required');
  }

  const apiKey = typeof provider.apiKey === 'string' ? provider.apiKey.trim() : '';
  const requiresKey = type !== 'ollama' && type !== 'custom';
  if (requiresKey && !apiKey) {
    throw new Error(`API key is required for provider "${type}"`);
  }

  const base = normalizeBaseUrl(provider.baseURL, type);

  if (type === 'gemini') {
    const headers = {};
    if (apiKey) headers['x-goog-api-key'] = apiKey;
    return { type, url: `${base}/models?pageSize=100`, headers };
  }

  if (type === 'anthropic') {
    return {
      type,
      url: `${base}/models`,
      headers: {
        'x-api-key': apiKey,
        'anthropic-version': '2023-06-01'
      }
    };
  }

  if (type === 'ollama') {
    return { type, url: `${base}/api/tags`, headers: {} };
  }

  if (OPENAI_COMPATIBLE_TYPES.has(type)) {
    const headers = {};
    if (apiKey) headers.Authorization = `Bearer ${apiKey}`;
    return { type, url: `${base}/models`, headers };
  }

  throw new Error(`Unsupported provider type: ${type}`);
}

function normalizeFetchedModels(type, providerName, payload) {
  if (!payload || typeof payload !== 'object') return [];

  if (type === 'gemini') {
    const raw = Array.isArray(payload.models) ? payload.models : [];
    return raw
      .filter((m) =>
        Array.isArray(m.supportedGenerationMethods) &&
        (m.supportedGenerationMethods.includes('generateContent') ||
          m.supportedGenerationMethods.includes('bidiGenerateContent'))
      )
      .map((m) => {
        const id = String(m.name || '').replace(/^models\//, '');
        const isLiveOnly =
          !m.supportedGenerationMethods.includes('generateContent') &&
          m.supportedGenerationMethods.includes('bidiGenerateContent');
        return {
          id,
          name: m.displayName || id,
          context: formatTokenLimit(m.inputTokenLimit),
          tag: isLiveOnly
            ? 'Live Audio'
            : id.includes('flash')
            ? 'Fast'
            : id.includes('pro')
            ? 'Pro'
            : 'Gemini',
          provider: providerName
        };
      })
      .filter((m) => m.id)
      .sort((a, b) => b.id.localeCompare(a.id, undefined, { numeric: true }));
  }

  if (type === 'ollama') {
    const raw = Array.isArray(payload.models) ? payload.models : [];
    return raw.map((m) => ({
      id: m.name,
      name: m.name,
      context: m.details?.parameter_size || 'Local',
      tag: 'Ollama',
      provider: providerName
    }));
  }

  const raw = Array.isArray(payload.data) ? payload.data : [];
  return raw
    .map((m) => {
      const id = String(m.id || '');
      const isFreeOpenRouter =
        type === 'openrouter' &&
        (id.endsWith(':free') ||
          (m.pricing && String(m.pricing.prompt) === '0' && String(m.pricing.completion) === '0'));
      return {
        id,
        name: m.display_name || m.name || id,
        context: formatTokenLimit(m.context_length || m.context_window),
        tag: isFreeOpenRouter ? 'Free' : 'Live',
        provider: providerName
      };
    })
    .filter((m) => m.id)
    .sort((a, b) => {
      if (a.tag === 'Free' && b.tag !== 'Free') return -1;
      if (b.tag === 'Free' && a.tag !== 'Free') return 1;
      return a.id.localeCompare(b.id);
    });
}

async function fetchProviderModels({ provider }, fetchImpl = fetch) {
  const target = buildModelsRequest(provider);
  const fetchPage = async (url) => {
    const response = await fetchImpl(url, {
      method: 'GET',
      headers: target.headers,
      signal: AbortSignal.timeout(15000)
    });

    const payload = await response.json().catch(() => ({}));
    if (!response.ok) {
      const upstreamMsg =
        payload?.error?.message ||
        payload?.error ||
        payload?.message ||
        `Failed to fetch models from ${target.type} (HTTP ${response.status})`;
      const err = new Error(typeof upstreamMsg === 'string' ? upstreamMsg : JSON.stringify(upstreamMsg));
      err.status = response.status;
      throw err;
    }
    return payload;
  };

  const payload = await fetchPage(target.url);

  if (target.type === 'gemini' && payload?.nextPageToken) {
    const allModels = Array.isArray(payload.models) ? [...payload.models] : [];
    let pageToken = payload.nextPageToken;
    for (let page = 0; page < 10 && pageToken; page += 1) {
      const sep = target.url.includes('?') ? '&' : '?';
      const nextPayload = await fetchPage(`${target.url}${sep}pageToken=${encodeURIComponent(pageToken)}`);
      if (Array.isArray(nextPayload?.models)) {
        allModels.push(...nextPayload.models);
      }
      pageToken = nextPayload?.nextPageToken || null;
    }
    payload.models = allModels;
  }

  return normalizeFetchedModels(target.type, provider.name || target.type, payload);
}

async function streamModelRequest({ provider, model, messages, onChunk, onThinking, audio, images, files }, fetchImpl = fetch) {
  const target = buildTargetRequest({ provider, model, messages, audio, images, files });
  let streamUrl = target.url;
  const streamBody = { ...target.body };

  if (target.type === 'gemini') {
    streamUrl = `${target.url.replace(':generateContent', ':streamGenerateContent')}?alt=sse`;
  } else {
    streamBody.stream = true;
  }

  const response = await fetchImpl(streamUrl, {
    method: 'POST',
    headers: target.headers,
    body: JSON.stringify(streamBody),
    signal: AbortSignal.timeout(180000)
  });

  if (!response.ok) {
    const payload = await response.json().catch(() => ({}));
    const rawMeta = payload?.error?.metadata?.raw;
    const baseMsg =
      payload?.error?.message ||
      payload?.error ||
      payload?.message ||
      `Upstream ${target.type} returned HTTP ${response.status}`;
    const upstreamMsg =
      typeof baseMsg === 'string' && rawMeta && !baseMsg.includes(String(rawMeta))
        ? `${baseMsg}: ${rawMeta}`
        : baseMsg;
    const err = new Error(typeof upstreamMsg === 'string' ? upstreamMsg : JSON.stringify(upstreamMsg));
    err.status = response.status;
    throw err;
  }

  const contentType = String(response.headers?.get?.('content-type') || '').toLowerCase();
  const isJsonResponse =
    contentType.includes('application/json') && !contentType.includes('text/event-stream');

  if (isJsonResponse || !response.body || typeof response.body.getReader !== 'function') {
    const payload = await response.json().catch(() => ({}));
    const thinking =
      payload?.choices?.[0]?.message?.reasoning_content ||
      payload?.choices?.[0]?.message?.reasoning ||
      '';
    if (thinking && onThinking) onThinking(thinking);
    const text = extractResponseContent(target.type, payload);
    if (text && onChunk) onChunk(text);
    return { provider: target.type, model, endpoint: streamUrl, content: text };
  }

  const reader = response.body.getReader();
  const decoder = new TextDecoder();
  let buffer = '';
  let rawBody = '';
  let fullContent = '';
  const accumulatedToolCalls = new Map();

  const emit = (delta) => {
    if (!delta) return;
    fullContent += delta;
    if (onChunk) onChunk(delta);
  };

  const emitOpenRouterDelta = (value) => {
    const text = typeof value === 'string' ? value : '';
    if (!text) return;

    // Some OpenRouter-compatible streams replay an identical delta or send a
    // cumulative snapshot in the delta field. Normalize those to append-only text.
    if (text.startsWith(fullContent)) {
      const suffix = text.slice(fullContent.length);
      if (suffix) emit(suffix);
      return;
    }
    emit(text);
  };

  const emitOpenRouterSnapshot = (value) => {
    const text = typeof value === 'string' ? value : '';
    if (!text || fullContent.startsWith(text)) return;
    if (text.startsWith(fullContent)) {
      emit(text.slice(fullContent.length));
      return;
    }
    emitOpenRouterDelta(text);
  };

  const emitThinking = (delta) => {
    if (!delta) return;
    if (onThinking) onThinking(delta);
  };

  const formatNativeToolCalls = (toolCallsList) => {
    const blocks = [];
    for (const tc of toolCallsList) {
      const fnName = String(tc?.function?.name || tc?.name || '').trim();
      if (!fnName) continue;
      let parsedArgs = {};
      try {
        parsedArgs = typeof tc?.function?.arguments === 'string'
          ? JSON.parse(tc.function.arguments || '{}')
          : (tc?.function?.arguments || {});
      } catch (_) {}
      const [toolPart, actionPart] = fnName.includes('.') ? fnName.split('.') : [fnName, undefined];
      const payload = {
        tool: parsedArgs.tool || toolPart,
        ...(parsedArgs.action || actionPart ? { action: parsedArgs.action || actionPart } : {}),
        params: Array.isArray(parsedArgs.params)
          ? parsedArgs.params
          : parsedArgs && typeof parsedArgs === 'object' && Object.keys(parsedArgs).length > 0
          ? [parsedArgs]
          : []
      };
      blocks.push(`\`\`\`tool_call\n${JSON.stringify(payload)}\n\`\`\``);
    }
    return blocks.join('\n');
  };

  const processLine = (rawLine) => {
    const line = rawLine.trim();
    if (!line) return;

    if (target.type === 'ollama') {
      try {
        const obj = JSON.parse(line);
        if (obj?.message?.thinking) emitThinking(obj.message.thinking);
        if (obj?.message?.content) emit(obj.message.content);
      } catch (_) {}
      return;
    }

    if (!line.startsWith('data:')) return;
    const dataStr = line.slice(5).trim();
    if (!dataStr || dataStr === '[DONE]') return;

    let obj;
    try {
      obj = JSON.parse(dataStr);
    } catch (_) {
      return;
    }

    if (obj?.error) {
      const streamErrMsg =
        obj.error?.metadata?.raw ||
        obj.error?.message ||
        (typeof obj.error === 'string' ? obj.error : JSON.stringify(obj.error));
      throw Object.assign(new Error(streamErrMsg), { status: obj.error?.code || 502 });
    }

    try {
      if (target.type === 'gemini') {
        const parts = obj.candidates?.[0]?.content?.parts;
        if (Array.isArray(parts)) {
          for (const p of parts) {
            if (!p?.text) continue;
            if (p.thought) emitThinking(p.text);
            else emit(p.text);
          }
        }
      } else if (target.type === 'anthropic') {
        if (obj.type === 'content_block_delta') {
          if (obj.delta?.type === 'thinking_delta' && obj.delta?.thinking) {
            emitThinking(obj.delta.thinking);
          } else if (obj.delta?.text) {
            emit(obj.delta.text);
          }
        }
      } else {
        const choice = obj.choices?.[0];
        const choiceDelta = choice?.delta;
        if (choiceDelta?.reasoning_content) emitThinking(choiceDelta.reasoning_content);
        else if (choiceDelta?.reasoning) emitThinking(choiceDelta.reasoning);
        if (Array.isArray(choiceDelta?.tool_calls)) {
          for (const tc of choiceDelta.tool_calls) {
            const idx = tc?.index ?? 0;
            const prev = accumulatedToolCalls.get(idx) || { function: { name: '', arguments: '' } };
            if (tc?.function?.name) prev.function.name += tc.function.name;
            if (tc?.function?.arguments) prev.function.arguments += tc.function.arguments;
            accumulatedToolCalls.set(idx, prev);
          }
        }
        if (choiceDelta?.content) {
          const content = Array.isArray(choiceDelta.content)
            ? choiceDelta.content.map((p) => (typeof p === 'string' ? p : p?.text || '')).join('')
            : choiceDelta.content;
          if (target.type === 'openrouter') emitOpenRouterDelta(content);
          else emit(content);
        } else if (choice?.message?.content || choice?.text) {
          const content = extractResponseContent(target.type, obj);
          if (target.type === 'openrouter') emitOpenRouterSnapshot(content);
          else emit(content);
        } else if (obj.output_text || obj.generated_text || obj.response || obj.text) {
          const content = extractResponseContent(target.type, obj);
          if (target.type === 'openrouter') emitOpenRouterSnapshot(content);
          else emit(content);
        }
      }
    } catch (_) {}
  };

  while (true) {
    const { value, done } = await reader.read();
    if (done) break;
    const chunkText = decoder.decode(value, { stream: true });
    rawBody += chunkText;
    buffer += chunkText;

    const lines = buffer.split(/\r?\n/);
    buffer = lines.pop() || '';

    for (const rawLine of lines) {
      processLine(rawLine);
    }
  }

  if (buffer.trim()) {
    processLine(buffer);
  }

  if (accumulatedToolCalls.size > 0 && !fullContent.includes('```tool_call')) {
    const formatted = formatNativeToolCalls([...accumulatedToolCalls.values()]);
    if (formatted) emit(fullContent ? `\n${formatted}` : formatted);
  }

  // Fallback for OpenAI-compatible / Cloudflare-tunneled servers that return a plain JSON body
  // even when stream: true was requested without an application/json Content-Type header.
  if (!fullContent && rawBody.trim().startsWith('{')) {
    try {
      const parsed = JSON.parse(rawBody.trim());
      if (parsed?.error) {
        const errMsg = parsed.error?.message || (typeof parsed.error === 'string' ? parsed.error : JSON.stringify(parsed.error));
        throw Object.assign(new Error(errMsg), { status: parsed.error?.code || 502 });
      }
      const thinking =
        parsed?.choices?.[0]?.message?.reasoning_content ||
        parsed?.choices?.[0]?.message?.reasoning ||
        '';
      if (thinking) emitThinking(thinking);
      const extracted = extractResponseContent(target.type, parsed);
      if (extracted) emit(extracted);
    } catch (err) {
      if (err?.status) throw err;
    }
  }

  return {
    provider: target.type,
    model,
    endpoint: streamUrl,
    content: fullContent
  };
}

module.exports = {
  buildTargetRequest,
  buildModelsRequest,
  normalizeFetchedModels,
  extractResponseContent,
  routeModelRequest,
  streamModelRequest,
  fetchProviderModels
};

