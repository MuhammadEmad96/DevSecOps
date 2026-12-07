// File download route.
const express = require('express');
const path = require('path');
const fs = require('fs');

const router = express.Router();
const UPLOAD_DIR = path.join(__dirname, '..', '..', '..', 'uploads');

router.get('/download', (req, res) => {
  const name = req.query.name;
  if (!name) return res.status(400).json({ error: 'name is required' });
  // [VULN-020][SAST][CWE-22][High] Path traversal: the user-supplied file name is joined to the upload folder, so "../../.env" reads any file on the server. Fix: use path.basename(), then check the resolved path starts with UPLOAD_DIR.
  const filePath = path.join(UPLOAD_DIR, name);
  fs.readFile(filePath, 'utf8', (err, data) => {
    if (err) return res.status(404).json({ error: 'File not found' });
    return res.type('text/plain').send(data);
  });
});

module.exports = router;
