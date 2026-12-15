import express from 'express';
import { validate } from '../middleware/middleware.js';
import { registerSchema, loginSchema } from '../validators/schemas.js';
import { register, login } from '../controllers/auth.controller.js';

const router = express.Router();

router.post('/register', validate(registerSchema), register);
router.post('/login', validate(loginSchema), login);

export default router;
