import assert from 'node:assert/strict';
import { beforeEach, test } from 'node:test';

globalThis.localStorage = {
  getItem: () => null,
  setItem: () => {},
  removeItem: () => {}
};

const { LiveSubAgentStore } = await import('../src/services/multiAgentService.js');
let store;

beforeEach(() => {
  store = new LiveSubAgentStore();
});

test('tracks planning and tool actions through successful completion', () => {
  const runId = store.startTask('Read the project');
  assert.equal(store.getSnapshot().planTasks[0].status, 'pending');

  store.beginPlanningTurn(runId);
  const [taskId] = store.enqueuePlanTasks(
    [{ tool: 'fsTool', action: 'readFile' }],
    runId
  );
  assert.deepEqual(store.getSnapshot().planTasks.map((task) => task.status), ['completed', 'queued']);

  store.updatePlanTask(taskId, 'running', 'Action is running', runId);
  store.updatePlanTask(taskId, 'completed', 'Finished successfully', runId);
  store.finishTask('completed', '', runId);

  assert.deepEqual(store.getSnapshot().planTasks.map((task) => task.status), ['completed', 'completed']);
  assert.equal(store.getSnapshot().isRunning, false);
});

test('marks unfinished work blocked on failure and isolates stale runs', () => {
  const failedRunId = store.startTask('Read the project');
  store.beginPlanningTurn(failedRunId);
  store.enqueuePlanTasks([{ tool: 'fsTool', action: 'readFile' }], failedRunId);
  store.finishTask('error', 'Tool failed', failedRunId);

  assert.deepEqual(store.getSnapshot().planTasks.map((task) => task.status), ['completed', 'blocked']);

  const currentRunId = store.startTask('Inspect another project');
  store.beginPlanningTurn(currentRunId);
  const [currentTaskId] = store.enqueuePlanTasks(
    [{ tool: 'fsTool', action: 'listDirectory' }],
    currentRunId
  );

  assert.equal(store.updatePlanTask(currentTaskId, 'completed', 'Stale update', failedRunId), false);
  assert.equal(store.finishTask('stopped', 'Stale finish', failedRunId), false);
  assert.equal(store.getSnapshot().isRunning, true);
  assert.deepEqual(store.getSnapshot().planTasks.map((task) => task.status), ['completed', 'queued']);
});

test('marks queued work cancelled when the current run is stopped', () => {
  const runId = store.startTask('Open the desktop');
  store.beginPlanningTurn(runId);
  store.enqueuePlanTasks([{ tool: 'windowsOperator', action: 'seeScreen' }], runId);

  store.finishTask('stopped', 'Stopped by user', runId);

  assert.deepEqual(store.getSnapshot().planTasks.map((task) => task.status), ['completed', 'cancelled']);
});
