const express = require('express');
const { routeModelRequest, streamModelRequest, fetchProviderModels } = require('../services/modelRouter');
const { transcribeWavBase64 } = require('../../../agentic-harness/src/tools/localStt');
const { executeTool } = require('../../../agentic-harness/src/tools');
const {
  createTerminalSession,
  writeTerminalSession,
  interruptTerminalSession,
  killTerminalSession,
  subscribeTerminalSession
} = require('../../../agentic-harness/src/main/terminalManager');

const router = express.Router();

function formatRouteError(error, fallback) {
  const base = error?.message || fallback;
  const causeDetail = error?.cause?.code || error?.cause?.message;
  if (causeDetail && !base.includes(causeDetail)) {
    return `${base} (${causeDetail})`;
  }
  return base;
}

/**
 * POST /api/models
 * Fetches the live model list from the target provider using only its API key.
 */
router.post('/models', async (req, res) => {
  try {
    const { provider } = req.body || {};
    const models = await fetchProviderModels({ provider });
    return res.status(200).json({
      success: true,
      models
    });
  } catch (error) {
    const status = Number.isInteger(error.status) ? error.status : 400;
    return res.status(status).json({
      success: false,
      error: formatRouteError(error, 'Failed to fetch provider models')
    });
  }
});

/**
 * POST /api/chat
 * Routes a model request strictly to the selected provider's endpoint
 * using only that provider's API key.
 */
router.post('/chat', async (req, res) => {
  try {
    const { provider, model, messages, audio } = req.body || {};
    const result = await routeModelRequest({ provider, model, messages, audio });
    return res.status(200).json({
      success: true,
      ...result
    });
  } catch (error) {
    const status = Number.isInteger(error.status) ? error.status : 400;
    return res.status(status).json({
      success: false,
      error: error.message || 'Model request routing failed'
    });
  }
});

/**
 * POST /api/chat/stream
 * Streams model tokens in real time via Server-Sent Events (SSE).
 */
router.post('/chat/stream', async (req, res) => {
  res.setHeader('Content-Type', 'text/event-stream');
  res.setHeader('Cache-Control', 'no-cache');
  res.setHeader('Connection', 'keep-alive');
  res.flushHeaders?.();

  try {
    const { provider, model, messages, audio, images, files } = req.body || {};
    const result = await streamModelRequest({
      provider,
      model,
      messages,
      audio,
      images,
      files,
      onThinking: (thinkingDelta) => {
        res.write(`data: ${JSON.stringify({ thinkingDelta })}\n\n`);
      },
      onChunk: (delta) => {
        res.write(`data: ${JSON.stringify({ delta })}\n\n`);
      }
    });
    res.write(`data: ${JSON.stringify({ done: true, model: result.model, endpoint: result.endpoint })}\n\n`);
    return res.end();
  } catch (error) {
    res.write(`data: ${JSON.stringify({ error: formatRouteError(error, 'Model stream failed') })}\n\n`);
    return res.end();
  }
});

/**
 * POST /api/audio/transcribe-local
 * Transcribes a base64-encoded PCM WAV locally using Windows System.Speech.
 */
router.post('/audio/transcribe-local', async (req, res) => {
  try {
    const { wavBase64 } = req.body || {};
    const result = await transcribeWavBase64(wavBase64);
    return res.status(result.success ? 200 : 400).json(result);
  } catch (error) {
    return res.status(500).json({
      success: false,
      error: formatRouteError(error, 'Local speech transcription failed')
    });
  }
});

/**
 * POST /api/audio/transcribe-whisper
 * Transcribes WAV audio using Groq Whisper (whisper-large-v3-turbo), OpenAI (whisper-1), or Gemini.
 */
router.post('/audio/transcribe-whisper', async (req, res) => {
  try {
    const { wavBase64, provider, model } = req.body || {};
    if (!wavBase64) {
      return res.status(400).json({ success: false, error: 'Missing WAV audio data' });
    }
    const type = String(provider?.type || '').toLowerCase();
    const apiKey = String(provider?.apiKey || '').trim();
    const baseURL = String(provider?.baseURL || '').replace(/\/$/, '');

    if (type === 'gemini') {
      const result = await routeModelRequest({
        provider,
        model: model || 'gemini-2.5-flash',
        messages: [
          {
            role: 'user',
            content:
              'Transcribe the exact spoken words in this audio verbatim as plain text. The speaker may speak English, Hindi, or mixed Hindi-English (Hinglish). Output ONLY the transcript words in the exact language spoken, with no quotes or commentary. If there is no speech or only background noise, output nothing.'
          }
        ],
        audio: { mimeType: 'audio/wav', data: wavBase64 }
      });
      return res.status(200).json({ success: true, text: String(result?.content || '').trim(), engine: 'gemini-stt' });
    }

    if (!apiKey || !baseURL) {
      return res.status(400).json({ success: false, error: 'Provider baseURL and apiKey are required for Whisper STT' });
    }

    const wavBytes = Buffer.from(wavBase64, 'base64');
    const form = new FormData();
    form.append('file', new Blob([wavBytes], { type: 'audio/wav' }), 'speech.wav');
    form.append('model', baseURL.includes('groq.com') ? 'whisper-large-v3-turbo' : 'whisper-1');
    // Omit fixed `language` so Whisper auto-detects English, Hindi, and mixed Hinglish naturally.
    form.append('prompt', 'Transcribe accurately in English, Hindi, or mixed Hindi-English (Hinglish) as spoken.');
    form.append('response_format', 'json');

    const upstreamRes = await fetch(`${baseURL}/audio/transcriptions`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${apiKey}` },
      body: form,
      signal: AbortSignal.timeout(15000)
    });
    const payload = await upstreamRes.json().catch(() => ({}));
    if (!upstreamRes.ok) {
      return res.status(upstreamRes.status).json({
        success: false,
        error: payload?.error?.message || `Whisper STT failed (HTTP ${upstreamRes.status})`
      });
    }
    return res.status(200).json({
      success: true,
      text: String(payload?.text || '').trim(),
      engine: baseURL.includes('groq.com') ? 'groq-whisper-v3-turbo' : 'openai-whisper'
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      error: formatRouteError(error, 'Whisper transcription failed')
    });
  }
});

/**
 * POST /api/tool/execute
 * Executes harness tools (e.g. shellTool, fsTool) when running outside Electron IPC.
 */
router.post('/tool/execute', async (req, res) => {
  try {
    const { tool, action, params, options } = req.body || {};
    if (!tool || !action) {
      return res.status(400).json({ success: false, error: 'Missing tool or action' });
    }
    const result = await executeTool(tool, action, params, options);
    return res.status(200).json(result);
  } catch (error) {
    return res.status(400).json({
      success: false,
      error: formatRouteError(error, 'Tool execution failed')
    });
  }
});

/**
 * Real System Streamed Terminal HTTP + SSE routes (for browser mode)
 */
router.post('/terminal/create', (req, res) => {
  try {
    const { cwd, shell } = req.body || {};
    const info = createTerminalSession({ cwd, shell });
    return res.status(200).json({ success: true, ...info });
  } catch (error) {
    return res.status(500).json({ success: false, error: formatRouteError(error, 'Failed to start terminal') });
  }
});

router.get('/terminal/stream/:id', (req, res) => {
  const { id } = req.params;
  res.setHeader('Content-Type', 'text/event-stream; charset=utf-8');
  res.setHeader('Cache-Control', 'no-cache, no-transform');
  res.setHeader('Connection', 'keep-alive');
  if (typeof res.flushHeaders === 'function') res.flushHeaders();

  const unsub = subscribeTerminalSession(id, (payload) => {
    if (!res.writableEnded) {
      res.write(`data: ${JSON.stringify(payload)}\n\n`);
    }
  });

  req.on('close', () => {
    unsub();
  });
});

router.post('/terminal/write', (req, res) => {
  const { id, data } = req.body || {};
  return res.status(200).json(writeTerminalSession(id, data));
});

router.post('/terminal/interrupt', (req, res) => {
  const { id } = req.body || {};
  return res.status(200).json(interruptTerminalSession(id));
});

router.post('/terminal/kill', (req, res) => {
  const { id } = req.body || {};
  return res.status(200).json(killTerminalSession(id));
});

module.exports = router;
