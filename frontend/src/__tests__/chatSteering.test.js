import test from 'node:test';
import assert from 'node:assert/strict';

globalThis.localStorage = {
  getItem: () => null,
  setItem: () => {},
  removeItem: () => {}
};

const { chatService } = await import('../services/chatService.js');
const { providerService } = await import('../services/providerService.js');
const { api } = await import('../services/api.js');

test('active-run steering is queued and persisted as a user message', () => {
  const previousRun = chatService.activeRun;
  const assistantMessage = { id: 'assistant-running', role: 'assistant', content: '', isExecuting: true };
  const conversation = { messages: [assistantMessage] };
  const run = {
    conversation,
    assistantMessage,
    abortController: new AbortController(),
    steeringMessages: [],
    acceptingSteering: true,
    onUpdate: () => {}
  };
  chatService.activeRun = run;

  try {
    const result = chatService.steerActiveRun('Use the existing test instead.');
    assert.equal(result.success, true);
    assert.equal(result.message.role, 'user');
    assert.equal(result.message.isSteering, true);
    assert.deepEqual(run.steeringMessages.map(({ content }) => content), [
      'Use the existing test instead.'
    ]);
    assert.equal(conversation.messages[0], result.message);
    assert.equal(conversation.messages[1], assistantMessage);

    run.acceptingSteering = false;
    assert.equal(chatService.steerActiveRun('Too late').success, false);
    assert.equal(conversation.messages.length, 2);
  } finally {
    chatService.activeRun = previousRun;
  }
});

test('steering received with a final model response continues the same chat run', async () => {
  const previousConversations = chatService.conversations;
  const previousConversationId = chatService.activeConversationId;
  const previousTarget = chatService.activeTarget;
  const previousActiveRun = chatService.activeRun;
  const previousAbortController = chatService.activeAbortController;
  const previousGetActiveTarget = providerService.getActiveTarget;
  const previousGetFallbackChain = providerService.getFallbackChain;
  const previousSend = api.send;
  const previousFetch = globalThis.fetch;
  const target = {
    provider: { id: 'steering-test-provider', name: 'Test Provider', type: 'openai', baseURL: 'https://example.invalid' },
    model: { id: 'steering-test-model' },
    apiKey: 'test-key'
  };
  const requests = [];
  let steeringSent = false;

  chatService.conversations = [];
  chatService.activeConversationId = null;
  chatService.activeTarget = target;
  providerService.getActiveTarget = () => target;
  providerService.getFallbackChain = () => [target];
  api.send = async (channel) => channel === 'fastpath:try' ? { matched: false } : { success: true };
  globalThis.fetch = async (_url, options) => {
    requests.push(JSON.parse(options.body));
    const text = requests.length === 1 ? 'Initial response' : 'Steered response';
    return new Response(`data: ${JSON.stringify({ delta: text })}\n\n`, {
      status: 200,
      headers: { 'Content-Type': 'text/event-stream' }
    });
  };

  try {
    const conversation = chatService.createNewConversation('Steering continuation test');
    const assistant = await chatService.sendMessage('Can you help me?', {
      modelId: target.model.id,
      onAssistantText: (_text, { final }) => {
        if (!final || steeringSent) return;
        steeringSent = true;
        const result = chatService.steerActiveRun('Use the existing files and update them.');
        assert.equal(result.success, true);
      }
    });

    assert.equal(requests.length, 2);
    assert.ok(requests[1].messages.some((message) =>
      message.role === 'user' &&
      message.content.includes('Use the existing files and update them.')
    ));
    assert.equal(assistant.content, 'Steered response');
    const steeringIndex = conversation.messages.findIndex((message) => message.isSteering);
    const assistantIndex = conversation.messages.indexOf(assistant);
    assert.ok(steeringIndex >= 0);
    assert.ok(assistantIndex > steeringIndex);
  } finally {
    chatService.conversations = previousConversations;
    chatService.activeConversationId = previousConversationId;
    chatService.activeTarget = previousTarget;
    chatService.activeRun = previousActiveRun;
    chatService.activeAbortController = previousAbortController;
    providerService.getActiveTarget = previousGetActiveTarget;
    providerService.getFallbackChain = previousGetFallbackChain;
    api.send = previousSend;
    globalThis.fetch = previousFetch;
  }
});
