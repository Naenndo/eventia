import React from 'react';
import { cn } from '@/lib/utils';

interface BadgeProps {
  children: React.ReactNode;
  variant?: 'default' | 'success' | 'warning' | 'danger' | 'gold';
  className?: string;
}

export default function Badge({ children, variant = 'default', className }: BadgeProps) {
  const variants = {
    default: 'bg-[#F9F7F2] text-[#2C2C2C] border-[#E5E1D8]',
    success: 'bg-[#E8F0E9] text-[#2E5A36] border-[#E8F0E9]',
    warning: 'bg-[#F7F0DF] text-[#8A6218] border-[#F7F0DF]',
    danger: 'bg-[#F6E6E6] text-[#8C3B3B] border-[#F6E6E6]',
    gold: 'bg-[#F7F0DF] text-[#C69214] border-[#F7F0DF]',
  };

  return (
    <span
      className={cn(
        'inline-flex items-center max-w-full px-2.5 py-0.5 rounded-full text-xs font-semibold border',
        variants[variant],
        className
      )}
    >
      {children}
    </span>
  );
}
