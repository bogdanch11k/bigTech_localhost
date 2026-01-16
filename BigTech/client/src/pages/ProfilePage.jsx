import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import './ProfilePage.scss';

const ProfilePage = () => {
  const { user, logout } = useAuth();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchOrders = async () => {
      try {
        // Запит на бекенд за історією замовлень
        const res = await axios.get(`http://localhost:5000/api/orders/my/${user._id}`);
        setOrders(res.data);
      } catch (err) {
        console.error("Помилка завантаження замовлень:", err);
      } finally {
        setLoading(false);
      }
    };

    if (user) {
      fetchOrders();
    }
  }, [user]);

  if (!user) return <div className="profile-page">Завантаження профілю...</div>;

  return (
    <div className="profile-page">
      <div className="profile-container">
        {/* ЛІВА КОЛОНКА: Інфо про юзера */}
        <aside className="profile-info">
          <div className="avatar-placeholder">
            {user.name.charAt(0).toUpperCase()}
          </div>
          <h2>{user.name}</h2>
          <p className="email">{user.email}</p>
          
          <div className="role-badge">
            {user.role === 'admin' ? 'Адміністратор' : 'Клієнт'}
          </div>

          <button onClick={logout} className="logout-btn">Вийти з акаунту</button>
        </aside>

        {/* ПРАВА КОЛОНКА: Історія замовлень */}
        <main className="orders-history">
          <h3>Мої замовлення</h3>

          {loading ? (
            <p>Завантаження історії...</p>
          ) : orders.length === 0 ? (
            <div className="no-orders">
              <p>Ви ще нічого не замовляли.</p>
            </div>
          ) : (
            <div className="orders-list">
              {orders.map((order) => (
                <div key={order._id} className="order-card">
                  <div className="order-header">
                    <span className="order-id">Замовлення #{order._id.slice(-6)}</span>
                    <span className="order-date">
                      {new Date(order.createdAt).toLocaleDateString()}
                    </span>
                  </div>

                  <div className="order-body">
                    <div className="order-items-preview">
                      {order.orderItems.map((item, idx) => (
                        <div key={idx} className="mini-item">
                          <img src={item.image} alt="product" title={item.title} />
                          <span className="qty">x{item.qty}</span>
                        </div>
                      ))}
                    </div>
                    
                    <div className="order-total">
                      <span className="label">Сума:</span>
                      <span className="amount">{order.totalPrice} ₴</span>
                    </div>
                  </div>

                  <div className="order-footer">
                    <span className={`status ${order.isPaid ? 'paid' : 'pending'}`}>
                      {order.isPaid ? 'Сплачено' : 'Очікує оплати'}
                    </span>
                    <span className={`status ${order.isDelivered ? 'delivered' : 'processing'}`}>
                      {order.isDelivered ? 'Доставлено' : 'В обробці'}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </main>
      </div>
    </div>
  );
};

export default ProfilePage;