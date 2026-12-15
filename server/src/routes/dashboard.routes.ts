import express from 'express';
import { auth } from '../middleware/middleware.js';
import { getDatabase } from '../database/mongodb.js';

const router = express.Router();
router.get('/', auth(), async (_req: any, res: any) => {
  const db = getDatabase();
  const [totalProducts, totalOrders, pendingOrders, completedOrders, lowStockItems, revenueRows] = await Promise.all([
    db.collection('products').countDocuments(),
    db.collection('orders').countDocuments(),
    db.collection('orders').countDocuments({ status: 'PENDING' }),
    db.collection('orders').countDocuments({ status: 'COMPLETED' }),
    db.collection('products').find({ $expr: { $lte: ['$stock', '$lowStockThreshold'] } }).sort({ stock: 1 }).toArray(),
    db.collection('orders').aggregate([
      { $match: { status: 'COMPLETED' } },
      { $group: { _id: null, revenue: { $sum: '$totalAmount' } } }
    ]).toArray()
  ]);
  res.json({
    totalProducts, totalOrders, pendingOrders, completedOrders,
    lowStockProducts: lowStockItems.length,
    totalOrderRevenue: revenueRows[0]?.revenue || 0,
    lowStockItems: lowStockItems.map((product: any) => ({ ...product, id: product._id.toString() }))
  });
});

export default router;
