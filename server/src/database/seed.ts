import bcrypt from 'bcryptjs';
import { getDatabase } from './mongodb.js';

export async function seedAdmin() {
  const db = getDatabase();
  if (!(await db.collection('users').findOne({ email: 'inventoryadmin@gmail.com' }))) {
    await db.collection('users').insertOne({
      name: 'System Admin',
      email: 'inventoryadmin@gmail.com',
      passwordHash: await bcrypt.hash('admin@123', 12),
      role: 'ADMIN',
      createdAt: new Date(),
      updatedAt: new Date()
    });
  }
}
