import mongoose from 'mongoose';

export async function assertTransactionSupport() {
  const hello = await mongoose.connection.db.admin().command({ hello: 1 });
  if (!hello.logicalSessionTimeoutMinutes || (!hello.setName && hello.msg !== 'isdbgrid')) {
    throw new Error('Room assignment transactions require a MongoDB replica set or sharded cluster.');
  }
}

export async function legacyRoomIndexes() {
  const collection = mongoose.connection.db.collection('rooms');
  const exists = await mongoose.connection.db.listCollections({ name: 'rooms' }, { nameOnly: true }).hasNext();
  if (!exists) return [];
  const indexes = await collection.indexes();
  return indexes.filter((index) => index.unique && Object.hasOwn(index.key, 'residents'));
}
