import express from 'express';
import { ObjectId } from 'mongodb';
import { auth, validate } from '../middleware/middleware.js';
import { productSchema } from '../validators/schemas.js';
import { getDatabase } from '../database/mongodb.js';

const router = express.Router();
const isObjectId = (value: string) => /^[a-f\d]{24}$/i.test(value);
const apiProduct = (product: any) => product ? { ...product, id: product._id.toString() } : null;

router.get('/', auth(), async (req: any, res: any) => {
  const db = getDatabase();
  const page = Math.max(1, Number(req.query.page) || 1);
  const limit = Math.min(100, Math.max(1, Number(req.query.limit) || 10));
  const filter: any = {};
  if (req.query.category) filter.category = req.query.category;
  if (req.query.search) filter.$or = [
    { name: { $regex: req.query.search, $options: 'i' } },
    { sku: { $regex: req.query.search, $options: 'i' } }
  ];
  const [items, total] = await Promise.all([
    db.collection('products').find(filter).sort({ name: 1 }).skip((page - 1) * limit).limit(limit).toArray(),
    db.collection('products').countDocuments(filter)
  ]);
  res.json({ items: items.map(apiProduct), pagination: { page, limit, total, pages: Math.ceil(total / limit) } });
});

router.get('/:id', auth(), async (req: any, res: any) => {
  if (!isObjectId(req.params.id)) return res.status(404).json({ error: 'Product not found' });
  const product = await getDatabase().collection('products').findOne({ _id: new ObjectId(req.params.id) });
  if (!product) return res.status(404).json({ error: 'Product not found' });
  res.json(apiProduct(product));
});

router.post('/', auth('ADMIN'), validate(productSchema), async (req: any, res: any) => {
  try {
    const result = await getDatabase().collection('products').insertOne({
      ...req.validatedBody,
      lowStockThreshold: req.validatedBody.lowStockThreshold ?? 10,
      createdAt: new Date(), updatedAt: new Date()
    });
    const product = await getDatabase().collection('products').findOne({ _id: result.insertedId });
    res.status(201).json(apiProduct(product));
  } catch (error: any) {
    if (error.code === 11000) return res.status(409).json({ error: 'SKU already exists' });
    throw error;
  }
});

router.put('/:id', auth('ADMIN'), validate(productSchema), async (req: any, res: any) => {
  if (!isObjectId(req.params.id)) return res.status(404).json({ error: 'Product not found' });
  try {
    const result = await getDatabase().collection('products').findOneAndUpdate(
      { _id: new ObjectId(req.params.id) },
      { $set: { ...req.validatedBody, lowStockThreshold: req.validatedBody.lowStockThreshold ?? 10, updatedAt: new Date() } },
      { returnDocument: 'after' }
    );
    if (!result) return res.status(404).json({ error: 'Product not found' });
    res.json(apiProduct(result));
  } catch (error: any) {
    if (error.code === 11000) return res.status(409).json({ error: 'SKU already exists' });
    throw error;
  }
});

router.delete('/:id', auth('ADMIN'), async (req: any, res: any) => {
  if (!isObjectId(req.params.id)) return res.status(404).json({ error: 'Product not found' });
  const result = await getDatabase().collection('products').deleteOne({ _id: new ObjectId(req.params.id) });
  if (!result.deletedCount) return res.status(404).json({ error: 'Product not found' });
  res.status(204).send();
});

export default router;
