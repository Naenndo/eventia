'use client';

import { useState } from 'react';
import { signIn, getSession } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import { Mail, Lock, Eye, EyeOff } from 'lucide-react';
import Link from 'next/link';

export default function LoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const router = useRouter();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const res = await signIn('credentials', {
        email,
        password,
        redirect: false,
      });

      if (res?.error) {
        setError(res.error);
        setLoading(false);
      } else {
        const session = await getSession();
        const rol = (session?.user as any)?.rol;
        if (rol === 'proveedor') {
          router.push('/proveedor/dashboard');
        } else if (rol === 'cliente') {
          router.push('/cliente/servicios');
        } else {
          router.push('/agenda');
        }
        router.refresh();
      }
    } catch (err) {
      setError('Ocurrió un error al iniciar sesión.');
      setLoading(false);
    }
  };

  return (
    <main className="min-h-screen bg-[#FDFBF7] text-[#2C2C2C] flex flex-col justify-center px-4 py-12 sm:px-6 lg:px-8 relative overflow-hidden">
      <div className="absolute -top-40 -left-40 w-96 h-96 bg-[#556B2F]/5 rounded-full blur-3xl pointer-events-none"></div>
      <div className="absolute -bottom-40 -right-40 w-96 h-96 bg-[#556B2F]/5 rounded-full blur-3xl pointer-events-none"></div>

      <div className="sm:mx-auto sm:w-full sm:max-w-md relative z-10">
        <div className="text-center flex flex-col items-center">
          <div className="w-64 max-w-full h-24 mb-2 flex items-center justify-center overflow-hidden">
            <img src="/logo.svg" alt="Eventia" className="max-h-full max-w-full object-contain" />
          </div>
          <p className="mt-1 text-xs text-[#6E6A63] font-semibold uppercase tracking-wider">
            Gestión Privada de Eventos
          </p>
        </div>
      </div>

      <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-md relative z-10">
        <div className="bg-white py-8 px-6 shadow-[0_4px_20px_-4px_rgba(44,44,44,0.05)] border border-[#E5E1D8] rounded-2xl sm:px-10">
          <form className="space-y-5" onSubmit={handleSubmit}>
            {error && (
              <div className="bg-[#F6E6E6] border border-[#8C3B3B]/20 text-[#8C3B3B] px-4 py-3 rounded-xl text-sm font-medium">
                {error}
              </div>
            )}

            <div>
              <label className="block text-xs font-bold text-[#6E6A63] uppercase tracking-wider mb-2">
                Correo Electrónico
              </label>
              <div className="relative">
                <Mail size={18} strokeWidth={1.75} className="absolute left-3 top-1/2 -translate-y-1/2 text-[#6E6A63]" />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full pl-10 pr-4 py-3.5 text-sm bg-[#F9F7F2] border border-[#E5E1D8] rounded-xl text-[#2C2C2C] placeholder-[#6E6A63] focus:border-[#556B2F] focus:outline-none transition-colors"
                  placeholder="tu@correo.com"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-[#6E6A63] uppercase tracking-wider mb-2">
                Contraseña
              </label>
              <div className="relative">
                <Lock size={18} strokeWidth={1.75} className="absolute left-3 top-1/2 -translate-y-1/2 text-[#6E6A63]" />
                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full pl-10 pr-10 py-3.5 text-sm bg-[#F9F7F2] border border-[#E5E1D8] rounded-xl text-[#2C2C2C] placeholder-[#6E6A63] focus:border-[#556B2F] focus:outline-none transition-colors"
                  placeholder="••••••••"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-1 top-1/2 -translate-y-1/2 p-2.5 min-w-[44px] min-h-[44px] flex items-center justify-center text-[#6E6A63] hover:text-[#2C2C2C]"
                >
                  {showPassword ? <EyeOff size={18} strokeWidth={1.75} /> : <Eye size={18} strokeWidth={1.75} />}
                </button>
              </div>
            </div>

            <div>
              <button
                type="submit"
                disabled={loading}
                className="w-full flex justify-center py-4 px-4 rounded-xl shadow-sm text-sm font-bold text-white bg-[#556B2F] hover:bg-[#435524] focus:outline-none transition-all uppercase tracking-wider disabled:opacity-50"
              >
                {loading ? 'Entrando...' : 'Iniciar Sesión'}
              </button>
            </div>
          </form>

          <div className="mt-6 text-center">
            <p className="text-sm text-[#6E6A63]">
              ¿No tienes cuenta?{' '}
              <Link href="/registro" className="text-[#556B2F] font-bold hover:underline">
                Regístrate aquí
              </Link>
            </p>
          </div>
        </div>
      </div>
    </main>
  );
}
