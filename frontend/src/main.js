// UI logic for the sample app.
//comment for commit 2
//
//


import { login, searchUsers, pay } from './api.js';

const $ = (id) => document.getElementById(id);

$('login-form').addEventListener('submit', async (event) => {
  event.preventDefault();
  const data = await login($('username').value, $('password').value);
  if (data.token) {
    // Storing the token in localStorage makes it readable by any injected script (see the XSS issues below).
    localStorage.setItem('token', data.token);
    $('login-result').textContent = `Welcome, ${data.user.username}`;
  } else {
    $('login-result').textContent = data.error || 'Login failed';
  }
});

$('search-form').addEventListener('submit', async (event) => {
  event.preventDefault();
  const term = $('search').value;
  // [VULN-030][SAST][CWE-79][High] DOM-based XSS: the search term and the usernames returned by the API are inserted with innerHTML, so <img src=x onerror=alert(1)> runs in the page. Fix: use textContent or create elements with document.createElement.
  $('search-title').innerHTML = '<p>Results for <b>' + term + '</b></p>';
  const users = await searchUsers(term);
  $('search-results').innerHTML = users.map((u) => '<li>' + u.username + ' (' + u.email + ')</li>').join('');
});

$('pay').addEventListener('click', async () => {
  const status = await pay(999);
  $('pay-result').textContent = `Payment request returned HTTP ${status}`;
});
