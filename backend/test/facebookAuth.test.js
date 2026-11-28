const assert = require('node:assert/strict');
const test = require('node:test');
const express = require('express');
const { loadConfig } = require('../src/config');
const { configurePassport } = require('../src/passport');
const { createAuthRouter } = require('../src/routes/auth');

test('Facebook credentials configure the Passport strategy and callback URL', () => {
  const callbackURL = 'http://localhost:3001/auth/facebook/callback';
  const config = loadConfig({
    SESSION_SECRET: 'a-session-secret-with-at-least-32-bytes',
    FRONTEND_URL: 'http://localhost:5173',
    FACEBOOK_CLIENT_ID: 'facebook-client-id',
    FACEBOOK_CLIENT_SECRET: 'facebook-client-secret',
    FACEBOOK_CALLBACK_URL: callbackURL
  });
  const strategies = [];
  const passport = {
    use: (strategy) => strategies.push(strategy),
    serializeUser: () => {},
    deserializeUser: () => {}
  };

  configurePassport(passport, config, { upsertProviderUser: async () => ({}) });

  assert.equal(config.facebook.enabled, true);
  assert.equal(config.facebook.callbackURL, callbackURL);
  const facebookStrategy = strategies.find((strategy) => strategy.name === 'facebook');
  assert.ok(facebookStrategy);
  assert.equal(facebookStrategy._profileURL, 'https://graph.facebook.com/v27.0/me');
});

test('desktop sign-in accepts Facebook and returns its OAuth URL', async (t) => {
  const ticket = 'a'.repeat(43);
  const app = express();
  app.use(express.json());
  app.use('/auth', createAuthRouter(
    {},
    {
      authPublicUrl: 'http://localhost:3001',
      frontendUrl: 'http://localhost:5173',
      facebook: { enabled: true }
    },
    {},
    { create: async () => ticket }
  ));

  const server = app.listen(0);
  await new Promise((resolve) => server.once('listening', resolve));
  t.after(() => new Promise((resolve, reject) => {
    server.close((error) => error ? reject(error) : resolve());
  }));

  const { port } = server.address();
  const response = await fetch(`http://localhost:${port}/auth/desktop/start`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ provider: 'facebook' })
  });

  assert.equal(response.status, 200);
  const result = await response.json();
  assert.equal(result.ticket, ticket);
  assert.equal(new URL(result.authUrl).pathname, '/auth/facebook');
});
