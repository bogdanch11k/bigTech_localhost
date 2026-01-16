import mongoose from 'mongoose';

const orderSchema = new mongoose.Schema({
  // Хто замовив (посилання на User)
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  // Що замовили (масив товарів)
  orderItems: [
    {
      title: { type: String, required: true },
      qty: { type: Number, required: true },
      image: { type: String, required: true },
      price: { type: Number, required: true },
      product: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Product',
        required: true
      }
    }
  ],
  // Куди відправляти
  shippingAddress: {
    address: { type: String, required: true },
    city: { type: String, required: true },
    postalCode: { type: String, required: true },
    country: { type: String, required: true }
  },
  // Гроші
  totalPrice: {
    type: Number,
    required: true,
    default: 0.0
  },
  // Статус (оброблено чи ні)
  isPaid: {
    type: Boolean,
    required: true,
    default: false
  },
  isDelivered: {
    type: Boolean,
    required: true,
    default: false
  }
}, {
  timestamps: true // Дата створення замовлення
});

export default mongoose.model('Order', orderSchema);