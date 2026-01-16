import React, { createContext, useContext, useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { authService } from '../services/authService';

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    const initAuth = async () => {
      const token = localStorage.getItem('techsource_token');
      if (token) {
        try {
          const storedUser = localStorage.getItem('techsource_user');
          if (storedUser) setUser(JSON.parse(storedUser));
        } catch (error) {
          console.error("Auth check failed", error);
          logout();
        }
      }
      setIsLoading(false);
    };
    initAuth();
  }, []);

  const login = async (email, password) => {
    try {
      const data = await authService.login(email, password);
      
      if (data.token) {
        localStorage.setItem('techsource_token', data.token);
        localStorage.setItem('techsource_user', JSON.stringify(data.user));
        setUser(data.user);
        
        toast.success(`Вітаємо, ${data.user.name}!`);

        if (data.user.role === 'admin') navigate('/admin');
        else navigate('/products');
      }
    } catch (error) {
      console.error(error);
      toast.error(error.response?.data?.message || 'Помилка входу');
      throw error;
    }
  };

  const register = async (name, email, password) => {
    try {
      const data = await authService.register({ name, email, password });

      if (data.token) {
        localStorage.setItem('techsource_token', data.token);
        localStorage.setItem('techsource_user', JSON.stringify(data.user));
        setUser(data.user);
        toast.success('Акаунт створено!');
        navigate('/products');
      }
    } catch (error) {
      console.error(error);
      toast.error(error.response?.data?.message || 'Помилка реєстрації');
      throw error;
    }
  };

  const logout = () => {
    localStorage.removeItem('techsource_token');
    localStorage.removeItem('techsource_user');
    setUser(null);
    toast.success('Ви вийшли з системи');
    navigate('/login');
  };

  return (
    <AuthContext.Provider value={{ 
      user, 
      isAuth: !!user, 
      isAdmin: user?.role === 'admin', 
      isLoading,
      login, 
      register, 
      logout 
    }}>
      {!isLoading && children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);