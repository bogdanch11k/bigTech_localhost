import React from 'react';
import { Link } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Plus, Package, AlertCircle, CheckCircle, TrendingDown } from 'lucide-react';
import toast from 'react-hot-toast';

import { productsService } from '../../services/productsService';
import { api } from '../../services/api';
import { AdminProductCard } from '../../components/Shop/AdminProductCard';
import { Button } from '../../components/UI/Button';
import './AdminPage.scss';

export const AdminPage = () => {
  const queryClient = useQueryClient();

  const { data: products, isLoading } = useQuery({
    queryKey: ['products'],
    queryFn: () => productsService.getAll(),
  });

  const deleteMutation = useMutation({
    mutationFn: async (id) => {
      await api.delete(`/products/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries(['products']);
      toast.success('Товар видалено');
    },
    onError: () => {
      toast.error('Помилка видалення');
    }
  });

  const handleDelete = (id) => {
    if (window.confirm('Ви впевнені, що хочете видалити цей товар?')) {
      deleteMutation.mutate(id);
    }
  };

  if (isLoading) return <div>Завантаження адмінки...</div>;

  const stats = {
    total: products?.length || 0,
    inStock: products?.filter(p => p.stock > 0).length || 0,
    outOfStock: products?.filter(p => p.stock === 0).length || 0,
    withDiscount: products?.filter(p => p.discount > 0).length || 0
  };

  return (
    <div className="admin-page">
      <div className="admin-header">
        <div>
          <h1>Адмін-панель</h1>
          <p>Управління товарами магазину</p>
        </div>
        <Link to="/admin/create">
          <Button><Plus size={18} /> Створити товар</Button>
        </Link>
      </div>

      <div className="stats-grid">
        <div className="stat-card">
          <div className="icon-box blue"><Package size={24}/></div>
          <div>
            <h3>{stats.total}</h3>
            <span>Всього товарів</span>
          </div>
        </div>
        <div className="stat-card">
          <div className="icon-box green"><CheckCircle size={24}/></div>
          <div>
            <h3>{stats.inStock}</h3>
            <span>В наявності</span>
          </div>
        </div>
        <div className="stat-card">
          <div className="icon-box red"><AlertCircle size={24}/></div>
          <div>
            <h3>{stats.outOfStock}</h3>
            <span>Немає на складі</span>
          </div>
        </div>
        <div className="stat-card">
          <div className="icon-box orange"><TrendingDown size={24}/></div>
          <div>
            <h3>{stats.withDiscount}</h3>
            <span>Зі знижкою</span>
          </div>
        </div>
      </div>

      <div className="admin-products-list">
        {products?.map(product => (
          <AdminProductCard 
            key={product._id} 
            product={product} 
            onDelete={handleDelete}
            isDeleting={deleteMutation.isPending}
          />
        ))}
      </div>
    </div>
  );
};