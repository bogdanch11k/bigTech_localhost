import React, { useEffect, useState } from 'react';
import axios from 'axios';
import ProductCard from '../components/Shop/ProductCard';
import './ProductsPage.scss';

const ProductsPage = () => {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(false);
  
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [sortType, setSortType] = useState('default');
  const [isScrolled, setIsScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => setIsScrolled(window.scrollY > 50);
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        const [productsRes, categoriesRes] = await Promise.all([
          axios.get('http://localhost:5000/api/products'),
          axios.get('http://localhost:5000/api/categories')
        ]);
        setProducts(productsRes.data);
        setCategories(categoriesRes.data);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  const getProcessedProducts = () => {
    let tempProducts = [...products];

    if (selectedCategory !== 'all') {
      tempProducts = tempProducts.filter((p) => p.category === selectedCategory);
    }

    if (searchQuery) {
      tempProducts = tempProducts.filter((p) =>
        p.title.toLowerCase().includes(searchQuery.toLowerCase())
      );
    }

    if (sortType === 'price-asc') {
      tempProducts.sort((a, b) => a.price - b.price);
    } else if (sortType === 'price-desc') {
      tempProducts.sort((a, b) => b.price - a.price);
    } else if (sortType === 'alpha') {
      tempProducts.sort((a, b) => a.title.localeCompare(b.title));
    }

    return tempProducts;
  };

  const finalProducts = getProcessedProducts();

  return (
    <div className="products-page">
      <div className="products-container">
        <h2 className="page-title">Каталог товарів</h2>
        
        {loading && <div className="loading">Завантаження...</div>}

        {!loading && (
          <div className="catalog-content">
            <aside className="sidebar">
              <h3 className={`sidebar-title ${isScrolled ? 'visible' : 'hidden'}`}>
                Категорії
              </h3>
              <ul className="category-list">
                <li 
                  className={`category-item ${selectedCategory === 'all' ? 'active' : ''}`}
                  onClick={() => setSelectedCategory('all')}
                >
                  Всі Товари
                </li>
                {categories.map((cat) => (
                  <li 
                    key={cat._id} 
                    className={`category-item ${selectedCategory === cat.name ? 'active' : ''}`}
                    onClick={() => setSelectedCategory(cat.name)}
                  >
                    {cat.name}
                  </li>
                ))}
              </ul>
            </aside>

            <div className="products-wrapper">
              <div className="toolbar">
                <input 
                  type="text" 
                  className="search-input" 
                  placeholder="Пошук товарів..." 
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
                <select 
                  className="sort-select" 
                  value={sortType} 
                  onChange={(e) => setSortType(e.target.value)}
                >
                  <option value="default">За новизною</option>
                  <option value="price-asc">Від дешевих</option>
                  <option value="price-desc">Від дорогих</option>
                  <option value="alpha">За назвою (А-Я)</option>
                </select>
              </div>

              {finalProducts.length === 0 ? (
                <div className="no-products">
                  <p>Нічого не знайдено</p>
                </div>
              ) : (
                <div className="products-grid">
                  {finalProducts.map((product) => (
                    <ProductCard key={product._id} product={product} />
                  ))}
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default ProductsPage;