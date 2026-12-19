const request = require('supertest');
const app = require('../src/app');
const User = require('../src/models/user.model');
const Issue = require('../src/models/issue.model');
const { clientOrigin } = require('../src/config/env');
const { signToken } = require('../src/utils/auth.utils');
const { connectTestDB, clearTestDB, disconnectTestDB } = require('./helpers/db');

const EVIL_ORIGIN = 'http://evil.example';
const UNKNOWN_ID = '507f1f77bcf86cd799439011';
const validIssue = {
  title: 'Login button broken',
  description: 'Clicking login does nothing',
  category: 'Bug',
};

const call = (method, path, { cookie, body, query, origin = clientOrigin } = {}) => {
  const req = request(app)[method](path);
  if (cookie) req.set('Cookie', cookie);
  if (origin) req.set('Origin', origin);
  if (query) req.query(query);
  if (body !== undefined) req.send(body);
  return req;
};

const createUser = async (name) => {
  const user = await User.create({
    name,
    email: `${name.toLowerCase()}@example.com`,
    password: 'Secret123',
  });
  return { id: user.id, cookie: `token=${signToken(user.id)}` };
};

const noSecrets = (res) =>
  expect(JSON.stringify(res.body)).not.toMatch(/password|\$2[aby]\$/i);
const titlesOf = (res) => res.body.issues.map((issue) => issue.title);

let alice;
let bob;
let carol;

// Five issues with known attributes, created in order.
const seedIssues = async () => {
  const make = (title, description, category, priority, status, reporter, assignee) =>
    Issue.create({
      title, description, category, priority, status,
      reporter: reporter.id,
      assignee: assignee ? assignee.id : null,
    });

  return [
    await make('Login bug on Safari', 'Clicking login does nothing on Safari', 'Bug', 'High', 'Open', alice, bob),
    await make('Add dark mode', 'Users want a theme switcher', 'Feature Request', 'Low', 'Open', alice, null),
    await make('Improve search speed', 'Search takes several seconds', 'Improvement', 'Medium', 'In Progress', bob, alice),
    await make('Crash on upload', 'App crashes when uploading large files', 'Bug', 'Critical', 'Resolved', carol, bob),
    await make('Export to CSV', 'Download all issues as a spreadsheet', 'Feature Request', 'Medium', 'Open', bob, null),
  ];
};

beforeAll(async () => {
  await connectTestDB();
  await clearTestDB();
  alice = await createUser('Alice');
  bob = await createUser('Bob');
  carol = await createUser('Carol');
});
beforeEach(async () => {
  await Issue.deleteMany({});
});
afterAll(async () => {
  await disconnectTestDB();
});

describe('POST /api/issues', () => {
  it('returns 401 without a cookie', async () => {
    const res = await call('post', '/api/issues', { body: validIssue });
    expect(res.status).toBe(401);
  });

  it('rejects a missing Origin header (CSRF) and creates nothing', async () => {
    const res = await call('post', '/api/issues', {
      cookie: alice.cookie, body: validIssue, origin: null,
    });
    expect(res.status).toBe(403);
    expect(await Issue.countDocuments()).toBe(0);
  });

  it('creates an issue with defaults and the logged-in user as reporter', async () => {
    const res = await call('post', '/api/issues', { cookie: alice.cookie, body: validIssue });

    expect(res.status).toBe(201);
    expect(res.body.issue).toEqual({
      id: expect.any(String),
      title: validIssue.title,
      description: validIssue.description,
      category: 'Bug',
      priority: 'Medium',
      status: 'Open',
      reporter: { id: alice.id, name: 'Alice', email: 'alice@example.com' },
      assignee: null,
      createdAt: expect.any(String),
      updatedAt: expect.any(String),
    });
    noSecrets(res);
  });

  it('accepts a priority and an assignee', async () => {
    const res = await call('post', '/api/issues', {
      cookie: alice.cookie,
      body: { ...validIssue, priority: 'Critical', assignee: bob.id },
    });

    expect(res.status).toBe(201);
    expect(res.body.issue.priority).toBe('Critical');
    expect(res.body.issue.assignee).toEqual({ id: bob.id, name: 'Bob', email: 'bob@example.com' });
  });

  it('ignores a client-supplied reporter and status', async () => {
    const res = await call('post', '/api/issues', {
      cookie: alice.cookie,
      body: { ...validIssue, reporter: bob.id, status: 'Resolved' },
    });

    expect(res.status).toBe(201);
    expect(res.body.issue.reporter.id).toBe(alice.id);
    expect(res.body.issue.status).toBe('Open');
  });

  it('returns 400 for invalid fields', async () => {
    const res = await call('post', '/api/issues', {
      cookie: alice.cookie,
      body: { title: 'ab', description: '', category: 'Nope', priority: 'Urgent' },
    });

    expect(res.status).toBe(400);
    expect(res.body.errors.map((e) => e.field)).toEqual([
      'title', 'description', 'category', 'priority',
    ]);
  });

  it('returns 400 for an assignee that does not exist', async () => {
    const res = await call('post', '/api/issues', {
      cookie: alice.cookie, body: { ...validIssue, assignee: UNKNOWN_ID },
    });
    expect(res.status).toBe(400);
    expect(res.body.errors.map((e) => e.field)).toEqual(['assignee']);
  });

  it('returns 400 for a non-string assignee (operator injection)', async () => {
    const res = await call('post', '/api/issues', {
      cookie: alice.cookie, body: { ...validIssue, assignee: { $gt: '' } },
    });
    expect(res.status).toBe(400);
  });
});

describe('GET /api/issues', () => {
  beforeEach(async () => {
    await seedIssues();
  });

  it('returns 401 without a cookie', async () => {
    const res = await call('get', '/api/issues');
    expect(res.status).toBe(401);
  });

  it('lists issues with pagination metadata and no secrets', async () => {
    const res = await call('get', '/api/issues', { cookie: carol.cookie });

    expect(res.status).toBe(200);
    expect(res.body.issues).toHaveLength(5);
    expect(res.body.pagination).toEqual({ page: 1, limit: 10, total: 5, totalPages: 1 });
    noSecrets(res);
  });

  it('paginates without overlap', async () => {
    const pages = [];
    for (const page of [1, 2, 3]) {
      pages.push(await call('get', '/api/issues', { cookie: alice.cookie, query: { page, limit: 2 } }));
    }

    expect(pages.map((res) => res.body.issues.length)).toEqual([2, 2, 1]);
    expect(pages[0].body.pagination).toEqual({ page: 1, limit: 2, total: 5, totalPages: 3 });
    const ids = pages.flatMap((res) => res.body.issues.map((issue) => issue.id));
    expect(new Set(ids).size).toBe(5);
  });

  it('filters by status and category', async () => {
    const res = await call('get', '/api/issues', {
      cookie: alice.cookie, query: { status: 'Open', category: 'Feature Request' },
    });
    expect(titlesOf(res).sort()).toEqual(['Add dark mode', 'Export to CSV']);
  });

  it('filters by priority', async () => {
    const res = await call('get', '/api/issues', { cookie: alice.cookie, query: { priority: 'Critical' } });
    expect(titlesOf(res)).toEqual(['Crash on upload']);
  });

  it('filters by assignee, unassigned and reporter', async () => {
    const byAssignee = await call('get', '/api/issues', { cookie: alice.cookie, query: { assignee: bob.id } });
    const unassigned = await call('get', '/api/issues', { cookie: alice.cookie, query: { assignee: 'unassigned' } });
    const byReporter = await call('get', '/api/issues', { cookie: alice.cookie, query: { reporter: alice.id } });

    expect(titlesOf(byAssignee).sort()).toEqual(['Crash on upload', 'Login bug on Safari']);
    expect(titlesOf(unassigned).sort()).toEqual(['Add dark mode', 'Export to CSV']);
    expect(titlesOf(byReporter).sort()).toEqual(['Add dark mode', 'Login bug on Safari']);
  });

  it('searches title and description case-insensitively', async () => {
    const inTitle = await call('get', '/api/issues', { cookie: alice.cookie, query: { search: 'SAFARI' } });
    const inDescription = await call('get', '/api/issues', { cookie: alice.cookie, query: { search: 'theme' } });

    expect(titlesOf(inTitle)).toEqual(['Login bug on Safari']);
    expect(titlesOf(inDescription)).toEqual(['Add dark mode']);
  });

  it('treats search text literally, so regex characters cannot break it', async () => {
    const res = await call('get', '/api/issues', { cookie: alice.cookie, query: { search: '(.*' } });
    expect(res.status).toBe(200);
    expect(res.body.issues).toHaveLength(0);
  });

  it('sorts by priority, highest first', async () => {
    const res = await call('get', '/api/issues', {
      cookie: alice.cookie, query: { sortBy: 'priority', order: 'desc' },
    });
    expect(res.body.issues.map((issue) => issue.priority)).toEqual([
      'Critical', 'High', 'Medium', 'Medium', 'Low',
    ]);
  });

  it('sorts by title ascending', async () => {
    const res = await call('get', '/api/issues', {
      cookie: alice.cookie, query: { sortBy: 'title', order: 'asc' },
    });
    expect(titlesOf(res)).toEqual([
      'Add dark mode', 'Crash on upload', 'Export to CSV', 'Improve search speed', 'Login bug on Safari',
    ]);
  });

  it.each([
    { limit: 1000 },
    { page: 0 },
    { sortBy: 'password' },
    { status: 'Nope' },
    { order: 'sideways' },
    { assignee: 'not-an-id' },
  ])('returns 400 for invalid query %o', async (query) => {
    const res = await call('get', '/api/issues', { cookie: alice.cookie, query });
    expect(res.status).toBe(400);
  });

  it('returns 400 when a filter is repeated (array injection)', async () => {
    const res = await call('get', '/api/issues?status=Open&status=Resolved', { cookie: alice.cookie });
    expect(res.status).toBe(400);
  });
});

describe('GET /api/issues/:id', () => {
  let issue;
  beforeEach(async () => {
    [issue] = await seedIssues();
  });

  it('returns 401 without a cookie', async () => {
    const res = await call('get', `/api/issues/${issue.id}`);
    expect(res.status).toBe(401);
  });

  it('returns the issue with reporter and assignee summaries', async () => {
    const res = await call('get', `/api/issues/${issue.id}`, { cookie: carol.cookie });

    expect(res.status).toBe(200);
    expect(res.body.issue.title).toBe('Login bug on Safari');
    expect(res.body.issue.reporter).toEqual({ id: alice.id, name: 'Alice', email: 'alice@example.com' });
    expect(res.body.issue.assignee.id).toBe(bob.id);
    noSecrets(res);
  });

  it('returns 404 for an unknown id', async () => {
    const res = await call('get', `/api/issues/${UNKNOWN_ID}`, { cookie: alice.cookie });
    expect(res.status).toBe(404);
  });

  it('returns 400 for a malformed id', async () => {
    const res = await call('get', '/api/issues/not-an-id', { cookie: alice.cookie });
    expect(res.status).toBe(400);
  });
});

describe('PATCH /api/issues/:id', () => {
  let issue; // reporter: Alice, assignee: Bob
  beforeEach(async () => {
    [issue] = await seedIssues();
  });
  const patch = (user, body, options = {}) =>
    call('patch', `/api/issues/${issue.id}`, { cookie: user?.cookie, body, ...options });

  it('returns 401 without a cookie', async () => {
    const res = await patch(null, { status: 'Resolved' });
    expect(res.status).toBe(401);
  });

  it('lets the reporter update every field', async () => {
    const res = await patch(alice, {
      title: 'Login button fixed',
      description: 'Updated description',
      category: 'Improvement',
      priority: 'Low',
      status: 'In Progress',
      assignee: carol.id,
    });

    expect(res.status).toBe(200);
    expect(res.body.issue).toMatchObject({
      title: 'Login button fixed',
      category: 'Improvement',
      priority: 'Low',
      status: 'In Progress',
    });
    expect(res.body.issue.assignee.id).toBe(carol.id);

    const stored = await Issue.findById(issue.id).select('+priorityRank');
    expect(stored.title).toBe('Login button fixed');
    expect(stored.priorityRank).toBe(0);
  });

  it('lets the reporter unassign with null', async () => {
    const res = await patch(alice, { assignee: null });
    expect(res.status).toBe(200);
    expect(res.body.issue.assignee).toBeNull();
  });

  it('ignores an attempt to change the reporter', async () => {
    const res = await patch(alice, { reporter: bob.id, title: 'New title here' });
    expect(res.status).toBe(200);
    expect(res.body.issue.reporter.id).toBe(alice.id);
  });

  it('lets the assignee change the status', async () => {
    const res = await patch(bob, { status: 'Resolved' });
    expect(res.status).toBe(200);
    expect((await Issue.findById(issue.id)).status).toBe('Resolved');
  });

  it('forbids the assignee from editing other fields', async () => {
    const res = await patch(bob, { title: 'Hacked title', status: 'Resolved' });

    expect(res.status).toBe(403);
    const stored = await Issue.findById(issue.id);
    expect(stored.title).toBe('Login bug on Safari');
    expect(stored.status).toBe('Open');
  });

  it('forbids users who are neither reporter nor assignee', async () => {
    const res = await patch(carol, { status: 'Resolved' });
    expect(res.status).toBe(403);
    expect((await Issue.findById(issue.id)).status).toBe('Open');
  });

  it('returns 400 when there is nothing valid to update', async () => {
    const empty = await patch(alice, {});
    const unknownFields = await patch(alice, { foo: 'bar', reporter: bob.id });
    expect(empty.status).toBe(400);
    expect(unknownFields.status).toBe(400);
  });

  it('returns 400 for invalid values', async () => {
    const res = await patch(alice, { status: 'Done' });
    expect(res.status).toBe(400);
  });

  it('returns 404 for an unknown id', async () => {
    const res = await call('patch', `/api/issues/${UNKNOWN_ID}`, {
      cookie: alice.cookie, body: { status: 'Resolved' },
    });
    expect(res.status).toBe(404);
  });

  it('returns 400 for a malformed id', async () => {
    const res = await call('patch', '/api/issues/not-an-id', {
      cookie: alice.cookie, body: { status: 'Resolved' },
    });
    expect(res.status).toBe(400);
  });

  it('rejects a missing Origin header (CSRF)', async () => {
    const res = await patch(alice, { status: 'Resolved' }, { origin: null });
    expect(res.status).toBe(403);
    expect((await Issue.findById(issue.id)).status).toBe('Open');
  });

  it('rejects an untrusted Origin (CSRF)', async () => {
    const res = await patch(alice, { status: 'Resolved' }, { origin: EVIL_ORIGIN });
    expect(res.status).toBe(403);
    expect((await Issue.findById(issue.id)).status).toBe('Open');
  });
});

describe('DELETE /api/issues/:id', () => {
  let issue; // reporter: Alice, assignee: Bob
  beforeEach(async () => {
    [issue] = await seedIssues();
  });
  const remove = (user, options = {}) =>
    call('delete', `/api/issues/${issue.id}`, { cookie: user?.cookie, ...options });

  it('returns 401 without a cookie', async () => {
    const res = await remove(null);
    expect(res.status).toBe(401);
  });

  it('lets the reporter delete the issue', async () => {
    const res = await remove(alice);
    expect(res.status).toBe(200);
    expect(await Issue.findById(issue.id)).toBeNull();
  });

  it('forbids the assignee from deleting', async () => {
    const res = await remove(bob);
    expect(res.status).toBe(403);
    expect(await Issue.findById(issue.id)).not.toBeNull();
  });

  it('forbids other users from deleting', async () => {
    const res = await remove(carol);
    expect(res.status).toBe(403);
    expect(await Issue.findById(issue.id)).not.toBeNull();
  });

  it('returns 404 for an unknown id', async () => {
    const res = await call('delete', `/api/issues/${UNKNOWN_ID}`, { cookie: alice.cookie });
    expect(res.status).toBe(404);
  });

  it('rejects a missing Origin header (CSRF)', async () => {
    const res = await remove(alice, { origin: null });
    expect(res.status).toBe(403);
    expect(await Issue.findById(issue.id)).not.toBeNull();
  });
});

describe('GET /api/users/assignable', () => {
  it('returns 401 without a cookie', async () => {
    const res = await call('get', '/api/users/assignable');
    expect(res.status).toBe(401);
  });

  it('returns only id, name and email, sorted by name', async () => {
    const res = await call('get', '/api/users/assignable', { cookie: alice.cookie });

    expect(res.status).toBe(200);
    expect(res.body.users.map((user) => user.name)).toEqual(['Alice', 'Bob', 'Carol']);
    res.body.users.forEach((user) => {
      expect(Object.keys(user).sort()).toEqual(['email', 'id', 'name']);
    });
    noSecrets(res);
  });
});

describe('GET /api/dashboard/stats', () => {
  it('returns 401 without a cookie', async () => {
    const res = await call('get', '/api/dashboard/stats');
    expect(res.status).toBe(401);
  });

  it('returns zeros when there are no issues', async () => {
    const res = await call('get', '/api/dashboard/stats', { cookie: alice.cookie });

    expect(res.status).toBe(200);
    expect(res.body.stats).toEqual({
      total: 0,
      unassigned: 0,
      assignedToMe: 0,
      reportedByMe: 0,
      byStatus: { Open: 0, 'In Progress': 0, Resolved: 0 },
      byPriority: { Low: 0, Medium: 0, High: 0, Critical: 0 },
      byCategory: { Bug: 0, 'Feature Request': 0, Improvement: 0 },
    });
  });

  it('returns totals, breakdowns and per-user counts', async () => {
    await seedIssues();

    const forAlice = await call('get', '/api/dashboard/stats', { cookie: alice.cookie });
    expect(forAlice.status).toBe(200);
    expect(forAlice.body.stats).toEqual({
      total: 5,
      unassigned: 2,
      assignedToMe: 1,
      reportedByMe: 2,
      byStatus: { Open: 3, 'In Progress': 1, Resolved: 1 },
      byPriority: { Low: 1, Medium: 2, High: 1, Critical: 1 },
      byCategory: { Bug: 2, 'Feature Request': 2, Improvement: 1 },
    });

    const forBob = await call('get', '/api/dashboard/stats', { cookie: bob.cookie });
    expect(forBob.body.stats.assignedToMe).toBe(2);
    expect(forBob.body.stats.reportedByMe).toBe(2);
  });
});