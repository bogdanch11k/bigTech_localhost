import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { UserPlus } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { Button } from '../../components/UI/Button';
import toast from 'react-hot-toast';
import './RegisterPage.scss';

const RegisterPage = () => {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [isLoading, setIsLoading] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: ''
  });

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (formData.password !== formData.confirmPassword) {
      return toast.error('Паролі не збігаються');
    }

    setIsLoading(true);
    try {
      const success = await register(formData.name, formData.email, formData.password);
      if (success) {
        toast.success('Акаунт створено!');
        navigate('/');
      }
    } catch (error) {
      toast.error('Помилка реєстрації');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="register-page">
      <div className="register-card">
        <div className="register-icon">
          <UserPlus size={28} color="white" />
        </div>
        
        <div className="register-header">
          <h1>Реєстрація</h1>
          <p>Створіть свій профіль у TechSource</p>
        </div>

        <form onSubmit={handleSubmit} className="auth-form">
          <div className="form-group">
            <label>Ваше ім'я</label>
            <input 
              type="text" 
              placeholder="Як вас звати?"
              value={formData.name}
              onChange={(e) => setFormData({...formData, name: e.target.value})}
              required
            />
          </div>

          <div className="form-group">
            <label>Email</label>
            <input 
              type="email" 
              placeholder="example@shop.com"
              value={formData.email}
              onChange={(e) => setFormData({...formData, email: e.target.value})}
              required
            />
          </div>

          <div className="form-group">
            <label>Пароль</label>
            <input 
              type="password" 
              placeholder="Мінімум 6 символів"
              value={formData.password}
              onChange={(e) => setFormData({...formData, password: e.target.value})}
              required
            />
          </div>

          <div className="form-group">
            <label>Підтвердження</label>
            <input 
              type="password" 
              placeholder="Повторіть пароль"
              value={formData.confirmPassword}
              onChange={(e) => setFormData({...formData, confirmPassword: e.target.value})}
              required
            />
          </div>

          <Button 
            type="submit" 
            variant="primary" 
            size="lg" 
            isLoading={isLoading}
            className="register-submit-btn"
          >
            Створити акаунт
          </Button>
        </form>

        <div className="login-link">
          Вже маєте акаунт? <Link to="/login">Увійти</Link>
        </div>
      </div>
    </div>
  );
};

export default RegisterPage;