import { NextResponse } from 'next/server';
import { connectDB } from '@/lib/db';
import Usuario from '@/Models/Usuario';
import bcrypt from 'bcryptjs';

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { nombre, email, password, rol } = body;

    if (!nombre || !email || !password) {
      return NextResponse.json({ error: 'Nombre, correo y contraseña son requeridos' }, { status: 400 });
    }

    if (password.length < 6) {
      return NextResponse.json({ error: 'La contraseña debe tener al menos 6 caracteres' }, { status: 400 });
    }

    const rolValido = rol === 'proveedor' ? 'proveedor' : 'cliente';

    await connectDB();

    // Verificar que el email no exista
    const existente = await Usuario.findOne({ email: email.toLowerCase().trim() });
    if (existente) {
      return NextResponse.json({ error: 'Ya existe una cuenta con ese correo' }, { status: 409 });
    }

    // Hashear contraseña
    const salt = await bcrypt.genSalt(10);
    const password_hash = await bcrypt.hash(password, salt);

    // Crear usuario
    const nuevoUsuario = new Usuario({
      nombre: nombre.trim(),
      email: email.toLowerCase().trim(),
      password_hash,
      rol: rolValido,
      plan: 'BASICO',
      // Si es proveedor, inicializar campos de perfil
      ...(rolValido === 'proveedor' ? {
        nombre_negocio: nombre.trim(),
        disponible: false,
        aprobado: false,
      } : {})
    });

    await nuevoUsuario.save();

    return NextResponse.json({
      success: true,
      message: 'Cuenta creada correctamente',
      user: {
        id: nuevoUsuario._id.toString(),
        email: nuevoUsuario.email,
        nombre: nuevoUsuario.nombre,
        rol: nuevoUsuario.rol,
      }
    }, { status: 201 });
  } catch (error: any) {
    if (error.code === 11000) {
      return NextResponse.json({ error: 'Ya existe una cuenta con ese correo' }, { status: 409 });
    }
    return NextResponse.json({ error: error.message || 'Error al crear la cuenta' }, { status: 500 });
  }
}
