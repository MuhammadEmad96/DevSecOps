// Small API client used by the UI.
export const API_BASE = '/api';

// [VULN-005][SECRET][CWE-798][Critical] Stripe live secret key shipped in frontend code: it ends up in the public JavaScript bundle, so anyone can issue charges and refunds. Fix: keep secret keys on the server only; the browser should use a publishable key.
export const STRIPE_SECRET_KEY = 'sk_live_51Hq8ZtK2mX9vL4pR7wN3bT6yC1jF5dQ0sAeUgW';

export async function login(username, password) {
  const res = await fetch(`${API_BASE}/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ username, password }),
  });
  return res.json();
}

export async function searchUsers(q) {
  const res = await fetch(`${API_BASE}/users/search?q=${encodeURIComponent(q)}`);
  return res.json();
}

export async function pay(amountCents) {
  const res = await fetch('https://api.stripe.com/v1/charges', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${STRIPE_SECRET_KEY}`,
      'Content-Type': 'application/x-www-form-urlencoded',
    },
    body: `amount=${amountCents}&currency=usd&source=tok_visa`,
  });
  return res.status;
}
