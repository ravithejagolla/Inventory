import { ObjectId } from 'mongodb';
import { getDatabase } from '../database/mongodb.js';

const isObjectId = (value: string) => /^[a-f\d]{24}$/i.test(value);
const apiProduct = (product: any) => product ? { ...product, id: product._id.toString() } : null;

export async function listProducts(req: any, res: any) {
  const db = getDatabase();
  const page = Math.max(1, Number(req.query.page) || 1);
  const limit = Math.min(100, Math.max(1, Number(req.query.limit) || 10));
  const filter: any = {};
  if (req.query.category) filter.category = req.query.category;
  if (req.query.search) {
    filter.$or = [
      { name: { $regex: req.query.search, $options: 'i' } },
      { sku: { $regex: req.query.search, $options: 'i' } }
    ];
  }
  const [items, total] = await Promise.all([
    db.collection('products').find(filter).sort({ name: 1 }).skip((page - 1) * limit).limit(limit).toArray(),
    db.collection('products').countDocuments(filter)
  ]);
  res.json({ items: items.map(apiProduct), pagination: { page, limit, total, pages: Math.ceil(total / limit) } });
}

export async function getProduct(req: any, res: any) {
  if (!isObjectId(req.params.id)) return res.status(404).json({ error: 'Product not found' });
  const product = await getDatabase().collection('products').findOne({ _id: new ObjectId(req.params.id) });
  if (!product) return res.status(404).json({ error: 'Product not found' });
  res.json(apiProduct(product));
}

export async function createProduct(req: any, res: any) {
  try {
    const result = await getDatabase().collection('products').insertOne({
      ...req.validatedBody,
      lowStockThreshold: req.validatedBody.lowStockThreshold ?? 10,
      createdAt: new Date(),
      updatedAt: new Date()
    });
    const product = await getDatabase().collection('products').findOne({ _id: result.insertedId });
    res.status(201).json(apiProduct(product));
  } catch (error: any) {
    if (error.code === 11000) return res.status(409).json({ error: 'SKU already exists' });
    throw error;
  }
}

export async function updateProduct(req: any, res: any) {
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
}

export async function deleteProduct(req: any, res: any) {
  if (!isObjectId(req.params.id)) return res.status(404).json({ error: 'Product not found' });
  const result = await getDatabase().collection('products').deleteOne({ _id: new ObjectId(req.params.id) });
  if (!result.deletedCount) return res.status(404).json({ error: 'Product not found' });
  res.status(204).send();
}
