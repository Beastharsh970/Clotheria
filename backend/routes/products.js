import express from 'express';
import { body, validationResult } from 'express-validator';
import Product from '../models/Product.js';
import { authenticate, isVendor } from '../middleware/auth.js';

const router = express.Router();

// Get all products with filters
router.get('/', async (req, res) => {
  try {
    const { skip = 0, limit = 20, category, search, min_price, max_price, sizes, colors, is_featured } = req.query;

    let query = { is_active: true };

    if (category && category !== 'all') {
      query.category = category;
    }

    if (search) {
      query.$text = { $search: search };
    }

    if (min_price || max_price) {
      query.price = {};
      if (min_price) query.price.$gte = parseFloat(min_price);
      if (max_price) query.price.$lte = parseFloat(max_price);
    }

    if (sizes) {
      query.sizes = { $in: sizes.split(',') };
    }

    if (colors) {
      query.colors = { $in: colors.split(',') };
    }

    if (is_featured === 'true') {
      query.is_featured = true;
    }

    const products = await Product.find(query)
      .populate('vendor_id', 'username email')
      .skip(parseInt(skip))
      .limit(parseInt(limit))
      .sort({ createdAt: -1 });

    const total = await Product.countDocuments(query);

    res.json({
      products,
      total,
      skip: parseInt(skip),
      limit: parseInt(limit)
    });
  } catch (error) {
    console.error('Products fetch error:', error);
    res.status(500).json({ detail: 'Error fetching products' });
  }
});

// Get single product
router.get('/:id', async (req, res) => {
  try {
    const product = await Product.findOne({ _id: req.params.id, is_active: true })
      .populate('vendor_id', 'username email');

    if (!product) {
      return res.status(404).json({ detail: 'Product not found' });
    }

    res.json(product);
  } catch (error) {
    res.status(500).json({ detail: 'Error fetching product' });
  }
});

// Create product (vendor only)
router.post('/', authenticate, isVendor, [
  body('name').trim().notEmpty().withMessage('Name is required'),
  body('description').trim().notEmpty().withMessage('Description is required'),
  body('price').isFloat({ min: 0 }).withMessage('Price must be a positive number'),
  body('stock').isInt({ min: 0 }).withMessage('Stock must be a non-negative integer'),
  body('category').isIn(['Men', 'Women', 'Kids', 'Accessories', 'Footwear', 'Sportswear', 'Formal', 'Casual', 'Winter', 'Summer']).withMessage('Invalid category')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ detail: errors.array()[0].msg });
    }

    const productData = {
      ...req.body,
      vendor_id: req.user.id
    };

    const product = new Product(productData);
    await product.save();

    res.status(201).json(product);
  } catch (error) {
    console.error('Product creation error:', error);
    res.status(500).json({ detail: 'Error creating product' });
  }
});

// Update product (vendor only)
router.put('/:id', authenticate, isVendor, async (req, res) => {
  try {
    const product = await Product.findById(req.params.id);

    if (!product) {
      return res.status(404).json({ detail: 'Product not found' });
    }

    if (product.vendor_id.toString() !== req.user.id && req.user.role !== 'admin') {
      return res.status(403).json({ detail: 'Not authorized to update this product' });
    }

    const allowedUpdates = ['name', 'description', 'price', 'stock', 'category', 'image_url', 'images', 'sizes', 'colors', 'material', 'brand', 'is_featured'];
    allowedUpdates.forEach(field => {
      if (req.body[field] !== undefined) {
        product[field] = req.body[field];
      }
    });

    await product.save();

    res.json(product);
  } catch (error) {
    console.error('Product update error:', error);
    res.status(500).json({ detail: 'Error updating product' });
  }
});

// Delete product (vendor only)
router.delete('/:id', authenticate, isVendor, async (req, res) => {
  try {
    const product = await Product.findById(req.params.id);

    if (!product) {
      return res.status(404).json({ detail: 'Product not found' });
    }

    if (product.vendor_id.toString() !== req.user.id && req.user.role !== 'admin') {
      return res.status(403).json({ detail: 'Not authorized to delete this product' });
    }

    product.is_active = false;
    await product.save();

    res.json({ message: 'Product deleted successfully' });
  } catch (error) {
    res.status(500).json({ detail: 'Error deleting product' });
  }
});

// Get vendor's products
router.get('/vendor/my-products', authenticate, isVendor, async (req, res) => {
  try {
    const products = await Product.find({ vendor_id: req.user.id })
      .sort({ createdAt: -1 });

    res.json(products);
  } catch (error) {
    res.status(500).json({ detail: 'Error fetching vendor products' });
  }
});

export default router;
