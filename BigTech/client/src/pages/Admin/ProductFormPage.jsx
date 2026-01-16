import React, { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import { Loader2 } from 'lucide-react';

import { productsService } from '../../services/productsService';
import { Button } from '../../components/UI/Button';
import './ProductFormPage.scss';

export const ProductFormPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const isEditMode = !!id;

  const [formData, setFormData] = useState({
    title: '',
    category: '',
    description: '',
    price: '',
    discount: 0,
    stock: '',
    image: ''
  });

  const { data: categories = [] } = useQuery({
    queryKey: ['categories-list'],
    queryFn: productsService.getCategories
  });

  const { data: product, isLoading: isLoadingProduct } = useQuery({
    queryKey: ['product', id],
    queryFn: () => productsService.getById(id),
    enabled: isEditMode,
  });

  useEffect(() => {
    if (product) {
      setFormData({
        title: product.title,
        category: product.category,
        description: product.description,
        price: product.price,
        discount: product.discount,
        stock: product.stock,
        image: product.image
      });
    }
  }, [product]);

  const createMutation = useMutation({
    mutationFn: productsService.create,
    onSuccess: () => {
      queryClient.invalidateQueries(['products']);
      toast.success('Товар успішно створено!');
      navigate('/admin');
    },
    onError: () => toast.error('Помилка при створенні')
  });

  const updateMutation = useMutation({
    mutationFn: (data) => productsService.update(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries(['products']);
      queryClient.invalidateQueries(['product', id]);
      toast.success('Товар оновлено!');
      navigate('/admin');
    },
    onError: () => toast.error('Помилка при оновленні')
  });

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const payload = {
      ...formData,
      price: Number(formData.price),
      discount: Number(formData.discount),
      stock: Number(formData.stock),
    };

    if (isEditMode) {
      updateMutation.mutate(payload);
    } else {
      createMutation.mutate(payload);
    }
  };

  if (isEditMode && isLoadingProduct) return <div>Завантаження даних...</div>;

  return (
    <div className="product-form-page">
      <div className="form-container">
        <h1>{isEditMode ? 'Редагування товару' : 'Створення товару'}</h1>
        <p className="subtitle">{isEditMode ? 'Оновіть інформацію про товар' : 'Заповніть всі поля для створення товару'}</p>

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label>Назва товару *</label>
            <input 
              name="title" 
              value={formData.title} 
              onChange={handleChange} 
              required 
              placeholder="Наприклад: Intel Core i9"
            />
          </div>

          <div className="form-group">
            <label>Категорія *</label>
            <select name="category" value={formData.category} onChange={handleChange} required>
              <option value="">Оберіть категорію</option>
              {categories.map(cat => (
                <option key={cat} value={cat}>{cat}</option>
              ))}
            </select>
          </div>

          <div className="form-group">
            <label>Опис *</label>
            <textarea 
              name="description" 
              value={formData.description} 
              onChange={handleChange} 
              required 
              rows={3}
            />
          </div>

          <div className="form-row">
            <div className="form-group">
              <label>Ціна (грн) *</label>
              <input 
                type="number" 
                name="price" 
                value={formData.price} 
                onChange={handleChange} 
                required 
                min="1"
              />
            </div>
            <div className="form-group">
              <label>Знижка (%)</label>
              <input 
                type="number" 
                name="discount" 
                value={formData.discount} 
                onChange={handleChange} 
                min="0" 
                max="99"
              />
            </div>
          </div>

          {/* Склад */}
          <div className="form-group">
            <label>Кількість на складі *</label>
            <input 
              type="number" 
              name="stock" 
              value={formData.stock} 
              onChange={handleChange} 
              required 
              min="0"
            />
          </div>

          <div className="form-group">
            <label>URL зображення *</label>
            <input 
              type="url" 
              name="image" 
              value={formData.image} 
              onChange={handleChange} 
              required 
              placeholder="https://example.com/image.jpg"
            />
            {formData.image && (
              <div className="image-preview">
                <img src={formData.image} alt="Preview" onError={(e) => e.target.style.display = 'none'} />
              </div>
            )}
          </div>

          <div className="form-actions">
            <Button 
              type="submit" 
              size="lg" 
              isLoading={createMutation.isPending || updateMutation.isPending}
            >
              {isEditMode ? 'Оновити товар' : 'Створити товар'}
            </Button>
            
            <Button 
              type="button" 
              variant="outline" 
              size="lg" 
              onClick={() => navigate('/admin')}
            >
              Скасувати
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
};