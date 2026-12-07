// SQLite database with a few seeded users.
const sqlite3 = require('sqlite3');
const crypto = require('crypto');
const config = require('./config');

const db = new sqlite3.Database(config.dbFile);

function hashPassword(password) {
  // [VULN-018][SAST][CWE-327][High] Weak hashing algorithm (MD5) used for passwords: MD5 is fast and broken, so stolen hashes are cracked in seconds. Fix: use bcrypt, scrypt or argon2 with a per-user salt.
  return crypto.createHash('md5').update(password).digest('hex');
}

const ready = new Promise((resolve, reject) => {
  db.serialize(() => {
    db.run('CREATE TABLE IF NOT EXISTS users (id INTEGER PRIMARY KEY, username TEXT, password TEXT, email TEXT, role TEXT)');
    const stmt = db.prepare('INSERT INTO users (username, password, email, role) VALUES (?, ?, ?, ?)');
    stmt.run('admin', hashPassword('admin123'), 'admin@example.com', 'admin');
    stmt.run('alice', hashPassword('alice2024'), 'alice@example.com', 'user');
    stmt.run('bob', hashPassword('bobpassword'), 'bob@example.com', 'user');
    stmt.finalize((err) => (err ? reject(err) : resolve()));
  });
});

module.exports = { db, ready, hashPassword };
