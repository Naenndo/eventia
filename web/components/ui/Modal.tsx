'use client';

import React, { useEffect } from 'react';
import { X } from 'lucide-react';
import { cn } from '@/lib/utils';

interface ModalProps {
  isOpen: boolean;
  onClose: () => void;
  title?: string;
  children: React.ReactNode;
  size?: 'sm' | 'md' | 'lg' | 'xl';
}

export default function Modal({ isOpen, onClose, title, children, size = 'md' }: ModalProps) {
  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = 'unset';
    }
    return () => {
      document.body.style.overflow = 'unset';
    };
  }, [isOpen]);

  if (!isOpen) return null;

  const sizes = {
    sm: 'sm:max-w-sm',
    md: 'sm:max-w-md',
    lg: 'sm:max-w-lg',
    xl: 'sm:max-w-4xl',
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4">
      <div
        className="absolute inset-0 bg-black/40 backdrop-blur-sm"
        onClick={onClose}
      />
      <div
        className={cn(
          'relative bg-white rounded-t-2xl sm:rounded-2xl shadow-xl border border-[#E5E1D8] w-full max-h-[92vh] sm:max-h-[90vh] overflow-y-auto overscroll-contain',
          sizes[size]
        )}
      >
        {title && (
          <div className="flex items-center justify-between gap-3 p-4 sm:p-6 border-b border-[#E5E1D8]">
            <h2 className="min-w-0 text-lg sm:text-xl font-bold text-[#2C2C2C] font-serif break-words">{title}</h2>
            <button
              onClick={onClose}
              className="shrink-0 p-3 -mr-2 sm:mr-0 sm:p-2 rounded-lg hover:bg-[#F9F7F2] transition-colors"
            >
              <X size={20} strokeWidth={1.75} className="text-[#6E6A63]" />
            </button>
          </div>
        )}
        <div className="p-4 sm:p-6">{children}</div>
      </div>
    </div>
  );
}
