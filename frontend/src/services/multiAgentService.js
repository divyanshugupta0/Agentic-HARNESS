import { providerService } from './providerService.js';
import { fileService } from './fileService.js';
import { chatService } from './chatService.js';
import { api } from './api.js';
import { buildProgressiveToolSystemPrompt, parseToolCalls, processProgressiveToolCall, stripToolCallBlocks } from '../utils/toolLoop.js';
import { DEFAULT_ACTIVE_TOOLS } from '../constants/tools.js';
import { skillMarketplaceService } from './skillMarketplaceService.js';
import { externalWorkerService } from './externalWorkerService.js';

const API_BASE_URL = ((typeof window !== 'undefined' ? window.api?.apiBaseUrl : '') || import.meta?.env?.VITE_AUTH_API_URL || 'http://localhost:3001').replace(/\/$/, '');

export const WORKFLOW_NODES = [
  {
    id: 'coordinator',
    title: 'Coordinator',
    role: 'Mission Intake & Delegation',
    x: 420,
    y: 55,
    kind: 'core',
    summary: 'Breaks the user goal into parallel research & planning tracks.'
  },
  {
    id: 'researcher',
    title: 'Researcher',
    role: 'Context & Code Discovery',
    x: 165,
    y: 195,
    kind: 'specialist',
    summary: 'Gathers workspace, file, git, or web context needed for the task.'
  },
  {
    id: 'planner',
    title: 'Planner',
    role: 'Strategy & Step Architect',
    x: 675,
    y: 195,
    kind: 'specialist',
    summary: 'Designs deterministic execution steps and selects tools.'
  },
  {
    id: 'memory',
    title: 'Memory & Files',
    role: 'Workspace Knowledge',
    x: 75,
    y: 355,
    kind: 'resource',
    summary: 'Provides project root, open files, and prior turn context.'
  },
  {
    id: 'executor',
    title: 'Executor',
    role: 'Tool & OS Runner',
    x: 420,
    y: 325,
    kind: 'core',
    summary: 'Executes filesystem, terminal, browser, and desktop actions.'
  },
  {
    id: 'verifier',
    title: 'Verifier',
    role: 'Critic & QA Check',
    x: 245,
    y: 470,
    kind: 'specialist',
    summary: 'Audits execution results for completeness and accuracy.'
  },
  {
    id: 'synthesizer',
    title: 'Synthesizer',
    role: 'Final Response',
    x: 595,
    y: 470,
    kind: 'core',
    summary: 'Combines verified outputs into a concise operator summary.'
  }
];

const getEnabledTools = (tools) => Array.isArray(tools) && tools.length > 0 ? tools : DEFAULT_ACTIVE_TOOLS;

export const WORKFLOW_EDGES = [
  { id: 'e-coord-res', from: 'coordinator', to: 'researcher', label: 'gather context' },
  { id: 'e-coord-plan', from: 'coordinator', to: 'planner', label: 'design plan' },
  { id: 'e-mem-res', from: 'memory', to: 'researcher', label: 'workspace state' },
  { id: 'e-res-exec', from: 'researcher', to: 'executor', label: 'findings' },
  { id: 'e-plan-exec', from: 'planner', to: 'executor', label: 'action plan' },
  { id: 'e-exec-ver', from: 'executor', to: 'verifier', label: 'tool outputs' },
  { id: 'e-ver-syn', from: 'verifier', to: 'synthesizer', label: 'verified' },
  { id: 'e-plan-syn', from: 'planner', to: 'synthesizer', label: 'structure' }
];

/**
 * Reactive live store for dynamically deployed sub-agents during any task.
 * OrchestrationView subscribes to this so the Concept Map updates in real time.
 */
export class LiveSubAgentStore {
  constructor() {
    this.listeners = new Set();
    this.taskTitle = '';
    this.nodes = [];
    this.edges = [];
    this.handoffs = [];
    this.planTasks = [];
    this.nextPlanTaskId = 0;
    this.nextPlanRunId = 0;
    this.activePlanRunId = 0;
    this.abortControllers = new Map();
    this.isRunning = false;
  }

  subscribe(fn) {
    this.listeners.add(fn);
    return () => this.listeners.delete(fn);
  }

  notify() {
    const snap = this.getSnapshot();
    this.listeners.forEach((fn) => {
      try {
        fn(snap);
      } catch (_) {}
    });
  }

  getSnapshot() {
    return {
      taskTitle: this.taskTitle,
      nodes: [...this.nodes],
      edges: [...this.edges],
      handoffs: [...this.handoffs],
      planTasks: [...this.planTasks],
      isRunning: this.isRunning
    };
  }

  addPlanTask(task) {
    const entry = {
      id: `plan-task-${++this.nextPlanTaskId}`,
      createdAt: Date.now(),
      ...task
    };
    this.planTasks = [...this.planTasks, entry].slice(-40);
    return entry;
  }

  startTask(goal) {
    this.activePlanRunId = ++this.nextPlanRunId;
    this.taskTitle = String(goal || 'Active Task').slice(0, 120);
    this.isRunning = true;
    this.planTasks = [];
    this.addPlanTask({
      kind: 'planning',
      title: 'Choose the next action',
      status: 'pending',
      detail: 'Preparing task context'
    });
    this.nodes = [
      {
        id: 'coordinator',
        title: 'Coordinator',
        role: 'Primary Task Agent',
        kind: 'core',
        level: 0,
        status: 'running',
        summary: this.taskTitle,
        output: `Mission: ${this.taskTitle}`
      }
    ];
    this.edges = [];
    this.handoffs = [];
    this.abortControllers.forEach((ctrl) => {
      try { ctrl.abort(); } catch (_) {}
    });
    this.abortControllers.clear();
    this.notify();
    return this.activePlanRunId;
  }

  beginPlanningTurn(runId) {
    if (runId !== this.activePlanRunId) return false;
    let task = [...this.planTasks].reverse().find(
      (entry) => entry.kind === 'planning' && entry.status === 'pending'
    );
    if (!task) {
      task = [...this.planTasks].reverse().find(
        (entry) => entry.kind === 'planning' && entry.status === 'running'
      );
    }
    if (!task) {
      task = this.addPlanTask({
        kind: 'planning',
        title: 'Choose the next action',
        status: 'pending',
        detail: 'Waiting for the previous actions to finish'
      });
    }
    task.status = 'running';
    task.detail = 'Requesting the next action from the model';
    task.updatedAt = Date.now();
    this.notify();
    return true;
  }

  enqueuePlanTasks(toolCalls, runId) {
    if (runId !== this.activePlanRunId) return [];
    const calls = Array.isArray(toolCalls) ? toolCalls : [];
    const planningTask = [...this.planTasks].reverse().find(
      (entry) => entry.kind === 'planning' && entry.status === 'running'
    );
    if (planningTask) {
      planningTask.status = 'completed';
      planningTask.detail = `Prepared ${calls.length} action${calls.length === 1 ? '' : 's'}`;
      planningTask.updatedAt = Date.now();
    }

    const tasks = calls.map((call) =>
      this.addPlanTask({
        kind: 'tool',
        title: `${call.tool}.${call.action}`,
        status: 'queued',
        detail: 'Waiting to run'
      })
    );
    this.notify();
    return tasks.map((task) => task.id);
  }

  updatePlanTask(id, status, detail, runId) {
    if (runId !== this.activePlanRunId) return false;
    const task = this.planTasks.find((entry) => entry.id === id);
    if (!task) return false;
    task.status = status;
    if (detail) task.detail = String(detail).slice(0, 200);
    task.updatedAt = Date.now();
    this.notify();
    return true;
  }

  registerController(id, controller) {
    if (id && controller) this.abortControllers.set(id, controller);
  }

  terminateSubAgent(id) {
    const cleanId = String(id || '').trim();
    if (!cleanId) return { success: false, error: 'Sub-agent id is required' };
    const existing = this.nodes.find((n) => n.id === cleanId);
    const ctrl = this.abortControllers.get(cleanId);
    if (ctrl) {
      try { ctrl.abort(); } catch (_) {}
      this.abortControllers.delete(cleanId);
    }
    this.nodes = this.nodes.filter((n) => n.id !== cleanId);
    this.edges = this.edges.filter((e) => e.from !== cleanId && e.to !== cleanId);
    this.addHandoff({
      from: 'Coordinator',
      to: existing?.title || cleanId,
      label: 'terminate',
      payload: `Terminated sub-agent ${cleanId}`,
      status: 'stopped'
    });
    this.notify();
    return { success: true, terminatedId: cleanId, removed: Boolean(existing) };
  }

  listSubAgents() {
    return this.nodes
      .filter((n) => String(n.id).startsWith('sub-'))
      .map((n) => ({
        id: n.id,
        name: n.title,
        role: n.role,
        status: n.status,
        output: String(n.output || '').slice(0, 300)
      }));
  }

  getReport(id = null) {
    const targets = id
      ? this.nodes.filter((n) => n.id === String(id).trim())
      : this.nodes.filter((n) => String(n.id).startsWith('sub-'));
    if (id && targets.length === 0) {
      return { success: false, error: `Sub-agent "${id}" not found` };
    }
    const reports = targets.map((n) => ({
      id: n.id,
      name: n.title,
      role: n.role,
      status: n.status,
      task: n.summary || '',
      startedAt: n.startedAt || null,
      finishedAt: n.finishedAt || null,
      durationMs: n.startedAt ? (n.finishedAt || Date.now()) - n.startedAt : 0,
      steps: Array.isArray(n.steps) ? n.steps : [],
      output: n.output || '',
      readyToTerminate: n.status === 'completed' || n.status === 'error'
    }));
    return {
      success: true,
      count: reports.length,
      reports: id ? reports[0] : reports
    };
  }

  upsertNode(node) {
    const idx = this.nodes.findIndex((n) => n.id === node.id);
    if (idx >= 0) {
      this.nodes[idx] = { ...this.nodes[idx], ...node };
    } else {
      this.nodes.push({
        status: 'running',
        kind: 'specialist',
        level: 1,
        ...node
      });
    }
    this.notify();
  }

  addEdge(edge) {
    if (!this.edges.some((e) => e.id === edge.id)) {
      this.edges.push(edge);
      this.notify();
    }
  }

  addHandoff(handoff) {
    this.handoffs.push({
      id: `hf-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }),
      status: 'completed',
      ...handoff
    });
    this.notify();
  }

  finishTask(status = 'completed', summary = '', runId) {
    if (runId !== this.activePlanRunId) return false;
    this.isRunning = false;
    for (const task of this.planTasks) {
      if (task.status === 'completed' || task.status === 'blocked' || task.status === 'cancelled') continue;
      if (status === 'stopped') {
        task.status = 'cancelled';
        task.detail = 'Cancelled when the task was stopped';
      } else if (status === 'error') {
        task.status = 'blocked';
        task.detail = summary || 'Blocked because the task ended with an error';
      } else if (task.kind === 'planning') {
        task.status = 'completed';
        task.detail = 'Task response prepared';
      } else {
        task.status = 'blocked';
        task.detail = 'Not run before the task finished';
      }
      task.updatedAt = Date.now();
    }
    const coord = this.nodes.find((n) => n.id === 'coordinator');
    if (coord) {
      coord.status = status;
      if (summary) coord.output = summary;
    }
    this.notify();
    return true;
  }
}

export const liveSubAgentStore = new LiveSubAgentStore();

async function callAgentLlm(target, systemPrompt, userPrompt, signal) {
  const res = await fetch(`${API_BASE_URL}/api/chat`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    signal,
    body: JSON.stringify({
      provider: {
        type: target.provider.type,
        baseURL: target.provider.baseURL,
        apiKey: target.apiKey
      },
      model: target.model.id,
      messages: [
        { role: 'system', content: systemPrompt },
        { role: 'user', content: userPrompt }
      ]
    })
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok || !data?.success) {
    throw new Error(data?.error || `Model request failed (HTTP ${res.status})`);
  }
  return String(data.content || '').trim();
}

let desktopQueueTail = Promise.resolve();

function isDesktopUiSubAgentTask(task, activeTools = []) {
  const hasDesktopTool = Array.isArray(activeTools) &&
    activeTools.some((t) => ['windowsOperator', 'robot', 'ghost'].includes(t));
  if (!hasDesktopTool) return false;
  return /\b(excel|word|notepad|powerpoint|outlook|teams|whatsapp|spotify|chrome|edge|vscode|desktop|window|app|screen|click|type|mouse|cursor|hotkey|gui|ui|sheet|spreadsheet|document|write in|open)\b/i.test(
    String(task || '')
  );
}

async function withDesktopLock(fn) {
  let release;
  const prev = desktopQueueTail;
  desktopQueueTail = new Promise((resolve) => { release = resolve; });
  await prev.catch(() => {});
  try {
    return await fn();
  } finally {
    release();
  }
}

/**
 * Spawns and executes a real-time sub-agent for a specific sub-task, updating liveSubAgentStore
 * so the Orchestration Concept Map renders it live.
 */
export async function executeLiveSubAgent({
  name,
  role = 'Specialist Sub-Agent',
  task,
  parentId = 'coordinator',
  selectedModel,
  activeTools = DEFAULT_ACTIVE_TOOLS,
  signal
}) {
  const target = providerService.getActiveTarget(selectedModel);
  if (!target?.provider || !target?.model) {
    throw new Error('No AI provider/model configured.');
  }

  const projectRoot = fileService.getProjectRoot();
  const nodeId = `sub-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
  const cleanName = String(name || 'Sub-Agent').trim();
  const subController = new AbortController();
  if (signal) {
    if (signal.aborted) subController.abort();
    else signal.addEventListener('abort', () => subController.abort(), { once: true });
  }
  liveSubAgentStore.registerController(nodeId, subController);

  const startedAt = Date.now();
  liveSubAgentStore.upsertNode({
    id: nodeId,
    title: cleanName,
    role,
    kind: 'specialist',
    level: 1,
    status: 'running',
    startedAt,
    steps: [],
    summary: task,
    output: `Task: ${task}`
  });
  liveSubAgentStore.addEdge({
    id: `edge-${parentId}-${nodeId}`,
    from: parentId,
    to: nodeId,
    label: cleanName.slice(0, 18)
  });
  liveSubAgentStore.addHandoff({
    from: parentId === 'coordinator' ? 'Coordinator' : parentId,
    to: cleanName,
    label: 'spawn',
    payload: task,
    status: 'running'
  });

  try {
    const enabledToolIds = getEnabledTools(activeTools).filter((t) => !['subAgent', 'externalWorker'].includes(t));
    const installedSkills = await skillMarketplaceService.getInstalledSkills();
    const toolPrompt = buildProgressiveToolSystemPrompt(
      enabledToolIds,
      projectRoot,
      task,
      installedSkills
    );
    const discoveredTools = new Set();
    const needsDesktopLock = isDesktopUiSubAgentTask(task, activeTools);
    const runSubAgentLoop = async () => {
      let prompt = `Sub-Agent Role: ${role}\nAssigned Task: ${task}\nExecute needed tools and return a concise, verified result.`;
      let finalOutput = '';

      for (let turn = 0; turn < 10; turn += 1) {
        if (subController.signal.aborted) break;
        const raw = await callAgentLlm(
          target,
          `${toolPrompt}\nYou are sub-agent "${cleanName}" (${role}, id: ${nodeId}). Focus strictly on your assigned task. If targeting a desktop app window (e.g. Excel, Notepad), ensure that window is focused (or use ghost background tools targeting its window title) before typing or clicking.`,
          prompt,
          subController.signal
        );
        const calls = parseToolCalls(raw);
        const discoveredAtTurnStart = new Set(discoveredTools);
        if (calls.length === 0) {
          finalOutput = stripToolCallBlocks(raw) || finalOutput || 'Completed.';
          break;
        }

        const results = [];
        for (const tc of calls) {
          const toolAccess = processProgressiveToolCall(
            tc,
            enabledToolIds,
            discoveredTools,
            discoveredAtTurnStart,
            installedSkills
          );
          if (toolAccess.handled) {
            results.push(toolAccess.result);
            continue;
          }
          liveSubAgentStore.upsertNode({
            id: nodeId,
            status: 'running',
            output: `Running ${tc.tool}.${tc.action}...`
          });
          const res = await api
            .send('tool:execute', {
              ...tc,
              options: { agentId: nodeId, agentName: cleanName }
            })
            .catch((e) => ({ success: false, error: e.message }));
          const summary = res?.success
            ? JSON.stringify(res.result ?? res).slice(0, 1500)
            : `Error: ${res?.error || 'Tool execution failed'}`;
          results.push(`[${tc.tool}.${tc.action}] ${summary}`);
        }
        finalOutput = results.join('\n');
        prompt = `Assigned Task: ${task}\nTool results:\n${finalOutput}\nProvide your concise final findings or next tool_call.`;
      }
      return finalOutput;
    };

    const finalOutput = needsDesktopLock
      ? await withDesktopLock(runSubAgentLoop)
      : await runSubAgentLoop();

    liveSubAgentStore.upsertNode({
      id: nodeId,
      status: 'completed',
      finishedAt: Date.now(),
      output: finalOutput
    });
    liveSubAgentStore.addHandoff({
      from: cleanName,
      to: parentId === 'coordinator' ? 'Coordinator' : parentId,
      label: 'result',
      payload: finalOutput.slice(0, 260),
      status: 'completed'
    });

    api.send('ghost:cursor:hide', { agentId: nodeId }).catch(() => {});
    return { success: true, id: nodeId, agent: cleanName, role, output: finalOutput };
  } catch (err) {
    api.send('ghost:cursor:hide', { agentId: nodeId }).catch(() => {});
    liveSubAgentStore.upsertNode({
      id: nodeId,
      status: 'error',
      finishedAt: Date.now(),
      output: err?.message || 'Sub-agent failed'
    });
    return { success: false, id: nodeId, agent: cleanName, role, error: err?.message || 'Sub-agent failed' };
  }
}

/**
 * Sends a follow-up instruction to an existing sub-agent (reusing its prior output as context).
 */
export async function messageLiveSubAgent({
  id,
  instruction,
  selectedModel,
  activeTools = DEFAULT_ACTIVE_TOOLS,
  signal
}) {
  const existing = liveSubAgentStore.nodes.find((n) => n.id === String(id || '').trim());
  if (!existing) {
    return { success: false, error: `Sub-agent "${id}" not found` };
  }
  const target = providerService.getActiveTarget(selectedModel);
  if (!target?.provider || !target?.model) {
    return { success: false, error: 'No AI provider/model configured.' };
  }

  const projectRoot = fileService.getProjectRoot();
  const subController = new AbortController();
  if (signal) {
    if (signal.aborted) subController.abort();
    else signal.addEventListener('abort', () => subController.abort(), { once: true });
  }
  liveSubAgentStore.registerController(existing.id, subController);
  liveSubAgentStore.upsertNode({
    id: existing.id,
    status: 'running',
    output: `Follow-up: ${instruction}`
  });
  liveSubAgentStore.addHandoff({
    from: 'Coordinator',
    to: existing.title,
    label: 'follow-up',
    payload: instruction,
    status: 'running'
  });

  try {
    const enabledToolIds = getEnabledTools(activeTools).filter((t) => !['subAgent', 'externalWorker'].includes(t));
    const installedSkills = await skillMarketplaceService.getInstalledSkills();
    const toolPrompt = buildProgressiveToolSystemPrompt(
      enabledToolIds,
      projectRoot,
      instruction,
      installedSkills
    );
    const discoveredTools = new Set();
    let prompt = `Previous Output:\n${existing.output || 'None'}\n\nNew Instruction from Coordinator:\n${instruction}`;
    let finalOutput = '';

    for (let turn = 0; turn < 3; turn += 1) {
      if (subController.signal.aborted) break;
      const raw = await callAgentLlm(
        target,
        `${toolPrompt}\nYou are sub-agent "${existing.title}" (${existing.role}, id: ${existing.id}).`,
        prompt,
        subController.signal
      );
      const calls = parseToolCalls(raw);
      const discoveredAtTurnStart = new Set(discoveredTools);
      if (calls.length === 0) {
        finalOutput = stripToolCallBlocks(raw) || finalOutput || 'Updated.';
        break;
      }
      const results = [];
      for (const tc of calls) {
        const toolAccess = processProgressiveToolCall(
          tc,
          enabledToolIds,
          discoveredTools,
          discoveredAtTurnStart,
          installedSkills
        );
        if (toolAccess.handled) {
          results.push(toolAccess.result);
          continue;
        }
        const res = await api
          .send('tool:execute', {
            ...tc,
            options: {}
          })
          .catch((e) => ({ success: false, error: e.message }));
        results.push(`[${tc.tool}.${tc.action}] ${res?.success ? JSON.stringify(res.result ?? res).slice(0, 1200) : res?.error}`);
      }
      finalOutput = results.join('\n');
      prompt = `Instruction: ${instruction}\nTool results:\n${finalOutput}\nProvide your updated concise report.`;
    }

    liveSubAgentStore.upsertNode({
      id: existing.id,
      status: 'completed',
      finishedAt: Date.now(),
      output: finalOutput
    });
    liveSubAgentStore.addHandoff({
      from: existing.title,
      to: 'Coordinator',
      label: 'report',
      payload: finalOutput.slice(0, 260),
      status: 'completed'
    });
    return { success: true, id: existing.id, agent: existing.title, output: finalOutput };
  } catch (err) {
    liveSubAgentStore.upsertNode({
      id: existing.id,
      status: 'error',
      finishedAt: Date.now(),
      output: err?.message || 'Follow-up failed'
    });
    return { success: false, id: existing.id, error: err?.message || 'Follow-up failed' };
  }
}

/**
 * Runs a real multi-agent workflow across Coordinator -> Researcher & Planner -> Executor -> Verifier -> Synthesizer
 * and reports live per-node status & edge handoff events for the Concept Map.
 */
export async function runMultiAgentWorkflow({
  goal,
  selectedModel,
  activeTools = DEFAULT_ACTIVE_TOOLS,
  signal,
  onNodeUpdate,
  onHandoff
}) {
  const target = providerService.getActiveTarget(selectedModel);
  if (!target?.provider || !target?.model) {
    throw new Error('No AI provider/model configured. Select a model first.');
  }

  const projectRoot = fileService.getProjectRoot();
  const emitNode = (id, patch) => onNodeUpdate?.(id, patch);
  const emitEdge = (from, to, label, payload, status = 'completed') =>
    onHandoff?.({
      id: `hf-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      from,
      to,
      label,
      payload,
      status,
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })
    });

  const parseVerification = (rawText) => {
    const text = String(rawText || '').trim();
    const candidates = [text.replace(/^```(?:json)?\s*|\s*```$/gi, '').trim()];
    const objectMatch = text.match(/\{[\s\S]*\}/);
    if (objectMatch) candidates.push(objectMatch[0]);
    for (const candidate of candidates) {
      try {
        const parsed = JSON.parse(candidate);
        if (typeof parsed?.complete === 'boolean') {
          const gaps = Array.isArray(parsed.gaps) ? parsed.gaps.map((gap) => String(gap)).filter(Boolean) : [];
          return {
            complete: parsed.complete && gaps.length === 0,
            gaps,
            evidence: Array.isArray(parsed.evidence) ? parsed.evidence.map((item) => String(item)).filter(Boolean) : [],
            raw: text
          };
        }
      } catch (_) { }
    }
    return {
      complete: false,
      gaps: ['Verifier response was not valid structured JSON; completion could not be confirmed.'],
      evidence: [],
      raw: text
    };
  };

  emitNode('memory', {
    status: 'completed',
    output: projectRoot?.path ? `Workspace: ${projectRoot.path}` : 'No workspace folder open'
  });
  // 1. Coordinator
  emitNode('coordinator', { status: 'running', output: 'Decomposing mission...' });
  const coordOut = await callAgentLlm(
    target,
    'You are the Coordinator Agent. Concisely split the user goal into: (1) what context Researcher should check, and (2) what steps Planner should prepare. Max 5 bullet points.',
    `Goal: ${goal}\nWorkspace: ${projectRoot?.path || 'None'}`,
    signal
  );
  emitNode('coordinator', { status: 'completed', output: coordOut });
  emitEdge('coordinator', 'researcher', 'gather context', coordOut);
  emitEdge('coordinator', 'planner', 'design plan', coordOut);

  // 2. Researcher & Planner in parallel
  const installedSkills = await skillMarketplaceService.getInstalledSkills();
  emitNode('researcher', { status: 'running', output: 'Analyzing context...' });
  emitNode('planner', { status: 'running', output: 'Drafting execution plan...' });

  const [researchOut, planOut] = await Promise.all([
    callAgentLlm(
      target,
      'You are the Researcher Agent. Identify relevant files, system assumptions, and key facts needed to solve the goal. Keep it concise.',
      `Goal: ${goal}\nCoordinator brief:\n${coordOut}\nWorkspace: ${projectRoot?.path || 'None'}`,
      signal
    ).then((res) => {
      emitNode('researcher', { status: 'completed', output: res });
      emitEdge('researcher', 'executor', 'findings', res);
      return res;
    }),
    callAgentLlm(
      target,
      `${buildProgressiveToolSystemPrompt(getEnabledTools(activeTools), projectRoot, goal, installedSkills)}\nYou are the Planner Agent. Produce a concise step-by-step plan based on the enabled skill categories. Do not call tools; the Executor will discover and invoke required capabilities.`,
      `Goal: ${goal}\nCoordinator brief:\n${coordOut}`,
      signal
    ).then((res) => {
      emitNode('planner', { status: 'completed', output: res });
      emitEdge('planner', 'executor', 'action plan', res);
      return res;
    })
  ]);

  // 3. Execute and verify in bounded rounds. Gaps from verification become
  // explicit executor input, so the workflow can recover instead of stopping.
  emitNode('executor', { status: 'running', output: 'Executing plan & tools...' });
  const enabledToolIds = getEnabledTools(activeTools).filter((toolId) => toolId !== 'externalWorker');
  if (externalWorkerService.isAssigned(target.provider.id)) enabledToolIds.push('externalWorker');
  const toolPrompt = buildProgressiveToolSystemPrompt(enabledToolIds, projectRoot, goal, installedSkills);
  const discoveredTools = new Set();
  let execInput = `Goal: ${goal}\n\nResearcher findings:\n${researchOut}\n\nPlanner steps:\n${planOut}\n\nExecute the plan using tools where needed. Record concrete outcomes that can be checked against the goal.`;
  let execOut = '';
  let verification = { complete: false, gaps: ['Verification has not run.'], evidence: [], raw: '' };
  let verifyOut = '';
  const maxRecoveryRounds = 3;
  const maxExecutorTurnsPerRound = 5;

  for (let round = 1; round <= maxRecoveryRounds; round += 1) {
    if (signal?.aborted) break;
    emitNode('executor', { status: 'running', output: `Execution round ${round}/${maxRecoveryRounds}` });
    let roundLogs = [];
    for (let turn = 0; turn < maxExecutorTurnsPerRound; turn += 1) {
      if (signal?.aborted) break;
      const raw = await callAgentLlm(
        target,
        `${toolPrompt}\nYou are the Executor Agent. Carry out the plan, use tools when needed, and base claims on returned tool results. Do not stop while a required action or verification remains.`,
        execInput,
        signal
      );
      const calls = parseToolCalls(raw);
      const discoveredAtTurnStart = new Set(discoveredTools);
      if (calls.length === 0) {
        const report = stripToolCallBlocks(raw).trim();
        if (report) roundLogs.push(report);
        break;
      }

      const toolLogs = [];
      for (const tc of calls) {
        if (signal?.aborted) break;
        const toolAccess = processProgressiveToolCall(
          tc,
          enabledToolIds,
          discoveredTools,
          discoveredAtTurnStart,
          installedSkills
        );
        if (toolAccess.handled) {
          toolLogs.push(toolAccess.result);
          continue;
        }
        emitNode('executor', { status: 'running', output: `Round ${round}: running ${tc.tool}.${tc.action}...` });
        const res = tc.tool === 'externalWorker'
          ? tc.action === 'delegate'
            ? (() => {
                const params = Array.isArray(tc.params) ? tc.params : [tc.params];
                return externalWorkerService.delegate({
                  task: params[0]?.task || params[0],
                  context: params[1] ?? params[0]?.context,
                  primaryProviderId: target.provider.id,
                  signal
                });
              })()
            : Promise.resolve({ success: false, error: 'Unknown externalWorker action. Use delegate(task, context?).' })
          : await api.send('tool:execute', { ...tc, options: {} })
            .catch((e) => ({ success: false, error: e.message }));
        const toolResult = res?.result ?? res;
        const commandFailed = Number.isFinite(Number(toolResult?.exitCode)) && Number(toolResult.exitCode) !== 0;
        const toolFailed = !res?.success || commandFailed || toolResult?.success === false;
        const summary = toolFailed
          ? `Error: ${res?.error || (commandFailed ? `Command exited with code ${toolResult.exitCode}.` : toolResult?.error) || 'Tool failed'}${toolResult?.stderr ? `\n${toolResult.stderr}` : ''}`
          : JSON.stringify(toolResult).slice(0, 1600);
        toolLogs.push(`${tc.tool}.${tc.action}: ${summary}`);
      }
      roundLogs.push(...toolLogs);
      const hasToolFailure = toolLogs.some((entry) => /\bError:/i.test(entry));
      execInput = `Goal: ${goal}\nPlan:\n${planOut}\nPrevious execution and tool results:\n${[execOut, ...roundLogs].filter(Boolean).join('\n')}\n\n${hasToolFailure ? 'A tool call failed. Read its exact error and correct the tool name, action, or arguments, or choose a materially different approach. Do not repeat the same failed call unchanged.\n\n' : ''}Continue with the next necessary tool call, or report the concrete result if the work is ready for verification.`;
    }

    execOut = [execOut, `Execution round ${round}:`, ...roundLogs].filter(Boolean).join('\n');
    emitNode('executor', { status: 'completed', output: execOut });
    emitEdge('executor', 'verifier', `round ${round} results`, execOut);

    emitNode('verifier', { status: 'running', output: `Checking requirements after round ${round}...` });
    verifyOut = await callAgentLlm(
      target,
      'You are a strict task verifier. Compare the user goal and every planner requirement with the execution record. Count a requirement as complete only when the execution contains concrete supporting evidence; do not infer success from the executor claiming it. Return ONLY JSON: {"complete":true|false,"gaps":["specific unmet requirement or missing evidence"],"evidence":["brief evidence tied to a requirement"]}. Set complete=true only when every requirement is supported and there are no unresolved outcomes. Otherwise set complete=false and list actionable gaps.',
      `Goal:\n${goal}\n\nPlan:\n${planOut}\n\nExecution record:\n${execOut}`,
      signal
    );
    verification = parseVerification(verifyOut);
    emitNode('verifier', {
      status: verification.complete ? 'completed' : 'running',
      output: verification.complete ? `Verified complete. ${verifyOut}` : `Needs more work: ${verification.gaps.join('; ')}`
    });
    if (verification.complete || signal?.aborted) break;
    if (round < maxRecoveryRounds) {
      const recovery = `Verifier findings after execution round ${round}:\n${verification.gaps.map((gap) => `- ${gap}`).join('\n') || '- Completion is not supported by the available evidence.'}\n\nAddress these gaps with additional actions or verification. Do not repeat completed actions without a reason. If a gap cannot be resolved with available tools, explain the blocker.`;
      emitEdge('verifier', 'executor', `needs recovery (round ${round})`, recovery, 'running');
      execInput = `Goal: ${goal}\nPlan:\n${planOut}\nResearch:\n${researchOut}\nPrior execution:\n${execOut}\n\n${recovery}`;
    }
  }

  if (!verification.complete) {
    emitNode('verifier', {
      status: 'failed',
      output: signal?.aborted ? 'Verification stopped because the workflow was cancelled.' : `Not verified after ${maxRecoveryRounds} execution rounds. ${verification.gaps.join('; ')}`
    });
  }
  emitEdge('verifier', 'synthesizer', verification.complete ? 'verified' : 'unverified result', verifyOut);

  // 5. Synthesizer
  emitNode('synthesizer', { status: 'running', output: 'Synthesizing final answer...' });
  const finalOut = await callAgentLlm(
    target,
    verification.complete
      ? 'You are the Synthesizer Agent. Give a concise final response based on the verified workflow outputs.'
      : 'You are the Synthesizer Agent. The task is NOT verified complete. Do not claim success. Concisely state what was done and identify the remaining gaps or blockers from the verifier.',
    `Goal: ${goal}\nResearch:\n${researchOut}\nExecution:\n${execOut}\nVerification complete: ${verification.complete}\nVerifier gaps: ${verification.gaps.join('; ')}\nVerifier output:\n${verifyOut}`,
    signal
  );
  emitNode('synthesizer', { status: verification.complete ? 'completed' : 'failed', output: finalOut });

  return {
    coordinator: coordOut,
    researcher: researchOut,
    planner: planOut,
    executor: execOut,
    verifier: verifyOut,
    synthesizer: finalOut,
    verified: verification.complete,
    verificationGaps: verification.gaps
  };
}
