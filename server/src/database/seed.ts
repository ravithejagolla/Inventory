import bcrypt from 'bcryptjs';
import { getDatabase } from './mongodb.js';
import { env } from '../config/env.js';

export async function seedAdmin() {
  if (!env.adminEmail || !env.adminPassword) {
    throw new Error('ADMIN_EMAIL and ADMIN_PASSWORD must be in env');
  }

  const db = getDatabase();
  await db.collection('users').updateOne(
    { email: env.adminEmail },
    {
      $set: {
        name: env.adminName,
        passwordHash: await bcrypt.hash(env.adminPassword, 12),
        role: 'ADMIN',
        updatedAt: new Date()
      },
      $setOnInsert: {
        email: env.adminEmail,
        createdAt: new Date()
      }
    },
    { upsert: true }
  );
}
