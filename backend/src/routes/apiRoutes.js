const express = require('express');
const { routeModelRequest, streamModelRequest, fetchProviderModels } = require('../services/modelRouter');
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
