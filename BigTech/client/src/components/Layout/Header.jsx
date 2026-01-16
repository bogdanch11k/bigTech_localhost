import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useCart } from '../../context/CartContext';
import './Header.scss';

const Header = () => {
  const { isAuth, user, logout } = useAuth();
  const { cartItems } = useCart();
  const navigate = useNavigate();

  const items = cartItems || [];

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <header className="header">
      <div className="container">
        <Link to="/" className="logo">
          BIGTECH
        </Link>

        <nav className="nav-links">
          <Link to="/products">Каталог</Link>
          
          {isAuth && <Link to="/profile">Профіль</Link>}
          
          {user?.role === 'admin' && (
            <Link to="/admin" className="admin-link">
              Адмінка
            </Link>
          )}
        </nav>

        <div className="user-actions">
          <Link to="/cart" className="cart-btn">
            Кошик 
            {items.length > 0 && <span className="cart-badge">{items.length}</span>}
          </Link>

          {isAuth ? (
            <div className="auth-block">
              <span className="user-name">Привіт, {user?.name}</span>
              <button onClick={handleLogout} className="logout-btn">Вихід</button>
            </div>
          ) : (
            <Link to="/login" className="login-btn">Увійти</Link>
          )}
        </div>
      </div>
    </header>
  );
};

export default Header;