import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { LogIn } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { Button } from '../../components/UI/Button';
import toast from 'react-hot-toast';
import './LoginPage.scss';

export const LoginPage = () => {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [isLoading, setIsLoading] = useState(false);
  const [formData, setFormData] = useState({ email: '', password: '' });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    try {
      const success = await login(formData.email, formData.password);
      if (success) {
        toast.success('Успішний вхід!');
        navigate('/');
      }
    } catch (error) {
      toast.error('Невірний email або пароль');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="login-page">
      <div className="login-card">
        <div className="login-icon">
          <LogIn size={28} color="white" />
        </div>
        
        <div className="login-header">
          <h1>Вхід</h1>
          <p>Авторизуйтесь у TechSource</p>
        </div>

        <form onSubmit={handleSubmit} className="auth-form">
          <div className="form-group">
            <label>Email</label>
            <input 
              type="email" 
              placeholder="Введіть email"
              value={formData.email}
              onChange={(e) => setFormData({...formData, email: e.target.value})}
              required
            />
          </div>

          <div className="form-group">
            <label>Пароль</label>
            <input 
              type="password" 
              placeholder="Введіть пароль"
              value={formData.password}
              onChange={(e) => setFormData({...formData, password: e.target.value})}
              required
            />
          </div>

          <Button 
            type="submit" 
            variant="primary" 
            size="lg" 
            isLoading={isLoading}
            className="login-submit-btn"
          >
            Увійти
          </Button>
        </form>

        <div className="register-link">
          Немає акаунту? <Link to="/register">Створити</Link>
        </div>
      </div>
    </div>
  );
};

export default LoginPage;