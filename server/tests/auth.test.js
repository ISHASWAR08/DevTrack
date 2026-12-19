const request = require('supertest');
const jwt = require('jsonwebtoken');
const app = require('../src/app');
const User = require('../src/models/user.model');
const { clientOrigin, jwtSecret } = require('../src/config/env');
const { connectTestDB, clearTestDB, disconnectTestDB } = require('./helpers/db');

const EVIL_ORIGIN = 'http://evil.example';
const validUser = { name: 'Isha Test', email: 'isha@example.com', password: 'Secret123' };

const post = (path, body = {}, origin = clientOrigin) => {
  const req = request(app).post(path);
  if (origin) req.set('Origin', origin);
  return req.send(body);
};
const get = (path, cookie) => {
  const req = request(app).get(path);
  return cookie ? req.set('Cookie', cookie) : req;
};
const getAuthCookie = (res) =>
  (res.headers['set-cookie'] || []).find((c) => c.startsWith('token='));
const toCookieHeader = (setCookie) => setCookie.split(';')[0];

const createUserAndLogin = async () => {
  const user = await User.create(validUser);
  const res = await post('/api/auth/login', {
    email: validUser.email,
    password: validUser.password,
  });
  return { user, cookie: toCookieHeader(getAuthCookie(res)) };
};

beforeAll(async () => {
  await connectTestDB();
  await User.init();
});
beforeEach(async () => {
  await clearTestDB();
});
afterAll(async () => {
  await disconnectTestDB();
});

describe('POST /api/auth/register', () => {
  it('creates a user, hashes the password and sets a secure auth cookie', async () => {
    const res = await post('/api/auth/register', validUser);

    expect(res.status).toBe(201);
    expect(res.body.user).toEqual({
      id: expect.any(String),
      name: 'Isha Test',
      email: 'isha@example.com',
      createdAt: expect.any(String),
    });
    expect(JSON.stringify(res.body)).not.toMatch(/password|\$2[aby]\$/i);

    const cookie = getAuthCookie(res);
    expect(cookie).toMatch(/HttpOnly/i);
    expect(cookie).toMatch(/SameSite=Lax/i);
    expect(cookie).toMatch(/Max-Age=604800/);
    expect(cookie).toMatch(/Path=\//);

    const stored = await User.findOne({ email: validUser.email }).select('+password');
    expect(stored.password).not.toBe(validUser.password);
    expect(stored.password).toMatch(/^\$2[aby]\$/);
  });

  it('stores the email trimmed and lowercased', async () => {
    await post('/api/auth/register', { ...validUser, email: '  ISHA@Example.COM ' });
    expect(await User.countDocuments({ email: 'isha@example.com' })).toBe(1);
  });

  it('returns 409 for a duplicate email, whatever its case', async () => {
    await post('/api/auth/register', validUser);
    const res = await post('/api/auth/register', { ...validUser, email: 'ISHA@example.com' });

    expect(res.status).toBe(409);
    expect(res.body.success).toBe(false);
    expect(await User.countDocuments()).toBe(1);
  });

  it('returns 400 with field errors for invalid input', async () => {
    const res = await post('/api/auth/register', { name: 'A', email: 'nope', password: 'short' });

    expect(res.status).toBe(400);
    expect(res.body.errors.map((e) => e.field)).toEqual(['name', 'email', 'password']);
    expect(JSON.stringify(res.body)).not.toContain('short"');
  });

  it('rejects passwords longer than 72 bytes', async () => {
    const res = await post('/api/auth/register', { ...validUser, password: 'a'.repeat(73) });
    expect(res.status).toBe(400);
    expect(await User.countDocuments()).toBe(0);
  });

  it('rejects a non-string email (operator injection)', async () => {
    const res = await post('/api/auth/register', { ...validUser, email: { $gt: '' } });
    expect(res.status).toBe(400);
  });
});

describe('POST /api/auth/login', () => {
  beforeEach(async () => {
    await User.create(validUser);
  });

  it('logs in with valid credentials and sets the cookie', async () => {
    const res = await post('/api/auth/login', {
      email: validUser.email,
      password: validUser.password,
    });

    expect(res.status).toBe(200);
    expect(res.body.user.email).toBe(validUser.email);
    expect(JSON.stringify(res.body)).not.toMatch(/password|\$2[aby]\$/i);
    expect(getAuthCookie(res)).toMatch(/HttpOnly/i);
  });

  it('returns 401 for a wrong password', async () => {
    const res = await post('/api/auth/login', { email: validUser.email, password: 'WrongPass1' });
    expect(res.status).toBe(401);
    expect(getAuthCookie(res)).toBeUndefined();
  });

  it('returns 401 with the same message for an unknown email', async () => {
    const wrongPassword = await post('/api/auth/login', {
      email: validUser.email,
      password: 'WrongPass1',
    });
    const unknownEmail = await post('/api/auth/login', {
      email: 'nobody@example.com',
      password: 'WrongPass1',
    });

    expect(unknownEmail.status).toBe(401);
    expect(unknownEmail.body).toEqual(wrongPassword.body);
  });

  it('treats the email case-insensitively', async () => {
    const res = await post('/api/auth/login', {
      email: 'ISHA@EXAMPLE.COM',
      password: validUser.password,
    });
    expect(res.status).toBe(200);
  });

  it('returns 400 when fields are missing', async () => {
    const res = await post('/api/auth/login', {});
    expect(res.status).toBe(400);
  });
});

describe('GET /api/auth/me', () => {
  it('returns 401 without a cookie', async () => {
    const res = await get('/api/auth/me');
    expect(res.status).toBe(401);
  });

  it('returns 401 for a tampered token', async () => {
    const res = await get('/api/auth/me', 'token=not-a-real-token');
    expect(res.status).toBe(401);
  });

  it('returns 401 for an expired token', async () => {
    const user = await User.create(validUser);
    const expired = jwt.sign(
      { sub: user.id, exp: Math.floor(Date.now() / 1000) - 10 },
      jwtSecret,
      { algorithm: 'HS256' }
    );
    const res = await get('/api/auth/me', `token=${expired}`);
    expect(res.status).toBe(401);
  });

  it('returns 401 when the user no longer exists', async () => {
    const { user, cookie } = await createUserAndLogin();
    await User.deleteOne({ _id: user._id });

    const res = await get('/api/auth/me', cookie);
    expect(res.status).toBe(401);
  });

  it('returns the current user, without a password, for a valid cookie', async () => {
    const { cookie } = await createUserAndLogin();
    const res = await get('/api/auth/me', cookie);

    expect(res.status).toBe(200);
    expect(res.body.user.email).toBe(validUser.email);
    expect(JSON.stringify(res.body)).not.toMatch(/password|\$2[aby]\$/i);
  });
});

describe('POST /api/auth/logout', () => {
  it('clears the auth cookie', async () => {
    const res = await post('/api/auth/logout');

    expect(res.status).toBe(200);
    const cookie = getAuthCookie(res);
    expect(cookie).toMatch(/^token=;/);
    expect(cookie).toMatch(/Expires=Thu, 01 Jan 1970/);
  });
});

describe('CSRF protection (Origin check)', () => {
  it('rejects a state-changing request with no Origin header', async () => {
    const res = await post('/api/auth/register', validUser, null);

    expect(res.status).toBe(403);
    expect(await User.countDocuments()).toBe(0);
  });

  it('rejects a state-changing request from an untrusted Origin', async () => {
    const res = await post('/api/auth/register', validUser, EVIL_ORIGIN);

    expect(res.status).toBe(403);
    expect(await User.countDocuments()).toBe(0);
  });

  it('rejects login from an untrusted Origin', async () => {
    await User.create(validUser);
    const res = await post(
      '/api/auth/login',
      { email: validUser.email, password: validUser.password },
      EVIL_ORIGIN
    );

    expect(res.status).toBe(403);
    expect(getAuthCookie(res)).toBeUndefined();
  });

  it('does not clear the cookie when logout comes from an untrusted Origin', async () => {
    const res = await post('/api/auth/logout', {}, EVIL_ORIGIN);

    expect(res.status).toBe(403);
    expect(res.headers['set-cookie']).toBeUndefined();
  });

  it('still allows safe GET requests without an Origin header', async () => {
    const res = await get('/api/health');
    expect(res.status).toBe(200);
  });
});