// Helper used by maintainers to tag releases through the GitHub API.
// Usage: node scripts/deploy-helper.js <tag>
const axios = require('axios');

// [VULN-004][SECRET][CWE-798][Critical] Hardcoded GitHub personal access token: gives write access to repositories to anyone who reads this file. Fix: delete it, revoke the token and use the GITHUB_TOKEN provided by Actions or a repository secret.
const GITHUB_TOKEN = 'ghp_R7kQ2mX9vL4pZ8wN3bT6yH1cJ5fD0sAeUgWq';

async function createTag(tag) {
  const response = await axios.post(
    'https://api.github.com/repos/example-org/devsecops-sample/git/refs',
    { ref: `refs/tags/${tag}`, sha: process.env.GITHUB_SHA },
    { headers: { Authorization: `token ${GITHUB_TOKEN}` } },
  );
  return response.status;
}

if (require.main === module) {
  const tag = process.argv[2];
  if (!tag) {
    console.error('Usage: node scripts/deploy-helper.js <tag>');
    process.exit(1);
  }
  createTag(tag)
    .then((status) => console.log(`Tag created (HTTP ${status})`))
    .catch((err) => {
      console.error(`Failed: ${err.message}`);
      process.exit(1);
    });
}

module.exports = { createTag };
