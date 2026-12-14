'use client';

import { useSession, signOut } from 'next-auth/react';
import Link from 'next/link';
import { User, LogOut } from 'lucide-react';
import { useState } from 'react';
import { tienePermiso } from '@/lib/plans';

export default function Header() {
  const { data: session, status } = useSession();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const rol = (session?.user as any)?.rol || null;
  const plan = (session?.user as any)?.plan || 'BASICO';

  // Define which nav items each role can see, filtered by plan
  const navItems = [
    { href: '/marketplace', label: 'Marketplace', roles: ['admin', 'proveedor', 'cliente', null], planRequired: null },
    { href: '/proveedor/perfil', label: 'Perfil Proveedor', roles: ['admin', 'proveedor'], planRequired: null },
    { href: '/proveedor/dashboard', label: 'Panel Proveedor', roles: ['admin', 'proveedor'], planRequired: null },
    { href: '/cliente/servicios', label: 'Panel Cliente', roles: ['admin', 'cliente'], planRequired: null },
    { href: '/mensajes', label: 'Mensajes', roles: ['admin', 'proveedor', 'cliente'], planRequired: null },
    { href: '/agenda', label: 'Agenda', roles: ['admin', 'proveedor'], planRequired: 'accesoAgenda' },
    { href: '/finanzas', label: 'Finanzas', roles: ['admin', 'proveedor'], planRequired: 'accesoFinanzas' },
    { href: '/proveedor/planes', label: 'Planes', roles: ['admin', 'proveedor'], planRequired: null },
  ];

  const visibleNavItems = navItems.filter((item) => {
    if (!item.roles.includes(rol)) return false;
    if (item.planRequired && rol === 'proveedor') {
      return tienePermiso(plan as any, item.planRequired as any);
    }
    return true;
  });

  return (
    <header className="bg-organic-header border-b border-organic-border sticky top-0 z-30 px-4 py-3 sm:px-8">
      <div className="max-w-7xl mx-auto flex items-center justify-between gap-2 sm:gap-4">
        <Link href="/" className="flex items-center gap-3 shrink-0">
          <div className="w-9 h-9 rounded-xl bg-organic-olive flex items-center justify-center text-organic-bg">
            <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M9 3h3l1.5 9.5a3.5 3.5 0 0 0 6.8 1.1l1.2-3.6h-3.2" />
              <path d="M7 3h4" />
              <path d="M4 9v4" />
              <path d="M6 7.5v7" />
            </svg>
          </div>
          <div className="hidden sm:block">
            <div className="flex items-baseline gap-2">
              <span className="font-editorial text-xl font-bold text-organic-text leading-none">Eventia</span>
            </div>
            <p className="text-[11px] text-organic-muted leading-none mt-0.5">Curaduría de Proveedores para Eventos</p>
          </div>
        </Link>

        {/* Desktop Nav */}
        <nav className="hidden xl:flex items-center gap-1 bg-organic-bg/80 p-1 rounded-xl border border-organic-border" aria-label="Navegación principal">
          {visibleNavItems.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="px-3 py-1.5 rounded-lg text-xs font-semibold transition-all flex items-center gap-1.5 text-organic-text hover:bg-organic-bg"
            >
              <span>{item.label}</span>
            </Link>
          ))}
        </nav>

        {/* User Actions */}
        <div className="flex items-center gap-2.5">
          {status === 'authenticated' ? (
            <>
              <div className="hidden sm:flex items-center gap-2 px-3 py-1.5 rounded-xl bg-organic-bg border border-organic-border text-xs">
                <span className="w-2 h-2 rounded-full bg-organic-olive"></span>
                <span className="text-organic-muted">Rol:</span>
                <span className="font-semibold text-organic-text capitalize">{rol || 'Usuario'}</span>
                {rol === 'proveedor' && (
                  <>
                    <span className="text-organic-muted">·</span>
                    <span className="font-semibold text-organic-olive">{plan}</span>
                  </>
                )}
              </div>
              <button
                onClick={() => signOut({ callbackUrl: '/' })}
                className="min-h-[44px] bg-organic-card hover:bg-organic-bg text-organic-text font-bold px-3 sm:px-4 py-2.5 rounded-xl text-sm border border-organic-border transition-all flex items-center gap-2"
              >
                <LogOut size={16} strokeWidth={1.75} /> Salir
              </button>
            </>
          ) : (
            <Link href="/login" className="min-h-[44px] bg-organic-olive hover:bg-organic-oliveHover text-white font-bold px-3 sm:px-4 py-2.5 rounded-xl text-sm transition-all flex items-center gap-2 whitespace-nowrap">
              <User size={16} strokeWidth={1.75} /> Iniciar Sesión
            </Link>
          )}
        </div>
      </div>

      {/* Mobile Menu */}
      <div className="xl:hidden mt-2 -mx-4 px-4 sm:-mx-8 sm:px-8 overflow-x-auto flex items-center gap-1.5 no-scrollbar">
        {visibleNavItems.map((item) => (
          <Link
            key={item.href}
            href={item.href}
            className="shrink-0 min-h-[44px] sm:min-h-0 px-3 py-1.5 sm:py-1.5 rounded-lg text-xs font-semibold transition-all flex items-center gap-1.5 text-organic-text hover:bg-organic-bg"
          >
            {item.label}
          </Link>
        ))}
      </div>
    </header>
  );
}
