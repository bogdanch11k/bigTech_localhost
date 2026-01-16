import express from 'express';
import Order from '../models/Order.js';
import Product from '../models/Product.js';

const router = express.Router();

router.post('/', async (req, res) => {
  try {
    const { orderItems, shippingAddress, totalPrice, userId } = req.body;

    if (orderItems && orderItems.length === 0) {
      return res.status(400).json({ message: 'Кошик порожній' });
    } else {
      const order = new Order({
        user: userId,
        orderItems,
        shippingAddress,
        totalPrice
      });

      const createdOrder = await order.save();

      for (const item of orderItems) {
        await Product.findByIdAndUpdate(item.product, {
          $inc: { stock: -item.qty }
        });
      }

      res.status(201).json(createdOrder);
    }
  } catch (err) {
    res.status(500).json({ message: 'Помилка створення', error: err.message });
  }
});

router.get('/my/:userId', async (req, res) => {
  try {
    const orders = await Order.find({ user: req.params.userId }).sort({ createdAt: -1 });
    res.json(orders);
  } catch (err) {
    res.status(500).json({ message: 'Помилка отримання' });
  }
});

router.get('/', async (req, res) => {
  try {
    const orders = await Order.find({})
      .populate('user', 'name email')
      .sort({ createdAt: -1 });
    res.json(orders);
  } catch (err) {
    res.status(500).json({ message: 'Помилка отримання всіх замовлень' });
  }
});

router.put('/:id', async (req, res) => {
  try {
    const order = await Order.findById(req.params.id);

    if (order) {
      if (req.body.isPaid !== undefined) {
        order.isPaid = req.body.isPaid;
        order.paidAt = req.body.isPaid ? Date.now() : null;
      }

      if (req.body.isDelivered !== undefined) {
        order.isDelivered = req.body.isDelivered;
        order.deliveredAt = req.body.isDelivered ? Date.now() : null;
      }

      const updatedOrder = await order.save();
      res.json(updatedOrder);
    } else {
      res.status(404).json({ message: 'Замовлення не знайдено' });
    }
  } catch (err) {
    res.status(500).json({ message: 'Помилка оновлення статусу', error: err.message });
  }
});

export default router;