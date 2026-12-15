import express from 'express';
import { auth, validate } from '../middleware/middleware.js';
import { orderSchema } from '../validators/schemas.js';
import { listOrders, createOrder, confirmOrder, cancelOrder } from '../controllers/order.controller.js';

const router = express.Router();

router.get('/', auth(), listOrders);
router.post('/', auth(), validate(orderSchema), createOrder);
router.post('/:id/confirm', auth('ADMIN'), confirmOrder);
router.post('/:id/cancel', auth(), cancelOrder);

export default router;
