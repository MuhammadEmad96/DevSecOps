// Authentication routes: login, current user, password reset.
const express = require('express');
// [VULN-015][DEPENDENCY][CVE-2022-23540][High] Vulnerable dependency jsonwebtoken 8.5.1: jsonwebtoken 8.5.1 can accept unsigned or wrongly-typed keys (CVE-2022-23539, CVE-2022-23540, CVE-2022-23541). Fix: upgrade jsonwebtoken to 9.0.0 or later.
const jwt = require('jsonwebtoken');
const config = require('../config');
const { db, hashPassword } = require('../db');

const router = express.Router();

router.post('/login', (req, res) => {
  const username = req.body.username || '';
  const hashed = hashPassword(req.body.password || '');

  // [VULN-016][SAST][CWE-89][Critical] SQL injection in login: username is concatenated into the query, so "admin' --" logs in without a password. Fix: use a parameterized query (db.get(sql, [username, hashed])).
  const sql = "SELECT id, username, role FROM users WHERE username = '" + username + "' AND password = '" + hashed + "'";
  db.get(sql, (err, user) => {
    if (err) return res.status(500).json({ error: err.message });
    if (!user) return res.status(401).json({ error: 'Invalid credentials' });

    const token = jwt.sign({ id: user.id, username: user.username, role: user.role }, config.jwtSecret);
    return res.json({ token, user });
  });
});

router.get('/me', (req, res) => {
  const auth = req.headers.authorization || '';
  const token = auth.replace('Bearer ', '');
  try {
    // [VULN-023][SAST][CWE-347][Critical] JWT decoded without verifying its signature: jwt.decode() trusts any token, so users can forge {"role":"admin"}. Fix: use jwt.verify(token, secret, { algorithms: ['HS256'] }).
    const payload = jwt.decode(token);
    if (!payload) throw new Error('bad token');
    return res.json({ user: payload });
  } catch {
    return res.status(401).json({ error: 'Invalid token' });
  }
});

router.post('/reset-password', (req, res) => {
  const { email } = req.body || {};
  if (!email) return res.status(400).json({ error: 'email is required' });
  // [VULN-024][SAST][CWE-338][Medium] Password-reset token made with Math.random(): the value is predictable and can be guessed. Fix: use crypto.randomBytes(32).toString('hex').
  const resetToken = Math.random().toString(36).substring(2);
  return res.json({ message: 'Reset link sent', debugToken: resetToken });
});

module.exports = router;
