import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { ArrowLeft, ShoppingCart } from 'lucide-react';
import toast from 'react-hot-toast';
import './ProductDetails.scss';

const ProductDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { addToCart } = useCart();
  const { isAuth } = useAuth();
  
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchProduct = async () => {
      try {
        const res = await axios.get(`http://localhost:5000/api/products/${id}`);
        setProduct(res.data);
      } catch (err) {
        toast.error("Не вдалося завантажити товар");
        navigate('/products');
      } finally {
        setLoading(false);
      }
    };
    fetchProduct();
  }, [id, navigate]);

  const handleAddToCart = () => {
    if (!isAuth) {
      toast.error("Будь ласка, увійдіть для покупки");
      return;
    }
    if (product.stock <= 0) {
      toast.error("Товару немає в наявності");
      return;
    }
    addToCart(product);
    toast.success(`${product.title} додано в кошик`);
  };

  if (loading) return <div className="loading">Завантаження...</div>;
  if (!product) return null;

  return (
    <div className="product-details-page">
      <div className="details-container">
        {/* Кнопка повернення під хедером */}
        <button className="btn-back" onClick={() => navigate(-1)}>
          <ArrowLeft size={18} /> Повернутися до каталогу
        </button>

        <div className="details-grid">
          {/* Блок з фото */}
          <div className="image-card">
            <div className="image-wrapper">
              <img src={product.image} alt={product.title} />
            </div>
          </div>

          {/* Блок з інформацією */}
          <div className="info-card">
            <div className="category-badge">{product.category}</div>
            <h1 className="product-title">{product.title}</h1>
            
            <div className="price-wrapper">
              <span className="current-price">{product.price.toLocaleString()} ₴</span>
              {product.stock < 5 && product.stock > 0 && (
                <span className="stock-low">Залишилось лише: {product.stock}</span>
              )}
            </div>

            <p className="description">
              {product.description || "Детальний опис товару наразі оновлюється. Ви можете уточнити деталі у нашого менеджера."}
            </p>

            <button 
              className={`add-to-cart-btn ${product.stock <= 0 ? 'disabled' : ''}`}
              onClick={handleAddToCart}
              disabled={product.stock <= 0}
            >
              <ShoppingCart size={20} />
              {product.stock <= 0 ? "Немає в наявності" : "Додати у кошик"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProductDetails;