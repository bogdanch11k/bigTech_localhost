import { api } from './api';

export const productsService = {
  async getAll(category = '') {
    const params = category && category !== 'Всі товари' ? { category } : {};
    const { data } = await api.get('/products', { params });
    return data;
  },

  async getById(id) {
    const { data } = await api.get(`/products/${id}`);
    return data;
  },

  async getCategories() {
    const { data } = await api.get('/categories');
    return data;
  },

  async create(productData) {
    const { data } = await api.post('/products', productData);
    return data;
  },

  async update(id, productData) {
    const { data } = await api.patch(`/products/${id}`, productData);
    return data;
  }
};