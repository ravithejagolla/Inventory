import { MongoClient } from 'mongodb';
import { env } from '../config/env.js';

const client = new MongoClient(env.mongoUri);
let database: any;

export async function connectDatabase() {
  await client.connect();
  database = client.db(env.mongoDatabase);
  await database.collection('users').createIndex({ email: 1 }, { unique: true });
  await database.collection('products').createIndex({ sku: 1 }, { unique: true });
  await database.collection('products').createIndex({ category: 1, name: 1 });
  await database.collection('orders').createIndex({ createdAt: -1 });
  await database.collection('orders').createIndex({ status: 1 });
  return database;
}

export async function disconnectDatabase() {
  await client.close();
}

export function getDatabase() {
  if (!database) throw new Error('MongoDB is not connected');
  return database;
}

export { client as mongoClient };
