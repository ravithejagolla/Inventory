import { ObjectId } from 'mongodb';
import { getDatabase, mongoClient } from '../database/mongodb.js';

const isObjectId = (value: string) => /^[a-f\d]{24}$/i.test(value);
const now = () => new Date();

export async function listOrders(_req: any, res: any) {
  const orders = await getDatabase().collection('orders').find().sort({ createdAt: -1 }).toArray();
  res.json(orders.map((order: any) => ({
    ...order,
    id: order._id.toString(),
    orderNumber: order.orderNumber || `ORD-${order._id.toString().slice(-6).toUpperCase()}`,
    items: order.items.map((item: any) => ({ ...item, id: item.productId.toString(), product: item.product })),
    createdBy: order.createdBy
  })));
}

export async function createOrder(req: any, res: any) {
  const db = getDatabase();
  let orderId: ObjectId;
  await mongoClient.withSession(async (session: any) => {
    await session.withTransaction(async () => {
      const merged = new Map<string, number>();
      for (const item of req.validatedBody.items) {
        merged.set(item.productId, (merged.get(item.productId) || 0) + item.quantity);
      }
      let total = 0;
      const lines: any[] = [];
      for (const [productId, quantity] of merged) {
        const product = await db.collection('products').findOne({ _id: new ObjectId(productId) }, { session });
        if (!product) throw Object.assign(new Error(`Product ${productId} not found`), { status: 404 });
        if (product.stock < quantity) {
          throw Object.assign(new Error(`Insufficient stock for ${product.name}. Available: ${product.stock}, requested: ${quantity}`), { status: 409 });
        }
        total += Number(product.price) * quantity;
        lines.push({
          productId: product._id,
          quantity,
          unitPrice: Number(product.price),
          product: { id: product._id.toString(), name: product.name, sku: product.sku }
        });
      }
      const newOrderId = new ObjectId();
      const orderNumber = `ORD-${newOrderId.toString().slice(-6).toUpperCase()}`;
      await db.collection('orders').insertOne({
        _id: newOrderId,
        orderNumber,
        status: 'PENDING',
        totalAmount: total,
        createdBy: { id: req.user.id, name: req.user.name, email: req.user.email },
        items: lines,
        createdAt: now(),
        updatedAt: now()
      }, { session });
      orderId = newOrderId;
    });
  });
  const order = await db.collection('orders').findOne({ _id: orderId! });
  res.status(201).json({ ...order, id: order!._id.toString() });
}

export async function confirmOrder(req: any, res: any) {
  if (!isObjectId(req.params.id)) return res.status(404).json({ error: 'Order not found' });
  const db = getDatabase();
  const orderId = new ObjectId(req.params.id);
  await mongoClient.withSession(async (session: any) => {
    await session.withTransaction(async () => {
      const order = await db.collection('orders').findOne({ _id: orderId }, { session });
      if (!order) throw Object.assign(new Error('Order not found'), { status: 404 });
      if (order.status !== 'PENDING') throw Object.assign(new Error('Only pending orders can be confirmed'), { status: 409 });
      for (const item of order.items) {
        const product = await db.collection('products').findOne({ _id: item.productId }, { session });
        if (!product) throw Object.assign(new Error(`Product ${item.productId} not found`), { status: 404 });
        if (product.stock < item.quantity) {
          throw Object.assign(new Error(`Insufficient stock for ${product.name}. Available: ${product.stock}, requested: ${item.quantity}`), { status: 409 });
        }
        const deduction = await db.collection('products').updateOne(
          { _id: item.productId, stock: { $gte: item.quantity } },
          { $inc: { stock: -item.quantity }, $set: { updatedAt: now() } },
          { session }
        );
        if (!deduction.modifiedCount) throw Object.assign(new Error(`Insufficient stock for ${product.name}`), { status: 409 });
      }
      await db.collection('orders').updateOne(
        { _id: orderId, status: 'PENDING' },
        { $set: { status: 'COMPLETED', updatedAt: now() } },
        { session }
      );
    });
  });
  const order = await db.collection('orders').findOne({ _id: orderId });
  res.json({ ...order, id: order!._id.toString() });
}

export async function cancelOrder(req: any, res: any) {
  if (!isObjectId(req.params.id)) return res.status(404).json({ error: 'Order not found' });
  const db = getDatabase();
  const orderId = new ObjectId(req.params.id);
  await mongoClient.withSession(async (session: any) => {
    await session.withTransaction(async () => {
      const order = await db.collection('orders').findOne({ _id: orderId }, { session });
      if (!order) throw Object.assign(new Error('Order not found'), { status: 404 });
      if (order.status === 'CANCELLED') throw Object.assign(new Error('Order is already cancelled'), { status: 409 });
      if (order.status === 'COMPLETED') {
        for (const item of order.items) {
          await db.collection('products').updateOne(
            { _id: item.productId },
            { $inc: { stock: item.quantity }, $set: { updatedAt: now() } },
            { session }
          );
        }
      }
      await db.collection('orders').updateOne(
        { _id: orderId },
        { $set: { status: 'CANCELLED', updatedAt: now() } },
        { session }
      );
    });
  });
  const order = await db.collection('orders').findOne({ _id: orderId });
  res.json({ ...order, id: order!._id.toString() });
}
