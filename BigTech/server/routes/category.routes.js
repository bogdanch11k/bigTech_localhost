import express from 'express';
import Category from '../models/Category.js';

const router = express.Router();

router.get('/', async (req, res) => {
  try {
    const categories = await Category.find();
    res.json(categories);
  } catch (err) {
    res.status(500).json({ message: 'Помилка сервера' });
  }
});

router.post('/', async (req, res) => {
  try {
    const { name } = req.body;
    if (!name) return res.status(400).json({ message: 'Назва обов’язкова' });

    const existing = await Category.findOne({ name });
    if (existing) return res.status(400).json({ message: 'Така категорія вже є' });

    const newCategory = new Category({ name });
    await newCategory.save();
    
    res.status(201).json(newCategory);
  } catch (err) {
    res.status(500).json({ message: 'Помилка при створенні' });
  }
});

router.delete('/:id', async (req, res) => {
  try {
    await Category.findByIdAndDelete(req.params.id);
    res.json({ message: 'Категорію видалено' });
  } catch (err) {
    res.status(500).json({ message: 'Помилка видалення' });
  }
});

export default router;