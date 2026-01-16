import React, { useState, useEffect } from 'react';
import axios from 'axios';
import toast from 'react-hot-toast';
import './AdminPage.scss';

const AdminPage = () => {
  const [activeTab, setActiveTab] = useState('orders');
  
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [orders, setOrders] = useState([]);
  
  const [editId, setEditId] = useState(null);

  const [form, setForm] = useState({
    title: '', price: '', image: '', category: '', stock: '', description: ''
  });
  
  const [catName, setCatName] = useState('');

  useEffect(() => {
    fetchProducts();
    fetchCategories();
    fetchOrders();
  }, []);


  const fetchProducts = async () => {
    try {
      const res = await axios.get('http://localhost:5000/api/products');
      setProducts(res.data);
    } catch (err) { console.error(err); }
  };

  const fetchCategories = async () => {
    try {
      const res = await axios.get('http://localhost:5000/api/categories');
      setCategories(res.data);
      if (res.data.length > 0 && !form.category && !editId) {
         setForm(prev => ({ ...prev, category: res.data[0].name }));
      }
    } catch (err) { console.error(err); }
  };

  const fetchOrders = async () => {
    try {
      const res = await axios.get('http://localhost:5000/api/orders');
      setOrders(res.data);
    } catch (err) { console.error(err); }
  };

  // --- ОБРОБНИКИ ТОВАРІВ ---
  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleProductSubmit = async (e) => {
    e.preventDefault();
    try {
      const productData = {
        ...form,
        category: form.category || (categories.length > 0 ? categories[0].name : 'Інше'),
        stock: Number(form.stock), // Переконуємось, що це число
        price: Number(form.price)
      };

      if (editId) {
        // РЕДАГУВАННЯ (PUT)
        await axios.put(`http://localhost:5000/api/products/${editId}`, productData);
        toast.success('Товар оновлено! 🔄');
        setEditId(null); // Вихід з режиму редагування
      } else {
        // СТВОРЕННЯ (POST)
        await axios.post('http://localhost:5000/api/products', productData);
        toast.success('Товар додано!');
      }

      // Очищення форми
      setForm({ title: '', price: '', image: '', category: categories[0]?.name || '', stock: '', description: '' });
      fetchProducts();
    } catch (err) { 
      toast.error('Помилка збереження'); 
      console.error(err);
    }
  };

  // Клік на олівець (Редагування)
  const handleEditClick = (product) => {
    setEditId(product._id);
    setForm({
      title: product.title,
      price: product.price,
      image: product.image,
      category: product.category,
      stock: product.stock,
      description: product.description || ''
    });
    window.scrollTo({ top: 0, behavior: 'smooth' }); // Скрол вгору до форми
  };

  // Клік на "Скасувати"
  const handleCancelEdit = () => {
    setEditId(null);
    setForm({ title: '', price: '', image: '', category: categories[0]?.name || '', stock: '', description: '' });
  };

  const handleDeleteProduct = async (id) => {
    if (!window.confirm('Видалити цей товар?')) return;
    try {
      await axios.delete(`http://localhost:5000/api/products/${id}`);
      fetchProducts();
      toast.success('Товар видалено');
    } catch (err) { toast.error('Помилка видалення'); }
  };

  // --- ОБРОБНИКИ ЗАМОВЛЕНЬ (ЗМІНА СТАТУСУ) ---
  const updateOrderStatus = async (id, field, value) => {
    try {
      await axios.put(`http://localhost:5000/api/orders/${id}`, { [field]: value });
      toast.success('Статус оновлено!');
      fetchOrders(); // Оновлюємо таблицю, щоб побачити зміни
    } catch (err) {
      toast.error('Помилка оновлення статусу');
      console.error(err);
    }
  };

  // --- ОБРОБНИКИ КАТЕГОРІЙ ---
  const handleCategorySubmit = async (e) => {
    e.preventDefault();
    if (!catName.trim()) return;
    try {
      await axios.post('http://localhost:5000/api/categories', { name: catName });
      toast.success('Категорію створено!');
      setCatName('');
      fetchCategories();
    } catch (err) { toast.error('Помилка створення'); }
  };

  const handleDeleteCategory = async (id) => {
    if (!window.confirm('Видалити категорію?')) return;
    try {
      await axios.delete(`http://localhost:5000/api/categories/${id}`);
      fetchCategories();
    } catch (err) { toast.error('Помилка видалення'); }
  };

  return (
    <div className="admin-page">
      <div className="admin-container">
        <h1>Панель Адміністратора</h1>
        
        {/* Вкладки */}
        <div className="admin-tabs">
          <button className={`tab-btn ${activeTab === 'orders' ? 'active' : ''}`} onClick={() => setActiveTab('orders')}>Замовлення</button>
          <button className={`tab-btn ${activeTab === 'products' ? 'active' : ''}`} onClick={() => setActiveTab('products')}>Товари</button>
          <button className={`tab-btn ${activeTab === 'categories' ? 'active' : ''}`} onClick={() => setActiveTab('categories')}>Категорії</button>
        </div>

        <div className="admin-content">
          
          {/* === Вкладка: ЗАМОВЛЕННЯ === */}
          {activeTab === 'orders' && (
            <div className="orders-panel">
              {/* Статистика */}
              <div className="stats-grid">
                <div className="stat-card">
                  <div className="stat-icon">$</div>
                  <div className="stat-info">
                    <h3>Дохід</h3>
                    <p>{orders.reduce((acc, order) => acc + order.totalPrice, 0).toLocaleString()} ₴</p>
                  </div>
                </div>
                <div className="stat-card">
                  <div className="stat-icon">#</div>
                  <div className="stat-info">
                    <h3>Замовлень</h3>
                    <p>{orders.length}</p>
                  </div>
                </div>
                <div className="stat-card">
                  <div className="stat-icon">*</div>
                  <div className="stat-info">
                    <h3>Середній чек</h3>
                    <p>{orders.length > 0 ? Math.round(orders.reduce((acc, o) => acc + o.totalPrice, 0) / orders.length).toLocaleString() : 0} ₴</p>
                  </div>
                </div>
              </div>

              <div className="table-card">
                <h3>Всі замовлення</h3>
                <div className="table-responsive">
                  <table className="admin-table">
                    <thead>
                      <tr>
                        <th>Замовлення</th>
                        <th>Клієнт</th>
                        <th>Товари</th>
                        <th>Сума</th>
                        <th>Статус</th>
                      </tr>
                    </thead>
                    <tbody>
                      {orders.map((order) => (
                        <tr key={order._id}>
                          <td>
                            <div className="order-id-badge">#{order._id.slice(-6)}</div>
                            <div className="date-text">{new Date(order.createdAt).toLocaleDateString()}</div>
                          </td>
                          <td>
                            <div className="client-info">
                              <div className="avatar-circle">{order.user?.name?.[0]?.toUpperCase() || 'U'}</div>
                              <div>
                                <div className="fw-bold">{order.user?.name || 'Гість'}</div>
                                <div className="small-text">{order.user?.email}</div>
                              </div>
                            </div>
                          </td>
                          <td>
                            <div className="order-items-list">
                              {order.orderItems.map((item, idx) => (
                                <div key={idx} className="mini-item-row">
                                  <span>{item.title}</span>
                                  <span className="qty">x{item.qty}</span>
                                </div>
                              ))}
                            </div>
                          </td>
                          <td className="price-cell">{order.totalPrice.toLocaleString()} ₴</td>
                          
                          {/* СЕЛЕКТИ СТАТУСІВ */}
                          <td>
                            <div style={{display: 'flex', flexDirection: 'column', gap: '8px'}}>
                              <select 
                                className={`status-select ${order.isPaid ? 'paid' : 'pending'}`}
                                value={order.isPaid}
                                onChange={(e) => updateOrderStatus(order._id, 'isPaid', e.target.value === 'true')}
                              >
                                <option value="false">Очікує</option>
                                <option value="true">Оплачено</option>
                              </select>

                              <select 
                                className={`status-select ${order.isDelivered ? 'delivered' : 'processing'}`}
                                value={order.isDelivered}
                                onChange={(e) => updateOrderStatus(order._id, 'isDelivered', e.target.value === 'true')}
                              >
                                <option value="false">В дорозі</option>
                                <option value="true">Доставлено</option>
                              </select>
                            </div>
                          </td>
                        </tr>
                      ))}
                      {orders.length === 0 && <tr><td colSpan="5" className="empty-state">Замовлень ще немає...</td></tr>}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* === Вкладка: ТОВАРИ === */}
          {activeTab === 'products' && (
            <div className="products-panel">
              <div className="form-card">
                <h3 style={{display:'flex', justifyContent:'space-between', alignItems:'center'}}>
                  {editId ? 'Редагування товару' : 'Додати новий товар'}
                  
                  {editId && (
                    <button 
                      onClick={handleCancelEdit} 
                      style={{
                        background:'transparent', 
                        border:'1px solid #555', 
                        color:'#aaa', 
                        padding:'5px 15px', 
                        borderRadius:'8px', 
                        cursor:'pointer', 
                        fontSize:'0.9rem'
                      }}
                    >
                      Скасувати
                    </button>
                  )}
                </h3>

                <form onSubmit={handleProductSubmit} className="admin-form">
                  <div className="form-group">
                    <label>Назва товару</label>
                    <input type="text" name="title" value={form.title} onChange={handleChange} required placeholder="Наприклад: NVIDIA RTX 4090" />
                  </div>

                  {/* Блок з 3 колонок */}
                  <div className="form-row three-cols">
                    <div className="form-group">
                      <label>Ціна (₴)</label>
                      <input type="number" name="price" value={form.price} onChange={handleChange} required placeholder="0" />
                    </div>
                    <div className="form-group">
                      <label>Склад (шт)</label>
                      <input type="number" name="stock" value={form.stock} onChange={handleChange} required placeholder="0" />
                    </div>
                    <div className="form-group">
                      <label>Категорія</label>
                      <select name="category" value={form.category} onChange={handleChange}>
                        {categories.map(cat => <option key={cat._id} value={cat.name}>{cat.name}</option>)}
                      </select>
                    </div>
                  </div>

                  <div className="form-group">
                    <label>Фото (URL)</label>
                    <input type="text" name="image" value={form.image} onChange={handleChange} required placeholder="https://..." />
                  </div>

                  <div className="form-group">
                    <label>Опис</label>
                    <textarea name="description" rows="3" value={form.description} onChange={handleChange} placeholder="Короткий опис товару..." />
                  </div>

                  <button 
                    type="submit" 
                    className="save-btn"
                    style={{ background: editId ? 'linear-gradient(90deg, #e1b12c, #f1c40f)' : '' }}
                  >
                    {editId ? 'ОНОВИТИ ТОВАР' : 'ЗБЕРЕГТИ ТОВАР'}
                  </button>
                </form>
              </div>

              <div className="table-card">
                <h3>Товари на складі ({products.length})</h3>
                <div className="table-responsive">
                  <table className="admin-table">
                    <thead><tr><th>Фото</th><th>Назва</th><th>Склад</th><th>Ціна</th><th>Дії</th></tr></thead>
                    <tbody>
                      {products.map((p) => (
                        <tr key={p._id} style={editId === p._id ? {borderLeft: '4px solid #f1c40f', background:'#222'} : {}}>
                          <td><div className="img-wrap"><img src={p.image} alt="mini" /></div></td>
                          <td><span className="fw-bold">{p.title}</span></td>
                          <td style={{fontWeight: 'bold', color: p.stock > 0 ? '#10b981' : '#ef4444'}}>
                            {p.stock > 0 ? p.stock : '0'}
                          </td>
                          <td className="fw-bold">{p.price} ₴</td>
                          <td>
                            <div style={{display:'flex', gap:'10px'}}>
                              <button 
                                className="btn-icon" 
                                onClick={() => handleEditClick(p)}
                                title="Редагувати"
                                style={{
                                  color: '#f1c40f', 
                                  border: '1px solid #333', 
                                  borderRadius: '8px', 
                                  width:'35px', 
                                  height:'35px',
                                  display:'flex', alignItems:'center', justifyContent:'center'
                                }}
                              >
                                ✏️
                              </button>
                              <button className="btn-icon delete" onClick={() => handleDeleteProduct(p._id)} title="Видалити">🗑️</button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* === Вкладка: КАТЕГОРІЇ === */}
          {activeTab === 'categories' && (
            <div className="categories-panel">
              <div className="form-card">
                <h3>➕ Створити категорію</h3>
                <form onSubmit={handleCategorySubmit} className="admin-form">
                   <div style={{display:'flex', gap:'15px', alignItems: 'flex-end'}}>
                     <div className="form-group" style={{flexGrow: 1}}>
                        <label>Назва категорії</label>
                        <input type="text" value={catName} onChange={(e)=>setCatName(e.target.value)} required placeholder="Введіть назву..." />
                     </div>
                     <button type="submit" className="save-btn" style={{width:'auto', marginBottom: '0'}}>Додати</button>
                   </div>
                </form>
              </div>

              <div className="table-card">
                <h3>Всі категорії</h3>
                <table className="admin-table">
                  <thead><tr><th>Назва</th><th>Дії</th></tr></thead>
                  <tbody>
                    {categories.map((c) => (
                      <tr key={c._id}>
                        <td><span className="cat-badge">{c.name}</span></td>
                        <td><button className="btn-icon delete" onClick={() => handleDeleteCategory(c._id)}>🗑️</button></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

        </div>
      </div>
    </div>
  );
};

export default AdminPage;