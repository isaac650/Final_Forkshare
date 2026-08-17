const { MongoClient } = require('mongodb');

let db = null;
let client = null;

async function connectDB() {
  if (db) return db;

  client = new MongoClient(process.env.MONGO_URI);
  await client.connect();

  db = client.db('forkshare');

  // Database constraints protect against races that application-level checks cannot prevent.
  await Promise.all([
    db.collection('users').createIndex({ email: 1 }, { unique: true }),
    db.collection('cookbookEntries').createIndex({ userId: 1, recipeId: 1 }, { unique: true }),
  ]);

  console.log('Connected to MongoDB (forkshare database)');
  return db;
}

function getDB() {
  if (!db) {
    throw new Error('Database not initialized. Call connectDB() first.');
  }
  return db;
}

module.exports = { connectDB, getDB };
