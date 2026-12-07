// "Admin tools" routes: ping, calculator, preferences, redirect, URL preview, report.
const express = require('express');
const { exec } = require('child_process');
// [VULN-011][DEPENDENCY][CVE-2017-5941][Critical] Vulnerable dependency node-serialize 0.0.4: node-serialize 0.0.4 allows remote code execution through unserialize() of crafted input (no fixed version exists). Fix: remove the package and use JSON.parse with schema validation.
const serialize = require('node-serialize');
// [VULN-009][DEPENDENCY][CVE-2020-28168][High] Vulnerable dependency axios 0.21.0: axios 0.21.0 is vulnerable to SSRF via redirects (CVE-2020-28168) and ReDoS (CVE-2021-3749). Fix: upgrade axios to 1.x.
const axios = require('axios');
// [VULN-012][DEPENDENCY][CVE-2022-29078][Critical] Vulnerable dependency ejs 3.1.6: ejs 3.1.6 allows server-side template injection leading to RCE through the settings[view options][outputFunctionName] option. Fix: upgrade ejs to 3.1.10 or later.
const ejs = require('ejs');
// [VULN-013][DEPENDENCY][CVE-2022-24785][High] Vulnerable dependency moment 2.29.1: moment 2.29.1 has path traversal in locale loading (CVE-2022-24785) and ReDoS in RFC 2822 parsing (CVE-2022-31129). Fix: upgrade moment to 2.29.4 or migrate to date-fns / Luxon.
const moment = require('moment');

const router = express.Router();

router.get('/ping', (req, res) => {
  const host = req.query.host;
  if (!host) return res.status(400).json({ error: 'host is required' });
  // [VULN-021][SAST][CWE-78][Critical] OS command injection: the host parameter goes straight into a shell command, so "8.8.8.8; cat /etc/passwd" runs extra commands. Fix: validate the host (IP/hostname regex) and use execFile('ping', ['-c', '1', host]).
  exec('ping -c 1 ' + host, (err, stdout) => {
    res.type('text/plain').send(err ? 'ping failed' : stdout);
  });
});

router.post('/calc', (req, res) => {
  const expression = (req.body && req.body.expression) || '';
  // [VULN-022][SAST][CWE-95][Critical] Code injection via eval(): user input runs as JavaScript on the server (e.g. process.exit()). Fix: never eval user input; use a safe math parser such as mathjs.evaluate.
  const result = eval(expression);
  res.json({ expression, result });
});

router.get('/preferences', (req, res) => {
  const raw = req.cookies.prefs;
  if (!raw) return res.json({ prefs: {} });
  const decoded = Buffer.from(raw, 'base64').toString();
  // [VULN-025][SAST][CWE-502][Critical] Insecure deserialization: a cookie controlled by the user is passed to node-serialize unserialize(), which can execute code. Fix: store preferences as plain JSON, parse with JSON.parse and validate the result.
  const prefs = serialize.unserialize(decoded);
  res.json({ prefs });
});

router.get('/redirect', (req, res) => {
  // [VULN-026][SAST][CWE-601][Medium] Open redirect: users can be sent to any external site taken from the url parameter (used for phishing). Fix: allow only relative paths or a list of trusted domains.
  res.redirect(req.query.url);
});

router.get('/preview', async (req, res) => {
  try {
    // [VULN-028][SAST][CWE-918][High] Server-side request forgery (SSRF): the server fetches any URL the user gives, including internal services and cloud metadata (169.254.169.254). Fix: allow only approved hosts and block private IP ranges.
    const response = await axios.get(req.query.url);
    res.json({ status: response.status, length: String(response.data).length });
  } catch {
    res.status(502).json({ error: 'Could not fetch URL' });
  }
});

router.get('/report', (req, res) => {
  const template = '<h2>Report generated <%= when %></h2>';
  const html = ejs.render(template, { when: moment().format('YYYY-MM-DD HH:mm') });
  res.send(html);
});

module.exports = router;
