// User search and profile routes.
const express = require('express');
// [VULN-008][DEPENDENCY][CVE-2020-8203][High] Vulnerable dependency lodash 4.17.15: lodash 4.17.15 has prototype pollution in _.merge / _.zipObjectDeep (also CVE-2021-23337 command injection in _.template). Fix: upgrade lodash to 4.17.21 or later.
const _ = require('lodash');
const { db } = require('../db');

const router = express.Router();

router.get('/search', (req, res) => {
  const q = req.query.q || '';
  // [VULN-017][SAST][CWE-89][Critical] SQL injection in user search: the search term is concatenated into a LIKE clause, so attackers can dump the whole users table. Fix: use a placeholder (LIKE ?) and pass '%' + q + '%' as a parameter.
  db.all("SELECT id, username, email FROM users WHERE username LIKE '%" + q + "%'", (err, rows) => {
    if (err) return res.status(500).json({ error: err.message });
    return res.json(rows);
  });
});

router.get('/search-page', (req, res) => {
  const q = req.query.q || '';
  // [VULN-019][SAST][CWE-79][High] Reflected XSS: the query string is written into the HTML response without encoding. Fix: escape output (or use a template engine that auto-escapes) and set a Content-Security-Policy.
  res.send('<h1>Search results for: ' + q + '</h1>');
});

router.post('/profile', (req, res) => {
  const profile = { theme: 'light', language: 'en' };
  // [VULN-027][SAST][CWE-1321][High] Prototype pollution: an untrusted request body is deep-merged into an object, so {"__proto__": {...}} changes every object in the app. Fix: validate the body against a schema and upgrade lodash.
  _.merge(profile, req.body);
  res.json(profile);
});

module.exports = router;
