// Express application (exported separately from server.js so tests can import it).
// [VULN-014][DEPENDENCY][CVE-2024-29041][High] Vulnerable dependency express 4.17.1: express 4.17.1 has an open redirect in res.location/res.redirect (CVE-2024-29041) and pulls in vulnerable qs/body-parser/path-to-regexp (CVE-2022-24999, CVE-2024-45590, CVE-2024-45296). Fix: upgrade express to 4.21.2 or later.
const express = require('express');
const path = require('path');
const cookieParser = require('cookie-parser');

const authRoutes = require('./routes/auth');
const userRoutes = require('./routes/users');
const fileRoutes = require('./routes/files');
const toolRoutes = require('./routes/tools');

const app = express();

app.use((req, res, next) => {
  // [VULN-029][SAST][CWE-942][Medium] Overly permissive CORS: any origin is reflected back with credentials allowed, so any website can make logged-in requests to this API. Fix: allow only a fixed list of trusted origins.
  res.setHeader('Access-Control-Allow-Origin', req.headers.origin || '*');
  res.setHeader('Access-Control-Allow-Credentials', 'true');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');
  next();
});

app.use(express.json());
app.use(cookieParser());

app.get('/api/health', (req, res) => res.json({ status: 'ok' }));
app.use('/api/auth', authRoutes);
app.use('/api/users', userRoutes);
app.use('/api/files', fileRoutes);
app.use('/api/tools', toolRoutes);

// Serve the built frontend when it exists.
app.use(express.static(path.join(__dirname, '..', '..', 'frontend', 'dist')));

module.exports = app;
