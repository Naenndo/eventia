import React from 'react';
import { cn } from '@/lib/utils';

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'outline' | 'ghost';
  size?: 'sm' | 'md' | 'lg';
  children: React.ReactNode;
}

export default function Button({
  variant = 'primary',
  size = 'md',
  className,
  children,
  ...props
}: ButtonProps) {
  const baseStyles = 'inline-flex items-center justify-center font-semibold rounded-xl transition-all focus:outline-none focus:ring-2 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed min-h-[44px] max-w-full touch-manipulation';
  
  const variants = {
    primary: 'bg-[#556B2F] text-white hover:bg-[#435524] focus:ring-[#556B2F] shadow-sm',
    secondary: 'bg-[#F9F7F2] text-[#2C2C2C] hover:bg-[#E5E1D8] border border-[#E5E1D8] focus:ring-[#556B2F]',
    outline: 'bg-transparent text-[#556B2F] border border-[#556B2F] hover:bg-[#556B2F] hover:text-white focus:ring-[#556B2F]',
    ghost: 'bg-transparent text-[#2C2C2C] hover:bg-[#F9F7F2] focus:ring-[#556B2F]',
  };

  const sizes = {
    sm: 'px-3 py-2 text-xs sm:py-1.5',
    md: 'px-4 py-2.5 text-sm',
    lg: 'px-5 py-3 text-base sm:px-6',
  };

  return (
    <button
      className={cn(baseStyles, variants[variant], sizes[size], className)}
      {...props}
    >
      {children}
    </button>
  );
}
