// Application configuration.
// WARNING: this project is intentionally insecure. Every value below is FAKE
// and exists only so the secret scanner (Gitleaks) has something to find.

module.exports = {
  port: process.env.PORT || 3000,

  // [VULN-001][SECRET][CWE-798][Critical] Hardcoded AWS access key ID: cloud credential committed to source control. Fix: remove it, rotate the key and load it from a secret manager or environment variable.
  awsAccessKeyId: 'AKIAZ7QW3RT5YU6PLM2K',
  // [VULN-002][SECRET][CWE-798][Critical] Hardcoded AWS secret access key: anyone with repo access can act as this AWS identity. Fix: rotate the key and inject it at runtime (e.g. GitHub Actions secrets or AWS IAM roles).
  awsSecretAccessKey: 'q8Vt2LmZ9xR4kPb7Nw1sYc6Hj3Fg0DuE5aQiTo2W',

  // [VULN-003][SECRET][CWE-321][High] Hardcoded JWT signing secret: attackers who read the code can forge valid login tokens. Fix: load a long random secret from the environment and rotate it.
  jwtSecret: 's3cr3tK3yF0rJwt_9hQ2vLx7Rz4Wm8PnT6bYc',

  dbFile: process.env.DB_FILE || ':memory:',
};
