import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { getDatabase } from '../database/mongodb.js';
import { JWT_SECRET } from '../middleware/middleware.js';

const signToken = (user: any) => jwt.sign(
  { id: user._id.toString(), name: user.name, email: user.email, role: user.role },
  JWT_SECRET,
  { expiresIn: '8h' }
);

const publicUser = (user: any) => ({
  id: user._id.toString(),
  name: user.name,
  email: user.email,
  role: user.role
});

export async function register(req: any, res: any) {
  const db = getDatabase();
  const { name, email, password } = req.validatedBody;
  if (await db.collection('users').findOne({ email })) {
    return res.status(409).json({ error: 'Email already registered' });
  }
  const result = await db.collection('users').insertOne({
    name,
    email,
    passwordHash: await bcrypt.hash(password, 12),
    role: 'EMPLOYEE',
    createdAt: new Date(),
    updatedAt: new Date()
  });
  const user = await db.collection('users').findOne({ _id: result.insertedId });
  res.status(201).json({ token: signToken(user), user: publicUser(user) });
}

export async function login(req: any, res: any) {
  const user = await getDatabase().collection('users').findOne({ email: req.validatedBody.email });
  if (!user || !(await bcrypt.compare(req.validatedBody.password, user.passwordHash))) {
    return res.status(401).json({ error: 'Invalid email or password' });
  }
  res.json({ token: signToken(user), user: publicUser(user) });
}
