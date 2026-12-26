import test from 'node:test';
import assert from 'node:assert/strict';
import express from 'express';
import cookieParser from 'cookie-parser';
import jwt from 'jsonwebtoken';
import bcrypt from 'bcryptjs';

process.env.JWT_SECRET = 'test-secret-with-at-least-32-characters';
process.env.MONGODB_URI = 'mongodb://127.0.0.1:27017/config-test';
process.env.PORT = '4321';
process.env.CLIENT_ORIGIN = 'http://localhost:4322';

const [{ default: routes }, { authenticate }, { handleError, notFound }, { Room, User }, { eventClients }, config] = await Promise.all([
  import('../routes/index.js'),
  import('../middleware/auth.js'),
  import('../middleware/errors.js'),
  import('../models/index.js'),
  import('../controllers/shared.js'),
  import('../config/config.js')
]);

test('restructured API preserves authentication, authorization, validation and updates', async (t) => {
  const originalFindById = User.findById;
  const originalCreate = Room.create;
  const originalExists = User.exists;
  const originalUserCreate = User.create;
  const originalFindOne = User.findOne;
  let user = { _id: '507f1f77bcf86cd799439011', name: 'Test', role: 'student' };
  let registered;
  User.findById = async () => user;
  Room.create = async (input) => ({ ...input, _id: '507f1f77bcf86cd799439012' });
  User.exists = async () => false;
  User.create = async (input) => {
    registered = { ...input, _id: user._id, id: user._id };
    return registered;
  };
  User.findOne = () => ({ select: async () => registered });

  const app = express();
  app.use(express.json(), cookieParser());
  app.use('/api', authenticate, routes);
  app.use(notFound, handleError);
  const server = await new Promise((resolve) => {
    const listener = app.listen(0, '127.0.0.1', () => resolve(listener));
  });
  t.after(async () => {
    User.findById = originalFindById;
    Room.create = originalCreate;
    User.exists = originalExists;
    User.create = originalUserCreate;
    User.findOne = originalFindOne;
    await new Promise((resolve, reject) => server.close((error) => error ? reject(error) : resolve()));
  });

  const base = `http://127.0.0.1:${server.address().port}/api`;
  const token = jwt.sign({ sub: user._id }, process.env.JWT_SECRET);
  const headers = { 'Content-Type': 'application/json', Cookie: `hostelhub_token=${token}` };
  const room = { number: '101', block: 'A', floor: 1, capacity: 2 };

  assert.equal(config.MONGODB_URI, process.env.MONGODB_URI);
  assert.equal(config.PORT, 4321);
  assert.equal(config.CLIENT_ORIGIN, process.env.CLIENT_ORIGIN);
  assert.equal((await fetch(`${base}/rooms`)).status, 401);
  assert.equal((await fetch(`${base}/rooms`, { method: 'POST', headers, body: JSON.stringify(room) })).status, 403);
  assert.equal((await fetch(`${base}/auth/register`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email: 'invalid' })
  })).status, 400);

  const credentials = { name: 'Test User', email: 'user@example.test', password: 'password123' };
  const registerResponse = await fetch(`${base}/auth/register`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(credentials)
  });
  assert.equal(registerResponse.status, 201);
  assert.equal((await registerResponse.json()).user.role, 'student');
  assert.ok(await bcrypt.compare(credentials.password, registered.password));
  const loginResponse = await fetch(`${base}/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email: credentials.email, password: credentials.password })
  });
  assert.equal(loginResponse.status, 200);
  assert.match(loginResponse.headers.get('set-cookie'), /hostelhub_token=/);

  user = { ...user, role: 'admin' };
  let update = '';
  const subscriber = { write: (message) => { update += message; } };
  eventClients.add(subscriber);
  t.after(() => eventClients.delete(subscriber));
  const response = await fetch(`${base}/rooms`, { method: 'POST', headers, body: JSON.stringify(room) });
  assert.equal(response.status, 201);
  assert.equal((await response.json()).number, room.number);
  assert.match(update, /event: refresh/);
  assert.equal((await fetch(`${base}/missing`, { headers })).status, 404);
});
