import test from 'node:test';
import assert from 'node:assert/strict';
import mongoose from 'mongoose';
import express from 'express';
import cookieParser from 'cookie-parser';
import jwt from 'jsonwebtoken';
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';

const uri = process.env.HOSTELHUB_TEST_MONGODB_URI;

test('room assignments remain atomic and restricted to administrators', { skip: !uri }, async (t) => {
  const dbName = new URL(uri).pathname.slice(1);
  assert.match(dbName, /^hht_[a-f0-9]{32}$/);
  process.env.MONGODB_URI = uri;
  process.env.JWT_SECRET = 'test-secret-with-at-least-32-characters';
  mongoose.set('autoCreate', false);
  mongoose.set('autoIndex', false);

  const [{ User, Room }, { default: routes }, { authenticate }, { handleError, notFound }, { legacyRoomIndexes }] = await Promise.all([
    import('../models/index.js'),
    import('../routes/index.js'),
    import('../middleware/auth.js'),
    import('../middleware/errors.js'),
    import('../config/roomIndex.js')
  ]);
  await mongoose.connect(uri, { autoCreate: false, autoIndex: false });
  let server;
  let ownedDatabase = false;
  t.after(async () => {
    try {
      if (server) await new Promise((resolve, reject) => server.close((error) => error ? reject(error) : resolve()));
      if (ownedDatabase) {
        for (const name of ['rooms', 'users']) {
          try {
            await mongoose.connection.db.dropCollection(name);
          } catch (error) {
            if (error.code !== 26) throw error;
          }
        }
      }
    } finally {
      await mongoose.disconnect();
    }
  });
  assert.equal(await mongoose.connection.db.listCollections({}, { nameOnly: true }).hasNext(), false, 'Test database must be empty');
  ownedDatabase = true;
  await User.createCollection();
  await Room.createCollection();
  await User.createIndexes();
  await Room.createIndexes();

  const [admin, warden, alice, bob, carol, dave, eve, frank] = await User.create([
    { name: 'Admin', email: 'admin@example.test', password: 'unused', role: 'admin' },
    { name: 'Warden', email: 'warden@example.test', password: 'unused', role: 'warden' },
    { name: 'Alice', email: 'alice@example.test', password: 'unused', role: 'student' },
    { name: 'Bob', email: 'bob@example.test', password: 'unused', role: 'student' },
    { name: 'Carol', email: 'carol@example.test', password: 'unused', role: 'student' },
    { name: 'Dave', email: 'dave@example.test', password: 'unused', role: 'student' },
    { name: 'Eve', email: 'eve@example.test', password: 'unused', role: 'student' },
    { name: 'Frank', email: 'frank@example.test', password: 'unused', role: 'student' }
  ]);
  const [source, destination, full, other, other2, sharedSource, lastBed] = await Room.create([
    { number: '1', block: 'Test', capacity: 2, residents: [alice._id, bob._id] },
    { number: '2', block: 'Test', capacity: 1 },
    { number: '3', block: 'Test', capacity: 1, residents: [admin._id] },
    { number: '4', block: 'Test', capacity: 2 },
    { number: '5', block: 'Test', capacity: 2 },
    { number: '6', block: 'Test', capacity: 2, residents: [carol._id, dave._id] },
    { number: '7', block: 'Test', capacity: 1 }
  ]);
  await Room.collection.createIndex({ residents: 1 }, { unique: true, sparse: true });
  assert.equal((await legacyRoomIndexes()).length, 1);
  const runMigration = promisify(execFile);
  await runMigration(process.execPath, ['scripts/migrate-room-assignments.js'], { env: process.env });
  assert.equal((await legacyRoomIndexes()).length, 0);
  assert.equal((await Room.findById(source.id)).residents.length, 2);
  await runMigration(process.execPath, ['scripts/migrate-room-assignments.js'], { env: process.env });
  const app = express();
  app.use(express.json(), cookieParser());
  app.use('/api', authenticate, routes);
  app.use(notFound, handleError);
  server = await new Promise((resolve) => {
    const listener = app.listen(0, '127.0.0.1', () => resolve(listener));
  });
  const base = `http://127.0.0.1:${server.address().port}/api`;
  const headers = (user) => ({
    'Content-Type': 'application/json',
    Cookie: `hostelhub_token=${jwt.sign({ sub: user.id }, process.env.JWT_SECRET)}`
  });
  const transfer = (user, from, student, to) => fetch(`${base}/rooms/${from.id}/transfer`, {
    method: 'POST',
    headers: headers(user),
    body: JSON.stringify({ studentId: student.id, destinationRoomId: to.id })
  });

  assert.equal((await transfer(warden, source, alice, destination)).status, 403);
  assert.equal((await transfer(alice, source, alice, destination)).status, 403);
  assert.equal((await transfer(admin, source, alice, source)).status, 400);
  assert.equal((await transfer(admin, source, alice, full)).status, 409);
  assert.ok((await Room.findById(source.id)).residents.some((id) => id.equals(alice._id)));
  assert.equal((await transfer(admin, source, alice, destination)).status, 200);
  assert.ok(!(await Room.findById(source.id)).residents.some((id) => id.equals(alice._id)));
  assert.ok((await Room.findById(destination.id)).residents.some((id) => id.equals(alice._id)));
  assert.equal((await transfer(admin, source, alice, other)).status, 409);

  const simultaneousMoves = await Promise.all([
    transfer(admin, source, bob, other),
    transfer(admin, source, bob, other2)
  ]);
  assert.deepEqual(simultaneousMoves.map((response) => response.status).sort(), [200, 409]);
  assert.equal(await Room.countDocuments({ residents: bob._id }), 1);

  const competingMoves = await Promise.all([
    transfer(admin, sharedSource, carol, lastBed),
    transfer(admin, sharedSource, dave, lastBed)
  ]);
  assert.deepEqual(competingMoves.map((response) => response.status).sort(), [200, 409]);
  assert.equal((await Room.findById(lastBed.id)).residents.length, 1);
  assert.equal(await Room.countDocuments({ residents: carol._id }), 1);
  assert.equal(await Room.countDocuments({ residents: dave._id }), 1);

  const assign = (room) => fetch(`${base}/rooms/${room.id}/assign`, {
    method: 'POST',
    headers: headers(admin),
    body: JSON.stringify({ studentId: eve.id })
  });
  const simultaneousAssignments = await Promise.all([assign(other), assign(other2)]);
  assert.deepEqual(simultaneousAssignments.map((response) => response.status).sort(), [200, 409]);
  assert.equal(await Room.countDocuments({ residents: eve._id }), 1);

  const allocate = () => fetch(`${base}/rooms/allocate`, {
    method: 'POST',
    headers: headers(warden),
    body: JSON.stringify({ studentId: frank.id })
  });
  assert.equal((await allocate()).status, 201);
  assert.equal((await allocate()).status, 409);
  assert.equal(await Room.countDocuments({ residents: frank._id }), 1);
});
