import test from 'node:test';
import assert from 'node:assert/strict';
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { createServer } from 'vite';

test('only admins can open a move dialog with available destination rooms', async (t) => {
  const vite = await createServer({ server: { middlewareMode: true }, appType: 'custom' });
  t.after(() => vite.close());
  const [{ Rooms }, { Modal }] = await Promise.all([
    vite.ssrLoadModule('/src/pages/Rooms.jsx'),
    vite.ssrLoadModule('/src/components/Modal.jsx')
  ]);
  const data = {
    users: [],
    rooms: [
      { _id: 'source', block: 'A', number: '101', capacity: 1, residents: [{ _id: 'student', name: 'Alice' }] },
      { _id: 'open', block: 'A', number: '102', capacity: 2, residents: [] },
      { _id: 'full', block: 'A', number: '103', capacity: 1, residents: [{ _id: 'other', name: 'Bob' }] }
    ]
  };
  const noop = () => {};
  const renderRooms = (role) => renderToStaticMarkup(React.createElement(Rooms, { data, user: { role }, onModal: noop }));
  assert.match(renderRooms('admin'), /Move Alice to another room/);
  assert.doesNotMatch(renderRooms('warden'), /Move Alice to another room/);
  assert.doesNotMatch(renderRooms('student'), /Move Alice to another room/);

  const html = renderToStaticMarkup(React.createElement(Modal, {
    type: 'move:source:student', user: { role: 'admin' }, data, onClose: noop, onSubmit: noop
  }));
  assert.match(html, /Room 102/);
  assert.doesNotMatch(html, /Room 103/);
  assert.match(html, /Alice/);
  const noBeds = { ...data, rooms: [data.rooms[0], data.rooms[2]] };
  const fullHtml = renderToStaticMarkup(React.createElement(Modal, {
    type: 'move:source:student', user: { role: 'admin' }, data: noBeds, onClose: noop, onSubmit: noop
  }));
  assert.match(fullHtml, /No other rooms have an available bed/);
  assert.match(fullHtml, /disabled=""/);
});
