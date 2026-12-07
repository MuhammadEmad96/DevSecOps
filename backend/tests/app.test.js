// API tests (Jest + Supertest). They check that the app works, not that it is secure.
const request = require('supertest');
const app = require('../src/app');
const { ready } = require('../src/db');

beforeAll(() => ready);

describe('health', () => {
  test('GET /api/health returns ok', async () => {
    const res = await request(app).get('/api/health');
    expect(res.status).toBe(200);
    expect(res.body).toEqual({ status: 'ok' });
  });
});

describe('auth', () => {
  test('valid credentials return a token', async () => {
    const res = await request(app).post('/api/auth/login').send({ username: 'alice', password: 'alice2024' });
    expect(res.status).toBe(200);
    expect(res.body.token).toBeDefined();
    expect(res.body.user.username).toBe('alice');
  });

  test('wrong password is rejected', async () => {
    const res = await request(app).post('/api/auth/login').send({ username: 'alice', password: 'nope' });
    expect(res.status).toBe(401);
  });

  test('token from login works on /me', async () => {
    const login = await request(app).post('/api/auth/login').send({ username: 'bob', password: 'bobpassword' });
    const res = await request(app).get('/api/auth/me').set('Authorization', `Bearer ${login.body.token}`);
    expect(res.status).toBe(200);
    expect(res.body.user.username).toBe('bob');
  });

  test('reset-password requires an email', async () => {
    const res = await request(app).post('/api/auth/reset-password').send({});
    expect(res.status).toBe(400);
  });
});

describe('users', () => {
  test('search returns matching users', async () => {
    const res = await request(app).get('/api/users/search?q=ali');
    expect(res.status).toBe(200);
    expect(res.body.map((u) => u.username)).toContain('alice');
  });

  test('profile merges settings', async () => {
    const res = await request(app).post('/api/users/profile').send({ theme: 'dark' });
    expect(res.body).toEqual({ theme: 'dark', language: 'en' });
  });
});

describe('files and tools', () => {
  test('download returns an uploaded file', async () => {
    const res = await request(app).get('/api/files/download?name=report.txt');
    expect(res.status).toBe(200);
    expect(res.text).toContain('Quarterly report');
  });

  test('download without a name is a 400', async () => {
    const res = await request(app).get('/api/files/download');
    expect(res.status).toBe(400);
  });

  test('ping without a host is a 400', async () => {
    const res = await request(app).get('/api/tools/ping');
    expect(res.status).toBe(400);
  });

  test('calc evaluates arithmetic', async () => {
    const res = await request(app).post('/api/tools/calc').send({ expression: '2 + 3 * 4' });
    expect(res.body.result).toBe(14);
  });

  test('report renders a timestamp', async () => {
    const res = await request(app).get('/api/tools/report');
    expect(res.status).toBe(200);
    expect(res.text).toContain('Report generated');
  });
});
