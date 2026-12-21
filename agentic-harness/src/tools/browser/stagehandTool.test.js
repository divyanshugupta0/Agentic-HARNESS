const test = require('node:test');
const assert = require('node:assert/strict');
const { cdpSession } = require('./mcpBrowserTools');
const { CdpBrowserSession } = require('./cdpClient');
const { StagehandEngine } = require('./stagehandTool');

test('Stagehand plays a YouTube search result through the shared browser session', async () => {
  const calls = [];
  const session = {
    activeUrl: 'about:blank',
    async navigate(url) {
      calls.push(['navigate', url]);
      this.activeUrl = url;
      return { success: true, url };
    },
    async waitForSelector(selector) {
      calls.push(['waitForSelector', selector]);
      return true;
    },
    async click(selector) {
      calls.push(['click', selector]);
      return { success: true, selector };
    },
    async evaluate() {
      return { paused: false, title: 'Despacito' };
    }
  };
  const stagehand = new StagehandEngine(session);

  const result = await stagehand.act('open YouTube and play Despacito song');

  assert.equal(result.success, true);
  assert.equal(result.actionType, 'play');
  assert.equal(result.query, 'Despacito');
  assert.equal(calls[0][1], 'https://www.youtube.com/results?search_query=Despacito');
  assert.deepEqual(calls.filter(([action]) => action === 'click').map(([, selector]) => selector), ['a#video-title']);
  assert.equal(new StagehandEngine().session, cdpSession);
});

test('Stagehand does not report unsupported actions as successful', async () => {
  const stagehand = new StagehandEngine({});

  const result = await stagehand.act('do something vague on the page');

  assert.equal(result.success, false);
  assert.match(result.error, /Unsupported browser action/);
});

test('CDP text locator constructs a valid browser-side expression', async () => {
  const session = new CdpBrowserSession();
  let expression = '';
  session.evaluate = async (value) => {
    expression = value;
    return '#search';
  };

  assert.equal(await session.findSelectorByText('the search box'), '#search');
  assert.doesNotThrow(() => new Function(`return ${expression}`));
});
