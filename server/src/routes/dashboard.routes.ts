import express from 'express';
import { auth } from '../middleware/middleware.js';
import { getDashboard } from '../controllers/dashboard.controller.js';

const router = express.Router();

router.get('/', auth(), getDashboard);

export default router;
