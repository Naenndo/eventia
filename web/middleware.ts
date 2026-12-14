import { withAuth } from 'next-auth/middleware';
import { NextResponse } from 'next/server';

// Plan permissions map
const PLAN_PERMISSIONS: Record<string, string[]> = {
  BASICO: [],
  ESENCIAL: ['accesoAgenda', 'crearEventosExternos', 'recibosPdf'],
  PRO: ['accesoAgenda', 'crearEventosExternos', 'accesoFinanzas', 'recibosPdf', 'cotizadorIA', 'gestorSetlist'],
};

function tienePermiso(plan: string, permiso: string): boolean {
  const permisos = PLAN_PERMISSIONS[plan] || [];
  return permisos.includes(permiso);
}

export default withAuth(
  function middleware(req) {
    const token = req.nextauth.token;
    const path = req.nextUrl.pathname;
    const rol = token?.rol as string;
    const plan = (token?.plan as string) || 'BASICO';

    // Rutas de proveedor protegidas (dashboard, perfil, planes)
    if (path.startsWith('/proveedor/dashboard') || path.startsWith('/proveedor/perfil') || path.startsWith('/proveedor/planes')) {
      if (rol !== 'proveedor' && rol !== 'admin') {
        return NextResponse.redirect(new URL('/login', req.url));
      }
    }

    // Rutas de cliente
    if (path.startsWith('/cliente') && rol !== 'cliente' && rol !== 'admin') {
      return NextResponse.redirect(new URL('/login', req.url));
    }

    // Rutas de admin
    if (path.startsWith('/admin') && rol !== 'admin') {
      return NextResponse.redirect(new URL('/login', req.url));
    }

    // CLIENTES NO TIENEN ACCESO A AGENDA NI FINANZAS (bajo ninguna circunstancia)
    if (rol === 'cliente' && (path.startsWith('/agenda') || path.startsWith('/finanzas'))) {
      return NextResponse.redirect(new URL('/cliente/servicios', req.url));
    }

    // Rutas protegidas por plan (solo proveedores)
    if (rol === 'proveedor' || rol === 'admin') {
      // Agenda requiere plan Esencial o superior
      if (path.startsWith('/agenda') && !tienePermiso(plan, 'accesoAgenda')) {
        return NextResponse.redirect(new URL('/proveedor/planes?upgrade=agenda', req.url));
      }

      // Finanzas requiere plan Pro
      if (path.startsWith('/finanzas') && !tienePermiso(plan, 'accesoFinanzas')) {
        return NextResponse.redirect(new URL('/proveedor/planes?upgrade=finanzas', req.url));
      }

      // Nuevo evento (eventos externos) requiere plan Esencial o superior
      if (path === '/eventos/nuevo' && !tienePermiso(plan, 'crearEventosExternos')) {
        return NextResponse.redirect(new URL('/proveedor/planes?upgrade=eventos', req.url));
      }

      // Editar evento requiere plan Esencial o superior
      if (path.includes('/eventos/') && path.includes('/editar') && !tienePermiso(plan, 'crearEventosExternos')) {
        return NextResponse.redirect(new URL('/proveedor/planes?upgrade=eventos', req.url));
      }
    }

    // Clientes no pueden acceder a eventos/nuevo ni editar
    if (rol === 'cliente' && (path === '/eventos/nuevo' || (path.includes('/eventos/') && path.includes('/editar')))) {
      return NextResponse.redirect(new URL('/cliente/servicios', req.url));
    }

    return NextResponse.next();
  },
  {
    callbacks: {
      // Allow public access to provider profiles and marketplace
      authorized: ({ token, req }) => {
        const path = req.nextUrl.pathname;
        // Landing pública administrada por el agente
        if (path === '/') {
          return true;
        }
        // Public routes don't require auth
        if (path.startsWith('/proveedor/') && !path.startsWith('/proveedor/dashboard') && !path.startsWith('/proveedor/perfil') && !path.startsWith('/proveedor/planes')) {
          return true;
        }
        if (path === '/marketplace' || path.startsWith('/contratar/')) {
          return true;
        }
        return !!token;
      }
    }
  }
);

export const config = {
  matcher: [
    '/agenda/:path*',
    '/eventos/nuevo',
    '/eventos/[id]/editar',
    '/finanzas/:path*',
    '/proveedor/dashboard/:path*',
    '/proveedor/perfil/:path*',
    '/proveedor/planes/:path*',
    '/cliente/:path*',
    '/admin/:path*',
    '/mensajes/:path*',
    '/',
  ],
};
