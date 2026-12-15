import { providerService } from './providerService.js';
import { fileService } from './fileService.js';
import { chatService } from './chatService.js';
import { api } from './api.js';
import { buildToolSystemPrompt, parseToolCalls, stripToolCallBlocks } from '../utils/toolLoop.js';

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
    summary: 'Executes allowlisted fsTool, shellTool, or desktop actions.'
  },
  {
    id: 'sandbox',
    title: 'Sandbox & Guardrails',
    role: 'Policy Gate',
    x: 765,
    y: 355,
    kind: 'resource',
    summary: 'Enforces Docker sandbox and guardrail safety checks on tool calls.'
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

export const WORKFLOW_EDGES = [
  { id: 'e-coord-res', from: 'coordinator', to: 'researcher', label: 'gather context' },
  { id: 'e-coord-plan', from: 'coordinator', to: 'planner', label: 'design plan' },
  { id: 'e-mem-res', from: 'memory', to: 'researcher', label: 'workspace state' },
  { id: 'e-res-exec', from: 'researcher', to: 'executor', label: 'findings' },
  { id: 'e-plan-exec', from: 'planner', to: 'executor', label: 'action plan' },
  { id: 'e-sbx-exec', from: 'sandbox', to: 'executor', label: 'policy gate' },
  { id: 'e-exec-ver', from: 'executor', to: 'verifier', label: 'tool outputs' },
  { id: 'e-ver-syn', from: 'verifier', to: 'synthesizer', label: 'verified' },
  { id: 'e-plan-syn', from: 'planner', to: 'synthesizer', label: 'structure' }
];

/**
 * Reactive live store for dynamically deployed sub-agents during any task.
 * OrchestrationView subscribes to this so the Concept Map updates in real time.
 */
class LiveSubAgentStore {
  constructor() {
    this.listeners = new Set();
    this.taskTitle = '';
    this.nodes = [];
    this.edges = [];
    this.handoffs = [];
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
      isRunning: this.isRunning
    };
  }

  startTask(goal) {
    this.taskTitle = String(goal || 'Active Task').slice(0, 120);
    this.isRunning = true;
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

  finishTask(status = 'completed', summary = '') {
    this.isRunning = false;
    const coord = this.nodes.find((n) => n.id === 'coordinator');
    if (coord) {
      coord.status = status;
      if (summary) coord.output = summary;
    }
    this.notify();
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
  activeTools = [],
  signal
}) {
  const target = providerService.getActiveTarget(selectedModel);
  if (!target?.provider || !target?.model) {
    throw new Error('No AI provider/model configured.');
  }

  const projectRoot = fileService.getProjectRoot();
  const sec = chatService.getSecuritySettings();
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
    const toolPrompt = buildToolSystemPrompt(
      activeTools.filter((t) => t !== 'subAgent'),
      projectRoot,
      task
    );
    let prompt = `Sub-Agent Role: ${role}\nAssigned Task: ${task}\nExecute needed tools and return a concise, verified result.`;
    let finalOutput = '';

    for (let turn = 0; turn < 4; turn += 1) {
      if (subController.signal.aborted) break;
      const raw = await callAgentLlm(
        target,
        `${toolPrompt}\nYou are sub-agent "${cleanName}" (${role}, id: ${nodeId}). Focus strictly on your assigned task.`,
        prompt,
        subController.signal
      );
      const calls = parseToolCalls(raw);
      if (calls.length === 0) {
        finalOutput = stripToolCallBlocks(raw) || finalOutput || 'Completed.';
        break;
      }

      const results = [];
      for (const tc of calls) {
        liveSubAgentStore.upsertNode({
          id: nodeId,
          status: 'running',
          output: `Running ${tc.tool}.${tc.action}...`
        });
        const res = await api
          .send('tool:execute', {
            ...tc,
            options: { sandboxed: sec.sandboxEnabled, guardrails: sec.guardrailsEnabled }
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

    return { success: true, id: nodeId, agent: cleanName, role, output: finalOutput };
  } catch (err) {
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
  activeTools = [],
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
  const sec = chatService.getSecuritySettings();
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
    const toolPrompt = buildToolSystemPrompt(
      activeTools.filter((t) => t !== 'subAgent'),
      projectRoot,
      instruction
    );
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
      if (calls.length === 0) {
        finalOutput = stripToolCallBlocks(raw) || finalOutput || 'Updated.';
        break;
      }
      const results = [];
      for (const tc of calls) {
        const res = await api
          .send('tool:execute', {
            ...tc,
            options: { sandboxed: sec.sandboxEnabled, guardrails: sec.guardrailsEnabled }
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
  activeTools = [],
  signal,
  onNodeUpdate,
  onHandoff
}) {
  const target = providerService.getActiveTarget(selectedModel);
  if (!target?.provider || !target?.model) {
    throw new Error('No AI provider/model configured. Select a model first.');
  }

  const projectRoot = fileService.getProjectRoot();
  const sec = chatService.getSecuritySettings();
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

  emitNode('memory', {
    status: 'completed',
    output: projectRoot?.path ? `Workspace: ${projectRoot.path}` : 'No workspace folder open'
  });
  emitNode('sandbox', {
    status: 'completed',
    output: `Sandbox: ${sec.sandboxEnabled ? 'ON' : 'OFF'} · Guardrails: ${sec.guardrailsEnabled ? 'ON' : 'OFF'}`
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
      `You are the Planner Agent. Produce a concise step-by-step action plan using available tools: [${activeTools.join(', ')}].`,
      `Goal: ${goal}\nCoordinator brief:\n${coordOut}`,
      signal
    ).then((res) => {
      emitNode('planner', { status: 'completed', output: res });
      emitEdge('planner', 'executor', 'action plan', res);
      return res;
    })
  ]);

  // 3. Executor (can invoke real tools up to 3 turns)
  emitNode('executor', { status: 'running', output: 'Executing plan & tools...' });
  const toolPrompt = buildToolSystemPrompt(activeTools, projectRoot, goal);
  let execInput = `Goal: ${goal}\n\nResearcher findings:\n${researchOut}\n\nPlanner steps:\n${planOut}\n\nExecute any needed tool_calls or summarize what was performed.`;
  let execOut = '';

  for (let turn = 0; turn < 3; turn += 1) {
    if (signal?.aborted) break;
    const raw = await callAgentLlm(
      target,
      `${toolPrompt}\nYou are the Executor Agent in a multi-agent workflow. Run tools only if needed for the goal, otherwise return execution results concisely.`,
      execInput,
      signal
    );
    const calls = parseToolCalls(raw);
    if (calls.length === 0) {
      execOut = stripToolCallBlocks(raw) || execOut || 'Executed without external tool calls.';
      break;
    }

    const toolLogs = [];
    for (const tc of calls) {
      emitNode('executor', { status: 'running', output: `Running ${tc.tool}.${tc.action}...` });
      const res = await api
        .send('tool:execute', {
          ...tc,
          options: { sandboxed: sec.sandboxEnabled, guardrails: sec.guardrailsEnabled }
        })
        .catch((e) => ({ success: false, error: e.message }));
      const summary = res?.success
        ? JSON.stringify(res.result ?? res).slice(0, 1200)
        : `Error: ${res?.error || 'Tool failed'}`;
      toolLogs.push(`${tc.tool}.${tc.action}: ${summary}`);
    }
    execOut = toolLogs.join('\n');
    execInput = `Goal: ${goal}\nTool results:\n${execOut}\n\nProvide final executor report or next tool_call.`;
  }

  emitNode('executor', { status: 'completed', output: execOut });
  emitEdge('executor', 'verifier', 'tool outputs', execOut);

  // 4. Verifier
  emitNode('verifier', { status: 'running', output: 'Auditing outputs...' });
  const verifyOut = await callAgentLlm(
    target,
    'You are the Verifier Agent. Audit the Executor output against the Goal and Planner steps. Flag any gaps or confirm completion concisely.',
    `Goal: ${goal}\nPlan:\n${planOut}\nExecution:\n${execOut}`,
    signal
  );
  emitNode('verifier', { status: 'completed', output: verifyOut });
  emitEdge('verifier', 'synthesizer', 'verified', verifyOut);

  // 5. Synthesizer
  emitNode('synthesizer', { status: 'running', output: 'Synthesizing final answer...' });
  const finalOut = await callAgentLlm(
    target,
    'You are the Synthesizer Agent. Produce a clear, concise final response for the user combining the verified workflow outputs.',
    `Goal: ${goal}\nResearch:\n${researchOut}\nExecution:\n${execOut}\nVerification:\n${verifyOut}`,
    signal
  );
  emitNode('synthesizer', { status: 'completed', output: finalOut });

  return {
    coordinator: coordOut,
    researcher: researchOut,
    planner: planOut,
    executor: execOut,
    verifier: verifyOut,
    synthesizer: finalOut
  };
}
