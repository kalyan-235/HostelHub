import mongoose from 'mongoose';
import { MONGODB_URI } from '../config/config.js';
import { assertTransactionSupport, legacyRoomIndexes } from '../config/roomIndex.js';

try {
  await mongoose.connect(MONGODB_URI, { autoIndex: false, autoCreate: false });
  await assertTransactionSupport();
  const indexes = await legacyRoomIndexes();
  if (indexes.some((index) => Object.keys(index.key).length !== 1 || index.key.residents !== 1)) {
    throw new Error('An unexpected unique residents index exists. Review it before migrating.');
  }
  if (indexes.length) {
    const duplicates = await mongoose.connection.db.collection('rooms').aggregate([
      { $unwind: '$residents' },
      { $group: { _id: '$residents', count: { $sum: 1 } } },
      { $match: { count: { $gt: 1 } } },
      { $limit: 1 }
    ]).hasNext();
    if (duplicates) throw new Error('Duplicate room assignments exist. Resolve them before migrating.');
    for (const index of indexes) {
      await mongoose.connection.db.collection('rooms').dropIndex(index.name);
    }
    console.log('Room assignment index migrated. Existing residents were preserved.');
  } else {
    console.log('Room assignment index is already migrated.');
  }
} catch (error) {
  console.error('Room assignment migration failed:', error.message);
  process.exitCode = 1;
} finally {
  await mongoose.disconnect();
}
