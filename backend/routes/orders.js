import express from 'express';
import Order from '../models/Order.js';
import OrderItem from '../models/OrderItem.js';
import CartItem from '../models/CartItem.js';
import Product from '../models/Product.js';
import User from '../models/User.js';
import { authenticate } from '../middleware/auth.js';

const router = express.Router();

// Create order / Checkout
router.post('/checkout', authenticate, async (req, res) => {
  try {
    const { payment_method = 'paypal', return_url, cancel_url, coupon_code, final_total } = req.body;

    // Get cart items
    const cartItems = await CartItem.find({ user_id: req.user.id })
      .populate('product_id');

    if (cartItems.length === 0) {
      return res.status(400).json({ detail: 'Cart is empty' });
    }

    // Calculate total
    let totalAmount = 0;
    for (const item of cartItems) {
      totalAmount += item.product_id.price * item.quantity;
      
      // Check stock
      if (item.product_id.stock < item.quantity) {
        return res.status(400).json({ 
          detail: `Insufficient stock for ${item.product_id.name}` 
        });
      }
    }

    // Apply discount if coupon provided
    if (final_total) {
      totalAmount = final_total;
    }

    // Get user info for shipping
    const user = await User.findById(req.user.id);

    // Create order
    const order = new Order({
      user_id: req.user.id,
      total_amount: totalAmount,
      payment_intent_id: `mock_${Date.now()}`,
      payment_method,
      shipping_address: {
        address: user.address || '',
        city: user.city || '',
        country: user.country || '',
        phone: user.phone || ''
      }
    });

    await order.save();

    // Create order items
    for (const cartItem of cartItems) {
      const orderItem = new OrderItem({
        order_id: order._id,
        product_id: cartItem.product_id._id,
        quantity: cartItem.quantity,
        price: cartItem.product_id.price,
        size: cartItem.size,
        color: cartItem.color
      });
      await orderItem.save();

      // Update product stock
      await Product.findByIdAndUpdate(
        cartItem.product_id._id,
        { $inc: { stock: -cartItem.quantity } }
      );
    }

    // Clear cart
    await CartItem.deleteMany({ user_id: req.user.id });

    // For PayPal, return approval URL (mock)
    if (payment_method === 'paypal') {
      res.json({
        order_id: order._id,
        total_amount: totalAmount,
        approval_url: `${return_url}?order_id=${order._id}`,
        payment_intent_id: order.payment_intent_id
      });
    } else {
      res.json({
        order_id: order._id,
        total_amount: totalAmount,
        payment_intent_id: order.payment_intent_id,
        status: 'created'
      });
    }
  } catch (error) {
    console.error('Checkout error:', error);
    res.status(500).json({ detail: 'Error processing checkout' });
  }
});

// Get user orders
router.get('/', authenticate, async (req, res) => {
  try {
    const { skip = 0, limit = 20 } = req.query;

    const orders = await Order.find({ user_id: req.user.id })
      .sort({ createdAt: -1 })
      .skip(parseInt(skip))
      .limit(parseInt(limit));

    // Get order items for each order
    const ordersWithItems = await Promise.all(
      orders.map(async (order) => {
        const items = await OrderItem.find({ order_id: order._id })
          .populate('product_id', 'name image_url');

        return {
          id: order._id,
          total_amount: order.total_amount,
          status: order.status,
          created_at: order.createdAt,
          payment_intent_id: order.payment_intent_id,
          item_count: items.length,
          items: items.map(item => ({
            id: item._id,
            product_id: item.product_id._id,
            product_name: item.product_id.name,
            quantity: item.quantity,
            price: item.price,
            image_url: item.product_id.image_url,
            size: item.size,
            color: item.color
          }))
        };
      })
    );

    res.json(ordersWithItems);
  } catch (error) {
    console.error('Orders fetch error:', error);
    res.status(500).json({ detail: 'Error fetching orders' });
  }
});

// Get single order details
router.get('/:id', authenticate, async (req, res) => {
  try {
    const order = await Order.findOne({
      _id: req.params.id,
      user_id: req.user.id
    });

    if (!order) {
      return res.status(404).json({ detail: 'Order not found' });
    }

    const items = await OrderItem.find({ order_id: order._id })
      .populate('product_id', 'name image_url');

    const orderDetails = {
      id: order._id,
      total_amount: order.total_amount,
      status: order.status,
      created_at: order.createdAt,
      payment_intent_id: order.payment_intent_id,
      payment_method: order.payment_method,
      shipping_address: order.shipping_address,
      items: items.map(item => ({
        id: item._id,
        product_id: item.product_id._id,
        product_name: item.product_id.name,
        quantity: item.quantity,
        price: item.price,
        image_url: item.product_id.image_url,
        size: item.size,
        color: item.color
      }))
    };

    res.json(orderDetails);
  } catch (error) {
    console.error('Order details error:', error);
    res.status(500).json({ detail: 'Error fetching order details' });
  }
});

// Cancel order
router.put('/:id/cancel', authenticate, async (req, res) => {
  try {
    const order = await Order.findOne({
      _id: req.params.id,
      user_id: req.user.id
    });

    if (!order) {
      return res.status(404).json({ detail: 'Order not found' });
    }

    if (order.status === 'delivered' || order.status === 'cancelled') {
      return res.status(400).json({ detail: 'Order cannot be cancelled' });
    }

    // Restore product stock
    const orderItems = await OrderItem.find({ order_id: order._id });
    for (const item of orderItems) {
      await Product.findByIdAndUpdate(
        item.product_id,
        { $inc: { stock: item.quantity } }
      );
    }

    order.status = 'cancelled';
    await order.save();

    res.json({ message: 'Order cancelled successfully' });
  } catch (error) {
    res.status(500).json({ detail: 'Error cancelling order' });
  }
});

// Update order status (vendor/admin only)
router.put('/:id/status', authenticate, async (req, res) => {
  try {
    const { status } = req.body;
    
    if (!['created', 'confirmed', 'shipped', 'delivered', 'cancelled'].includes(status)) {
      return res.status(400).json({ detail: 'Invalid status' });
    }

    const order = await Order.findById(req.params.id);

    if (!order) {
      return res.status(404).json({ detail: 'Order not found' });
    }

    order.status = status;
    await order.save();

    res.json({ message: 'Order status updated', order });
  } catch (error) {
    res.status(500).json({ detail: 'Error updating order status' });
  }
});

export default router;
