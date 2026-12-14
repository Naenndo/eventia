import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { uploadImage, uploadVideo } from '@/lib/cloudinary';

export async function POST(request: Request) {
  const session = await getServerSession(authOptions);
  if (!session) {
    return NextResponse.json({ error: 'No autorizado' }, { status: 401 });
  }

  // Solo proveedores y admins pueden subir archivos
  const rol = (session.user as any)?.rol;
  if (rol !== 'proveedor' && rol !== 'admin') {
    return NextResponse.json({ error: 'Solo los proveedores pueden subir archivos' }, { status: 403 });
  }

  try {
    const formData = await request.formData();
    const file = formData.get('file') as File;
    const tipo = formData.get('tipo') as string;

    if (!file) {
      return NextResponse.json({ error: 'No se proporcionó ningún archivo' }, { status: 400 });
    }

    const formatosImagen = ['image/jpeg', 'image/png', 'image/webp'];
    const formatosVideo = ['video/mp4', 'video/webm', 'video/quicktime'];

    if (tipo === 'foto' && !formatosImagen.includes(file.type)) {
      return NextResponse.json({ error: 'Solo se permiten imágenes JPG, PNG o WebP' }, { status: 400 });
    }
    if (tipo === 'video' && !formatosVideo.includes(file.type)) {
      return NextResponse.json({ error: 'Solo se permiten videos MP4, WebM o MOV' }, { status: 400 });
    }

    const tamañoMax = tipo === 'foto' ? 5 * 1024 * 1024 : 50 * 1024 * 1024;
    if (file.size > tamañoMax) {
      return NextResponse.json({ 
        error: `El archivo no debe superar los ${tipo === 'foto' ? '5MB' : '50MB'}` 
      }, { status: 400 });
    }

    const buffer = Buffer.from(await file.arrayBuffer());

    let result;
    if (tipo === 'video') {
      result = await uploadVideo(buffer);
    } else {
      result = await uploadImage(buffer);
    }

    return NextResponse.json({
      success: true,
      url: result.url,
      public_id: result.public_id,
      width: result.width,
      height: result.height
    });
  } catch (error: any) {
    return NextResponse.json({ 
      error: error.message || 'Error al subir el archivo' 
    }, { status: 500 });
  }
}
