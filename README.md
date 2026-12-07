# VulnShop: DevSecOps pipeline sample

> ⚠️ **Intentionally insecure.** This app contains planted secrets, vulnerable dependencies and insecure code so that a DevSecOps pipeline has something to find. All secrets are **fake**. Never deploy it to a real environment or reuse any of its code.

## What's inside

| Part | Tech | Location |
|---|---|---|
| Backend API | Node.js, Express 4, SQLite (in memory) | `backend/src` |
| Frontend | Vanilla JS, built with Vite | `frontend/` |
| Tests | Jest + Supertest | `backend/tests` |
| Pipeline | GitHub Actions | `.github/workflows/devsecops.yml` |
| Vulnerability inventory | Excel | `Vulnerabilities.xlsx` |

## Run locally

```bash
npm ci
npm run lint      # scripts/lint.sh
npm test          # scripts/test.sh
npm run build     # scripts/build.sh -> ./build
npm start         # http://localhost:3000 (serves the built frontend too)
```

## Planted vulnerabilities (30)

| Category | IDs | Count | Found by |
|---|---|---|---|
| Secrets | VULN-001 – VULN-007 | 7 | Gitleaks (job 4) |
| Dependencies | VULN-008 – VULN-015 | 8 | Snyk (job 5) |
| Code (SAST) | VULN-016 – VULN-030 | 15 | Semgrep (job 6) |

Every vulnerability has a comment directly above the affected line, in this format:

```
// [VULN-016][SAST][CWE-89][Critical] SQL injection in login: <what is wrong>. Fix: <how to fix it>.
```

The full list, with file, line, CWE/CVE, severity, fix and the local scan result for each one, is in **`Vulnerabilities.xlsx`**.

## Pipeline

```
push (Dev / QA / main)
 ├─ 1. Lint ──► 2. Test ──► 3. Build (uploads "app-build") ─┐
 ├─ 4. Secrets scan (Gitleaks) ─────────────────────────────┤
 ├─ 5. Dependency scan (Snyk) ──────────────────────────────┼──► 7. Deploy (downloads "app-build", echo "Deploying")
 └─ 6. SAST (Semgrep) ──────────────────────────────────────┘
```

**Security gate mode**
- **On push: report-only.** The three scans run and show their findings, but a failing scan doesn't block deploy. The app is vulnerable on purpose, so a real gate would block every run.
- **Real gate:** go to *Actions → DevSecOps CI/CD → Run workflow* and tick **enforce_security_gates**. Any finding then blocks deploy.

### Setup

1. Push this folder to a GitHub repository with branches named `Dev`, `QA` and `main` (branch names are case-sensitive).
2. Add repository secrets (*Settings → Secrets and variables → Actions*):
   - `SNYK_TOKEN`: **required**. Get it from your Snyk account settings.
   - `GITLEAKS_LICENSE`: only needed if the repo belongs to a GitHub **organization** (free key from gitleaks.io). Personal accounts don't need it.

### Things to know
- **GitHub push protection** may block the first push, because the fake GitHub token and Stripe key look real. Use the link in the error message to allow these specific test values, or push to a private repo with push protection turned off.
- **Gitleaks on push scans only the commits in that push.** The first push reports every secret. A later push only reports secrets added in that push.
- **Linting** checks style and correctness only. Security checks are left to jobs 4–6.
