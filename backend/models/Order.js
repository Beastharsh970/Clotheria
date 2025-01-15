import mongoose from 'mongoose';

const orderSchema = new mongoose.Schema({
  user_id: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  total_amount: {
    type: Number,
    required: true,
    min: 0
  },
  status: {
    type: String,
    enum: ['created', 'confirmed', 'shipped', 'delivered', 'cancelled'],
    default: 'created'
  },
  payment_intent_id: {
    type: String,
    required: true
  },
  payment_method: {
    type: String,
    enum: ['paypal', 'stripe', 'cod'],
    default: 'paypal'
  },
  shipping_address: {
    address: String,
    city: String,
    country: String,
    phone: String
  }
}, {
  timestamps: true
});

export default mongoose.model('Order', orderSchema);
