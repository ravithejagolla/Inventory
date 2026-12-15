import { z } from 'zod';

export const registerSchema = z.object({
  name: z.string({ required_error: 'Name is required' })
    .trim()
    .min(2, 'Name must be at least 2 characters')
    .max(100, 'Name must not exceed 100 characters'),
  email: z.string({ required_error: 'Email is required' })
    .trim()
    .email('Enter a valid email address')
    .toLowerCase(),
  password: z.string({ required_error: 'Password is required' })
    .min(6, 'Password must be at least 6 characters')
    .max(72, 'Password must not exceed 72 characters')
});
export const loginSchema = z.object({
  email: z.string({ required_error: 'Email is required' })
    .trim()
    .email('Enter a valid email address')
    .toLowerCase(),
  password: z.string({ required_error: 'Password is required' })
    .min(1, 'Password is required')
});
export const productSchema = z.object({
  name: z.string({ required_error: 'Product name is required' })
    .trim().min(1, 'Product name is required').max(150, 'Product name must not exceed 150 characters'),
  sku: z.string({ required_error: 'SKU is required' })
    .trim().min(1, 'SKU is required').max(80, 'SKU must not exceed 80 characters'),
  category: z.string({ required_error: 'Category is required' })
    .trim().min(1, 'Category is required').max(80, 'Category must not exceed 80 characters'),
  description: z.string().trim().max(2000).optional().nullable(),
  price: z.coerce.number({ required_error: 'Price is required', invalid_type_error: 'Price must be a number' })
    .finite('Price must be a valid number').nonnegative('Price cannot be negative'),
  stock: z.coerce.number({ required_error: 'Stock is required', invalid_type_error: 'Stock must be a whole number' })
    .int('Stock must be a whole number').nonnegative('Stock cannot be negative'),
  lowStockThreshold: z.coerce.number({ invalid_type_error: 'Low-stock threshold must be a whole number' })
    .int('Low-stock threshold must be a whole number').nonnegative('Low-stock threshold cannot be negative').optional()
});
export const orderSchema = z.object({
  items: z.array(z.object({
    productId: z.string({ required_error: 'Product ID is required' })
      .regex(/^[a-f\d]{24}$/i, 'Product ID must be a valid 24-character MongoDB ID'),
    quantity: z.coerce.number({ required_error: 'Quantity is required', invalid_type_error: 'Quantity must be a whole number' })
      .int('Quantity must be a whole number').positive('Quantity must be greater than zero')
  }), { required_error: 'Items are required' }).min(1, 'At least one product is required')
});
