const cors = require('cors');
const express = require('express');
const session = require('express-session');
const helmet = require('helmet');
const { createAuthRouter } = require('./routes/auth');
const extensionRoutes = require("./routes/extensionRoutes");
const apiRoutes = require('./routes/apiRoutes');
const { createUpdaterRouter } = require('./routes/updaterRoutes');

function createApp({ config, passport, sessionStore, users, desktopAuth, updaterService }) {
  if (!config || !passport || !sessionStore || !users || !desktopAuth || !updaterService) {
    throw new Error('config, passport, sessionStore, users, desktopAuth, and updaterService are required');
  }

  const app = express();
  if (config.trustProxy) {
    app.set('trust proxy', 1);
  }

  app.use(helmet());
  app.use(cors({
    origin: (origin, callback) => {
      if (!origin || origin === 'null' || origin.startsWith('file://') || origin === config.frontendUrl || origin === config.updaterFrontendUrl) {
        return callback(null, true);
      }
      return callback(new Error('Not allowed by CORS'));
    },
    credentials: true
  }));
  app.use(express.json({ limit: '10mb' }));
  app.use(session({
    name: 'agentic.sid',
    secret: config.sessionSecret,
    store: sessionStore,
    resave: false,
    saveUninitialized: false,
    cookie: {
      httpOnly: true,
      secure: config.isProduction || config.sameSite === 'none',
      sameSite: config.sameSite,
      // Keep the desktop sign-in alive across normal app restarts. The prior
      // eight-hour cookie lifetime forced users to authenticate again after
      // leaving the app closed overnight.
      maxAge: 30 * 24 * 60 * 60 * 1000
    }
  }));
  app.get('/health', (_req, res) => {
    res.json({ status: 'ok' });
  });
  app.use(passport.initialize());
  app.use(passport.session());
  app.use('/auth', createAuthRouter(passport, config, users, desktopAuth));
  app.use('/api', apiRoutes);
  app.use('/api/updater', createUpdaterRouter(updaterService));
  app.use("/api/extensions", extensionRoutes);

  app.use((error, _req, res, _next) => {
    console.error('Authentication request failed:', error);
    const message = !config.isProduction && error instanceof Error && error.message
      ? error.message
      : 'Authentication request failed';
    res.status(Number.isInteger(error.status) ? error.status : 500).json({ error: message });
  });

  return app;
}

module.exports = { createApp };
