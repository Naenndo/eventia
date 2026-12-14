'use client';

import { useState, useEffect } from 'react';
import { useSession } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import Header from '@/components/layout/Header';
import { Search, Trash2, Edit3, ShieldCheck, UserCircle, Briefcase } from 'lucide-react';

interface Usuario {
  _id: string;
  nombre: string;
  email: string;
  rol: 'admin' | 'proveedor' | 'cliente';
  plan: 'BASICO' | 'ESENCIAL' | 'PRO';
  disponible: boolean;
  aprobado: boolean;
  verificado: boolean;
  fecha_registro: string;
  nombre_negocio?: string;
}

export default function AdminUsuarios() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [usuarios, setUsuarios] = useState<Usuario[]>([]);
  const [search, setSearch] = useState('');
  const [rolFilter, setRolFilter] = useState('');
  const [planFilter, setPlanFilter] = useState('');
  const [editingUser, setEditingUser] = useState<Usuario | null>(null);
  const [editPlan, setEditPlan] = useState('');
  const [editRol, setEditRol] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (status === 'unauthenticated') {
      router.push('/login');
    } else if (status === 'authenticated') {
      const rol = (session?.user as any)?.rol;
      if (rol !== 'admin') {
        router.push('/agenda');
      } else {
        fetchUsuarios();
      }
    }
  }, [status, session, router]);

  const fetchUsuarios = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (search) params.append('search', search);
      if (rolFilter) params.append('rol', rolFilter);
      if (planFilter) params.append('plan', planFilter);
      const res = await fetch(`/api/admin/usuarios?${params.toString()}`);
      const data = await res.json();
      if (Array.isArray(data)) setUsuarios(data);
    } catch {
      console.error('Error al cargar usuarios');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (status === 'authenticated') fetchUsuarios();
  }, [search, rolFilter, planFilter]);

  const handleEdit = (user: Usuario) => {
    setEditingUser(user);
    setEditPlan(user.plan);
    setEditRol(user.rol);
  };

  const handleSaveEdit = async () => {
    if (!editingUser) return;
    setSaving(true);
    try {
      const res = await fetch('/api/admin/usuarios', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userId: editingUser._id,
          plan: editPlan,
          rol: editRol,
        })
      });
      const data = await res.json();
      if (res.ok) {
        setEditingUser(null);
        fetchUsuarios();
      } else {
        alert(data.error || 'Error al actualizar');
      }
    } catch {
      alert('Error de conexión');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (user: Usuario) => {
    if (!confirm(`¿Eliminar a ${user.nombre} (${user.email})?`)) return;
    try {
      const res = await fetch(`/api/admin/usuarios?id=${user._id}`, { method: 'DELETE' });
      const data = await res.json();
      if (res.ok) {
        fetchUsuarios();
      } else {
        alert(data.error || 'Error al eliminar');
      }
    } catch {
      alert('Error de conexión');
    }
  };

  const rolIcon = (rol: string) => {
    if (rol === 'admin') return <ShieldCheck size={14} strokeWidth={1.75} className="text-organic-olive" />;
    if (rol === 'proveedor') return <Briefcase size={14} strokeWidth={1.75} className="text-organic-rescheduled" />;
    return <UserCircle size={14} strokeWidth={1.75} className="text-organic-muted" />;
  };

  const planColor = (plan: string) => {
    if (plan === 'PRO') return 'bg-organic-olive text-white';
    if (plan === 'ESENCIAL') return 'bg-organic-rescheduled text-white';
    return 'bg-organic-card text-organic-muted border border-organic-border';
  };

  if (loading) {
    return <div className="min-h-screen bg-[#FDFBF7] text-[#2C2C2C] flex items-center justify-center">Cargando usuarios...</div>;
  }

  return (
    <main className="min-h-screen bg-organic-bg text-organic-text pb-20 relative overflow-x-hidden">
      <Header />
      <div className="max-w-6xl mx-auto px-4 py-6 relative z-10 space-y-6">
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl sm:text-3xl font-black text-[#2C2C2C]">Gestión de Usuarios</h1>
            <p className="text-[#556B2F] font-medium">{usuarios.length} usuarios encontrados</p>
          </div>
          <Link href="/admin/dashboard" className="min-h-[44px] inline-flex items-center px-4 py-2 rounded-xl text-sm font-bold bg-organic-card text-organic-text border border-organic-border hover:bg-organic-bg transition-colors">
            ← Volver al Dashboard
          </Link>
        </div>

        {/* Filtros */}
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search size={18} strokeWidth={1.75} className="absolute left-3 top-1/2 -translate-y-1/2 text-organic-muted" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Buscar por nombre o email..."
              className="w-full pl-10 pr-4 py-3 text-sm bg-organic-card border border-organic-border rounded-xl text-organic-text placeholder-organic-muted focus:border-organic-olive focus:outline-none"
            />
          </div>
          <select
            value={rolFilter}
            onChange={(e) => setRolFilter(e.target.value)}
            className="min-h-[44px] bg-organic-card border border-organic-border rounded-xl px-4 py-2 text-sm text-organic-text focus:border-organic-olive focus:outline-none"
          >
            <option value="">Todos los roles</option>
            <option value="admin">Admin</option>
            <option value="proveedor">Proveedor</option>
            <option value="cliente">Cliente</option>
          </select>
          <select
            value={planFilter}
            onChange={(e) => setPlanFilter(e.target.value)}
            className="min-h-[44px] bg-organic-card border border-organic-border rounded-xl px-4 py-2 text-sm text-organic-text focus:border-organic-olive focus:outline-none"
          >
            <option value="">Todos los planes</option>
            <option value="BASICO">Básico</option>
            <option value="ESENCIAL">Esencial</option>
            <option value="PRO">Pro</option>
          </select>
        </div>

        {/* Tabla */}
        <div className="bg-white border border-organic-border rounded-2xl shadow-organic overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm min-w-[700px]">
              <thead>
                <tr className="border-b border-organic-border bg-organic-card">
                  <th className="text-left py-3 px-4 text-organic-muted font-semibold">Usuario</th>
                  <th className="text-left py-3 px-4 text-organic-muted font-semibold">Rol</th>
                  <th className="text-center py-3 px-4 text-organic-muted font-semibold">Plan</th>
                  <th className="text-center py-3 px-4 text-organic-muted font-semibold">Estado</th>
                  <th className="text-left py-3 px-4 text-organic-muted font-semibold">Registro</th>
                  <th className="text-center py-3 px-4 text-organic-muted font-semibold">Acciones</th>
                </tr>
              </thead>
              <tbody>
                {usuarios.map((user) => (
                  <tr key={user._id} className="border-b border-organic-border/50 hover:bg-organic-bg/50">
                    <td className="py-3 px-4">
                      <p className="font-bold text-organic-text">{user.nombre}</p>
                      <p className="text-xs text-organic-muted">{user.email}</p>
                      {user.nombre_negocio && (
                        <p className="text-xs text-organic-olive">{user.nombre_negocio}</p>
                      )}
                    </td>
                    <td className="py-3 px-4">
                      <span className="inline-flex items-center gap-1.5 text-xs font-bold">
                        {rolIcon(user.rol)}
                        <span className="capitalize">{user.rol}</span>
                      </span>
                    </td>
                    <td className="py-3 px-4 text-center">
                      <span className={`text-xs font-bold px-2 py-1 rounded-full ${planColor(user.plan)}`}>
                        {user.plan}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-center">
                      <span className={`text-xs font-bold ${user.disponible ? 'text-organic-settled' : 'text-organic-muted'}`}>
                        {user.disponible ? 'Activo' : 'Inactivo'}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-xs text-organic-muted">
                      {user.fecha_registro ? new Date(user.fecha_registro).toLocaleDateString('es-MX') : '—'}
                    </td>
                    <td className="py-3 px-4">
                      <div className="flex items-center justify-center gap-2">
                        {user.rol !== 'admin' && (
                          <>
                            <button
                              onClick={() => handleEdit(user)}
                              className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-lg bg-organic-card hover:bg-organic-bg border border-organic-border transition-colors"
                              title="Editar"
                            >
                              <Edit3 size={14} strokeWidth={1.75} />
                            </button>
                            <button
                              onClick={() => handleDelete(user)}
                              className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-lg bg-organic-cancelledSoft hover:bg-organic-cancelled/20 border border-organic-cancelled/30 transition-colors"
                              title="Eliminar"
                            >
                              <Trash2 size={14} strokeWidth={1.75} className="text-organic-cancelled" />
                            </button>
                          </>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {usuarios.length === 0 && (
            <div className="text-center py-8 text-organic-muted">No se encontraron usuarios</div>
          )}
        </div>

        {/* Modal de edición */}
        {editingUser && (
          <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/40 backdrop-blur-sm">
            <div className="bg-white w-full sm:max-w-md sm:rounded-2xl rounded-t-2xl p-6 shadow-elevated">
              <h3 className="text-lg font-editorial font-bold text-organic-text mb-4">
                Editar: {editingUser.nombre}
              </h3>
              <div className="space-y-4">
                <div>
                  <label className="block text-xs font-bold text-organic-muted uppercase tracking-wider mb-2">Rol</label>
                  <select
                    value={editRol}
                    onChange={(e) => setEditRol(e.target.value)}
                    className="w-full bg-organic-card border border-organic-border rounded-xl px-4 py-3 text-sm text-organic-text focus:border-organic-olive focus:outline-none"
                  >
                    <option value="cliente">Cliente</option>
                    <option value="proveedor">Proveedor</option>
                    <option value="admin">Admin</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold text-organic-muted uppercase tracking-wider mb-2">Plan</label>
                  <select
                    value={editPlan}
                    onChange={(e) => setEditPlan(e.target.value)}
                    className="w-full bg-organic-card border border-organic-border rounded-xl px-4 py-3 text-sm text-organic-text focus:border-organic-olive focus:outline-none"
                  >
                    <option value="BASICO">Básico</option>
                    <option value="ESENCIAL">Esencial</option>
                    <option value="PRO">Pro</option>
                  </select>
                </div>
                <div className="flex gap-3">
                  <button
                    onClick={handleSaveEdit}
                    disabled={saving}
                    className="flex-1 min-h-[44px] bg-organic-olive text-white font-bold py-3 rounded-xl text-sm hover:bg-organic-oliveHover transition-colors disabled:opacity-50"
                  >
                    {saving ? 'Guardando...' : 'Guardar'}
                  </button>
                  <button
                    onClick={() => setEditingUser(null)}
                    className="flex-1 min-h-[44px] bg-organic-card text-organic-text font-bold py-3 rounded-xl text-sm border border-organic-border hover:bg-organic-bg transition-colors"
                  >
                    Cancelar
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </main>
  );
}
