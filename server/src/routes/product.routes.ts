import express from 'express';
import { auth, validate } from '../middleware/middleware.js';
import { productSchema } from '../validators/schemas.js';
import { listProducts, getProduct, createProduct, updateProduct, deleteProduct } from '../controllers/product.controller.js';

const router = express.Router();

router.get('/', auth(), listProducts);
router.get('/:id', auth(), getProduct);
router.post('/', auth('ADMIN'), validate(productSchema), createProduct);
router.put('/:id', auth('ADMIN'), validate(productSchema), updateProduct);
router.delete('/:id', auth('ADMIN'), deleteProduct);

export default router;
