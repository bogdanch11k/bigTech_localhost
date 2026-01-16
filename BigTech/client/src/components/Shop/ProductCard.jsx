import React from "react";
import { Link } from "react-router-dom";
import { useCart } from "../../context/CartContext"; 
import { useAuth } from "../../context/AuthContext";
import toast from "react-hot-toast";
import './ProductCard.scss';

const ProductCard = ({ product }) => {
  const { addToCart } = useCart();
  const { isAuth } = useAuth();

  const isOutOfStock = product.stock <= 0;

  const handleBuy = (e) => {
    // Зупиняємо спливання події, щоб клік по кнопці не викликав перехід за посиланням Link
    e.preventDefault();
    e.stopPropagation();

    if (!isAuth) {
      toast.error("Будь ласка, увійдіть, щоб купити товар");
      return;
    }
    
    if (isOutOfStock) {
      toast.error("На жаль, товар закінчився");
      return;
    }

    addToCart(product);
    toast.success(`${product.title} додано в кошик!`);
  };

  return (
    <div className={`product-card ${isOutOfStock ? 'card-disabled' : ''}`}>
      {/* Обгортка для переходу на сторінку деталей при кліку на фото або назву */}
      <Link to={`/product/${product._id}`} className="product-card-link">
        <div className="card-image-wrapper">
          <img src={product.image} alt={product.title} />
          
          {product.discount > 0 && !isOutOfStock && (
            <span className="discount-badge">
              -{product.discount}%
            </span>
          )}

          {isOutOfStock && (
            <div className="out-of-stock-overlay">
              <span>Закінчився</span>
            </div>
          )}
        </div>

        <div className="card-info">
          <h3 className="product-title" title={product.title}>
            {product.title}
          </h3>
          
          <div className="info-row">
            <p className="product-category">{product.category}</p>
            {!isOutOfStock && product.stock < 5 && (
              <span className="stock-warning">Залишилось: {product.stock}</span>
            )}
          </div>
        </div>
      </Link>

      {/* Нижня частина з ціною та кнопкою винесена за межі Link для коректної роботи кнопки */}
      <div className="card-footer-actions">
        <div className="price-box">
          <span className="current-price">{product.price.toLocaleString()} ₴</span>
        </div>

        <button 
          onClick={handleBuy} 
          className={`btn-buy ${isOutOfStock ? 'out-of-stock' : ''}`}
          disabled={isOutOfStock}
        >
          {isOutOfStock ? "Немає в наявності" : "Купити"}
        </button>
      </div>
    </div>
  );
};

export default ProductCard;