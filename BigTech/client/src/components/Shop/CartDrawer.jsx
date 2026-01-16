import React from 'react';
import { useCart } from '../../context/CartContext';
import { useNavigate } from 'react-router-dom';

const CartDrawer = ({ isOpen, onClose }) => {
  const { cart, removeFromCart, updateQuantity, total } = useCart();
  const navigate = useNavigate();

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      <div 
        className="absolute inset-0 bg-black bg-opacity-50 transition-opacity" 
        onClick={onClose}
      ></div>

      <div className="relative w-full max-w-md bg-white h-full shadow-2xl flex flex-col transform transition-transform duration-300">
        <div className="p-4 border-b flex justify-between items-center bg-gray-50">
          <h2 className="text-xl font-bold text-gray-800">Ваш Кошик ({cart.length})</h2>
          <button onClick={onClose} className="text-gray-500 hover:text-red-500 text-2xl">
            &times;
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-4 space-y-4">
          {cart.length === 0 ? (
            <div className="text-center text-gray-500 mt-10">Кошик порожній 😢</div>
          ) : (
            cart.map((item) => (
              <div key={item._id} className="flex gap-4 border-b pb-4">
                <img src={item.image} alt={item.title} className="w-20 h-20 object-cover rounded" />
                <div className="flex-1">
                  <h3 className="font-semibold text-sm">{item.title}</h3>
                  <p className="text-gray-500 text-sm">{item.price} ₴</p>
                  
                  <div className="flex items-center gap-2 mt-2">
                    <button 
                      className="px-2 py-0.5 border rounded" 
                      onClick={() => updateQuantity(item._id, item.quantity - 1)}
                    >-</button>
                    <span>{item.quantity}</span>
                    <button 
                      className="px-2 py-0.5 border rounded" 
                      onClick={() => updateQuantity(item._id, item.quantity + 1)}
                    >+</button>
                  </div>
                </div>
                <button 
                  onClick={() => removeFromCart(item._id)} 
                  className="text-red-500 hover:text-red-700 h-fit"
                >🗑️</button>
              </div>
            ))
          )}
        </div>

        {cart.length > 0 && (
          <div className="p-4 border-t bg-gray-50">
            <div className="flex justify-between text-xl font-bold mb-4">
              <span>Разом:</span>
              <span>{total} ₴</span>
            </div>
            <button 
              onClick={() => {
                onClose();
                navigate('/checkout');
              }}
              className="w-full bg-green-600 text-white py-3 rounded-lg hover:bg-green-700 font-bold uppercase tracking-wide"
            >
              Оформити замовлення
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default CartDrawer;