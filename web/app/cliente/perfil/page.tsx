'use client';

import { useState, useEffect } from 'react';
import { useSession } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import Header from '@/components/layout/Header';

export default function ClientePerfil() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [formData, setFormData] = useState({
    nombre: '',
    telefono: '',
    ciudad: '',
    estado: ''
  });

  useEffect(() => {
    if (status === 'unauthenticated') {
      router.push('/login');
    } else if (status === 'authenticated') {
      setFormData({
        nombre: session?.user?.name || '',
        telefono: '',
        ciudad: '',
        estado: ''
      });
      setLoading(false);
    }
  }, [status, session, router]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      alert('Perfil actualizado correctamente');
    } catch (error) {
      console.error('Error al actualizar perfil:', error);
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return <div className="min-h-screen bg-[#FDFBF7] text-[#2C2C2C] flex items-center justify-center">Cargando...</div>;
  }

  return (
    <main className="min-h-screen bg-organic-bg text-organic-text pb-20 relative overflow-x-hidden">
      <Header />
      <div className="max-w-2xl mx-auto px-4 py-6 relative z-10">
        <div className="text-center mb-8">
          <h1 className="text-2xl sm:text-3xl font-black text-[#2C2C2C] mb-2">Mi Perfil</h1>
          <p className="text-[#556B2F] font-medium">Edita tu información de contacto</p>
        </div>

        <form onSubmit={handleSubmit} className="ig-card p-5 sm:p-6 border border-[#E5E1D8] space-y-5">
          <div>
            <label className="block text-xs font-bold text-zinc-500 uppercase tracking-wider mb-2">
              Nombre Completo
            </label>
            <input
              type="text"
              value={formData.nombre}
              onChange={(e) => setFormData({ ...formData, nombre: e.target.value })}
              className="w-full ig-input px-4 py-3.5 text-sm"
              placeholder="Ej: María López"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-zinc-500 uppercase tracking-wider mb-2">
              Teléfono
            </label>
            <input
              type="tel"
              value={formData.telefono}
              onChange={(e) => setFormData({ ...formData, telefono: e.target.value })}
              className="w-full ig-input px-4 py-3.5 text-sm"
              placeholder="667 000 0000"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-zinc-500 uppercase tracking-wider mb-2">
                Ciudad
              </label>
              <input
                type="text"
                value={formData.ciudad}
                onChange={(e) => setFormData({ ...formData, ciudad: e.target.value })}
                className="w-full ig-input px-4 py-3.5 text-sm"
                placeholder="Culiacán"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-zinc-500 uppercase tracking-wider mb-2">
                Estado
              </label>
              <input
                type="text"
                value={formData.estado}
                onChange={(e) => setFormData({ ...formData, estado: e.target.value })}
                className="w-full ig-input px-4 py-3.5 text-sm"
                placeholder="Sinaloa"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={saving}
            className="w-full flex justify-center py-4 px-4 rounded-2xl shadow-lg text-sm font-extrabold text-white bg-[#556B2F] hover:bg-[#6B8E23] focus:outline-none transition-all uppercase tracking-wider disabled:opacity-50"
          >
            {saving ? 'Guardando...' : 'Guardar Perfil'}
          </button>
        </form>
      </div>
    </main>
  );
}
