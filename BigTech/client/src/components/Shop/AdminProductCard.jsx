import React from 'react';
import { Link } from 'react-router-dom';
import { Pencil, Trash2 } from 'lucide-react';
import { Button } from '../UI/Button';
import './AdminProductCard.scss';

export const AdminProductCard = ({ product, onDelete, isDeleting }) => {
  const { _id, title, price, category, image, stock } = product;

  return (
    <div className="admin-product-card">
      <div className="admin-card__image">
        <img src={image} alt={title} />
      </div>

      <div className="admin-card__info">
        <h4>{title}</h4>
        <span className="category-badge">{category}</span>
      </div>

      <div className="admin-card__meta">
        <div className="price">{price.toLocaleString()} грн</div>
        <div className={`stock ${stock === 0 ? 'out' : ''}`}>
          {stock === 0 ? 'Немає' : `${stock} шт`}
        </div>
      </div>

      <div className="admin-card__actions">
        <Link to={`/admin/edit/${_id}`}>
          <Button variant="outline" size="sm">
            <Pencil size={16} />
          </Button>
        </Link>
        
        <Button 
          variant="ghost" 
          size="sm" 
          className="btn-delete"
          onClick={() => onDelete(_id)}
          isLoading={isDeleting}
        >
          <Trash2 size={16} />
        </Button>
      </div>
    </div>
  );
};