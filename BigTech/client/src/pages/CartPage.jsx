import React from 'react';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { Link, useNavigate } from 'react-router-dom';
import axios from 'axios';
import toast from 'react-hot-toast';
import './CartPage.scss';

const CartPage = () => {
  const { cart, removeFromCart, clearCart, updateQuantity } = useCart(); 
  const { user, isAuth } = useAuth();
  const navigate = useNavigate();

  const safeCart = cart || [];

  const totalPrice = safeCart.reduce((acc, item) => {
    return acc + (item.price * (item.quantity || 1));
  }, 0);

  // ЛОГІКА ЗМІНИ КІЛЬКОСТІ (Max Stock Check)
  const handleQuantityChange = (item, change) => {
    const currentQty = item.quantity || 1;
    const newQty = currentQty + change;

    if (newQty < 1) return;

    // 2. 🛑 ПЕРЕВІРКА СКЛАДУ (Max Stock)
    if (newQty > item.stock) {
      toast.error(`Вибачте, на складі всього ${item.stock} шт.`);
      return;
    }

    // Якщо все ок - оновлюємо
    updateQuantity(item._id, newQty);
  };

  const handleCheckout = async () => {
    if (safeCart.length === 0) return;
    if (!isAuth) {
      toast.error("Спочатку увійдіть в акаунт!");
      navigate('/login');
      return;
    }

    const confirm = window.confirm(`Оформити замовлення на суму ${totalPrice} ₴?`);
    if (!confirm) return;

    try {
      const orderItems = safeCart.map(item => ({
        product: item._id,
        title: item.title,
        image: item.image,
        price: item.price,
        qty: item.quantity || 1
      }));

      const orderData = {
        userId: user._id,
        orderItems: orderItems,
        totalPrice: totalPrice,
        shippingAddress: {
          address: "вул. Хрещатик 1",
          city: "Київ",
          postalCode: "01001",
          country: "Україна"
        }
      };

      await axios.post('http://localhost:5000/api/orders', orderData);
      toast.success("Замовлення успішно створено!");
      clearCart();
      navigate('/profile');

    } catch (err) {
      console.error(err);
      toast.error("Помилка оформлення");
    }
  };

  if (safeCart.length === 0) {
    return (
      <div className="cart-page empty">
        <div className="empty-state">
          <h2>Кошик порожній</h2>
          <Link to="/products" className="btn-back">Перейти до каталогу</Link>
        </div>
      </div>
    );
  }

  return (
    <div className="cart-page">
      <h2 className="page-title">Ваш Кошик</h2>

      <div className="cart-content">
        <div className="cart-items">
          {safeCart.map((item, index) => (
            <div key={`${item._id}-${index}`} className="cart-item">
              <div className="item-img">
                <img src={item.image} alt={item.title} />
              </div>
              
              <div className="item-info">
                <h3>{item.title}</h3>
                <p className="category">{item.category}</p>

                {item.stock < 5 && <span className="stock-warning">Залишилось: {item.stock}</span>}
              </div>

              <div className="item-qty-controls">
                <button 
                  onClick={() => handleQuantityChange(item, -1)}
                  disabled={(item.quantity || 1) <= 1}
                >-</button>
                
                <span>{item.quantity || 1}</span>
                
                <button 
                  onClick={() => handleQuantityChange(item, 1)}
                  // Блокуємо кнопку, якщо досягли ліміту
                  disabled={(item.quantity || 1) >= item.stock}
                  className={(item.quantity || 1) >= item.stock ? 'disabled' : ''}
                >+</button>
              </div>

              <div className="item-price">
                {item.price * (item.quantity || 1)} ₴
              </div>

              <button className="btn-remove" onClick={() => removeFromCart(item._id)}>X</button>
            </div>
          ))}
        </div>

        <div className="cart-summary">
          <h3>Підсумок</h3>
          <div className="summary-row">
            <span>Кількість позицій:</span>
            <span>{safeCart.length}</span>
          </div>
          <div className="summary-row total">
            <span>До сплати:</span>
            <span>{totalPrice} ₴</span>
          </div>

          <button className="btn-checkout" onClick={handleCheckout}>
            Оформити замовлення
          </button>
        </div>
      </div>
    </div>
  );
};

export default CartPage;