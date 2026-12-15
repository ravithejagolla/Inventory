import jwt from 'jsonwebtoken';
import { env } from '../config/env.js';

export const JWT_SECRET = env.jwtSecret;

export function auth(requiredRole?: string) {
  return (req, res, next) => {
    const header = req.headers.authorization;
    if (!header?.startsWith('Bearer ')) {
      return res.status(401).json({ error: 'Authentication required' });
    }
    try {
      req.user = jwt.verify(header.slice(7), JWT_SECRET);
      if (requiredRole && req.user.role !== requiredRole) {
        return res.status(403).json({ error: 'Insufficient permissions' });
      }
      next();
    } catch {
      return res.status(401).json({ error: 'Invalid or expired token' });
    }
  };
}

export function validate(schema: any) {
  return (req, res, next) => {
    const result = schema.safeParse(req.body);
    if (!result.success) {
      const details = result.error.issues.map((issue: any) => ({
        field: issue.path.length ? issue.path.join('.') : 'body',
        message: issue.message
      }));
      return res.status(400).json({
        error: 'VALIDATION_ERROR',
        message: details.map((detail: any) => `${detail.field}: ${detail.message}`).join('; '),
        details
      });
    }
    req.validatedBody = result.data;
    next();
  };
}
