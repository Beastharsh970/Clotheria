import express from 'express';
import { body, validationResult } from 'express-validator';
import CartItem from '../models/CartItem.js';
import Product from '../models/Product.js';
import { authenticate } from '../middleware/auth.js';

const router = express.Router();

// Get cart
router.get('/', authenticate, async (req, res) => {
  try {
    const cartItems = await CartItem.find({ user_id: req.user.id })
      .populate('product_id', 'name price image_url stock');

    const items = cartItems.map(item => ({
      _id: item._id,
      product_id: item.product_id._id,
      quantity: item.quantity,
      size: item.size,
      color: item.color,
      product: {
        _id: item.product_id._id,
        id: item.product_id._id,
        name: item.product_id.name,
        price: item.product_id.price,
        image_url: item.product_id.image_url,
        stock: item.product_id.stock
      }
    }));

    const total = items.reduce((sum, item) => sum + (item.product.price * item.quantity), 0);

    res.json({
      items,
      total,
      item_count: items.length
    });
  } catch (error) {
    console.error('Cart fetch error:', error);
    res.status(500).json({ detail: 'Error fetching cart' });
  }
});

// Add to cart (simple endpoint for frontend)
router.post('/add', authenticate, [
  body('productId').notEmpty().withMessage('Product ID is required'),
  body('quantity').optional().isInt({ min: 1 }).withMessage('Quantity must be at least 1')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ message: errors.array()[0].msg });
    }

    const { productId, quantity = 1, size, color } = req.body;

    // Check if product exists and is in stock
    const product = await Product.findById(productId);
    if (!product) {
      return res.status(404).json({ message: 'Product not found' });
    }

    if (product.stock < quantity) {
      return res.status(400).json({ message: 'Insufficient stock' });
    }

    // Check if item already exists in cart
    let cartItem = await CartItem.findOne({
      user_id: req.user.id,
      product_id: productId,
      size: size || null,
      color: color || null
    });

    if (cartItem) {
      cartItem.quantity += quantity;
      await cartItem.save();
    } else {
      cartItem = new CartItem({
        user_id: req.user.id,
        product_id: productId,
        quantity,
        size,
        color
      });
      await cartItem.save();
    }

    res.status(201).json({ message: 'Added to cart', item: cartItem });
  } catch (error) {
    console.error('Add to cart error:', error);
    res.status(500).json({ message: 'Error adding to cart' });
  }
});

// Add to cart
router.post('/items', authenticate, [
  body('product_id').notEmpty().withMessage('Product ID is required'),
  body('quantity').isInt({ min: 1 }).withMessage('Quantity must be at least 1')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ detail: errors.array()[0].msg });
    }

    const { product_id, quantity, size, color } = req.body;

    // Check if product exists and is in stock
    const product = await Product.findById(product_id);
    if (!product) {
      return res.status(404).json({ detail: 'Product not found' });
    }

    if (product.stock < quantity) {
      return res.status(400).json({ detail: 'Insufficient stock' });
    }

    // Check if item already exists in cart
    let cartItem = await CartItem.findOne({
      user_id: req.user.id,
      product_id,
      size: size || null,
      color: color || null
    });

    if (cartItem) {
      cartItem.quantity += quantity;
      await cartItem.save();
    } else {
      cartItem = new CartItem({
        user_id: req.user.id,
        product_id,
        quantity,
        size,
        color
      });
      await cartItem.save();
    }

    res.status(201).json(cartItem);
  } catch (error) {
    console.error('Add to cart error:', error);
    res.status(500).json({ detail: 'Error adding to cart' });
  }
});

// Update cart item
router.put('/items/:id', authenticate, [
  body('quantity').isInt({ min: 1 }).withMessage('Quantity must be at least 1')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ detail: errors.array()[0].msg });
    }

    const cartItem = await CartItem.findOne({
      _id: req.params.id,
      user_id: req.user.id
    }).populate('product_id');

    if (!cartItem) {
      return res.status(404).json({ detail: 'Cart item not found' });
    }

    const { quantity } = req.body;

    // Check stock
    if (cartItem.product_id.stock < quantity) {
      return res.status(400).json({ detail: 'Insufficient stock' });
    }

    cartItem.quantity = quantity;
    await cartItem.save();

    res.json(cartItem);
  } catch (error) {
    res.status(500).json({ detail: 'Error updating cart item' });
  }
});

// Update cart quantity (simple endpoint)
router.put('/update', authenticate, [
  body('productId').notEmpty().withMessage('Product ID is required'),
  body('quantity').isInt({ min: 1 }).withMessage('Quantity must be at least 1')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ message: errors.array()[0].msg });
    }

    const { productId, quantity } = req.body;

    const cartItem = await CartItem.findOne({
      user_id: req.user.id,
      product_id: productId
    }).populate('product_id');

    if (!cartItem) {
      return res.status(404).json({ message: 'Cart item not found' });
    }

    // Check stock
    if (cartItem.product_id.stock < quantity) {
      return res.status(400).json({ message: 'Insufficient stock' });
    }

    cartItem.quantity = quantity;
    await cartItem.save();

    res.json({ message: 'Cart updated', item: cartItem });
  } catch (error) {
    res.status(500).json({ message: 'Error updating cart' });
  }
});

// Remove from cart by product ID
router.delete('/remove/:productId', authenticate, async (req, res) => {
  try {
    const cartItem = await CartItem.findOneAndDelete({
      product_id: req.params.productId,
      user_id: req.user.id
    });

    if (!cartItem) {
      return res.status(404).json({ message: 'Cart item not found' });
    }

    res.json({ message: 'Item removed from cart' });
  } catch (error) {
    res.status(500).json({ message: 'Error removing cart item' });
  }
});

// Remove from cart
router.delete('/items/:id', authenticate, async (req, res) => {
  try {
    const cartItem = await CartItem.findOneAndDelete({
      _id: req.params.id,
      user_id: req.user.id
    });

    if (!cartItem) {
      return res.status(404).json({ detail: 'Cart item not found' });
    }

    res.json({ message: 'Item removed from cart' });
  } catch (error) {
    res.status(500).json({ detail: 'Error removing cart item' });
  }
});

// Clear cart
router.delete('/clear', authenticate, async (req, res) => {
  try {
    await CartItem.deleteMany({ user_id: req.user.id });
    res.json({ message: 'Cart cleared' });
  } catch (error) {
    res.status(500).json({ message: 'Error clearing cart' });
  }
});

// Clear cart (alternative endpoint)
router.delete('/', authenticate, async (req, res) => {
  try {
    await CartItem.deleteMany({ user_id: req.user.id });
    res.json({ message: 'Cart cleared' });
  } catch (error) {
    res.status(500).json({ detail: 'Error clearing cart' });
  }
});

export default router;
