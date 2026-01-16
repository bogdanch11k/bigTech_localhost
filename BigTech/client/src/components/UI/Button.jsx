import React from 'react';
import { Loader2 } from 'lucide-react';
import './Button.scss';

export const Button = ({ 
  children, 
  variant = 'primary', 
  size = 'md',        
  className = '', 
  isLoading = false,
  ...props 
}) => {
  return (
    <button 
      className={`btn btn--${variant} btn--${size} ${className}`}
      disabled={isLoading || props.disabled}
      {...props}
    >
      {isLoading ? (
        <Loader2 className="btn-spinner" size={20} /> 
      ) : (
        children
      )}
    </button>
  );
};