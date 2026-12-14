'use client';

import { useState, useRef } from 'react';
import { Upload, X, Image as ImageIcon, Loader2, Video } from 'lucide-react';
import { cn } from '@/lib/utils';

interface ImageUploadProps {
  onUpload: (url: string) => void;
  maxFiles?: number;
  accept?: string;
  currentImages?: string[];
  onRemove?: (url: string) => void;
  tipo?: 'foto' | 'video';
}

export default function ImageUpload({ onUpload, maxFiles = 5, accept = 'image/*', currentImages = [], onRemove, tipo = 'foto' }: ImageUploadProps) {
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState('');
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    if (currentImages.length + files.length > maxFiles) {
      setError(`Máximo ${maxFiles} archivos permitidos`);
      return;
    }

    setUploading(true);
    setError('');

    for (let i = 0; i < files.length; i++) {
      const file = files[i];

      const formatosImagen = ['image/jpeg', 'image/png', 'image/webp'];
      const formatosVideo = ['video/mp4', 'video/webm', 'video/quicktime'];

      if (tipo === 'foto' && !formatosImagen.includes(file.type)) {
        setError('Solo se permiten imágenes JPG, PNG o WebP');
        continue;
      }
      if (tipo === 'video' && !formatosVideo.includes(file.type)) {
        setError('Solo se permiten videos MP4, WebM o MOV');
        continue;
      }

      const tamañoMax = tipo === 'foto' ? 5 * 1024 * 1024 : 50 * 1024 * 1024;
      if (file.size > tamañoMax) {
        setError(`El archivo no debe superar los ${tipo === 'foto' ? '5MB' : '50MB'}`);
        continue;
      }

      try {
        const formData = new FormData();
        formData.append('file', file);
        formData.append('tipo', tipo);

        const res = await fetch('/api/upload', {
          method: 'POST',
          body: formData
        });

        const data = await res.json();
        if (!res.ok) {
          throw new Error(data.error || 'Error al subir el archivo');
        }

        onUpload(data.url);
      } catch (err: any) {
        setError(err.message || 'Error al subir el archivo');
      }
    }

    setUploading(false);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  return (
    <div className="space-y-3">
      {currentImages.length > 0 && (
        <div className="grid grid-cols-3 gap-2">
          {currentImages.map((url, i) => (
            <div key={i} className="relative aspect-square bg-organic-card rounded-xl overflow-hidden group">
              {tipo === 'video' ? (
                <video src={url} className="w-full h-full object-cover" />
              ) : (
                <img src={url} alt={`Archivo ${i + 1}`} className="w-full h-full object-cover" />
              )}
              {onRemove && (
                <button
                  onClick={() => onRemove(url)}
                  className="absolute top-1.5 right-1.5 w-9 h-9 sm:w-6 sm:h-6 sm:top-2 sm:right-2 rounded-full bg-organic-cancelled text-white flex items-center justify-center opacity-100 sm:opacity-0 sm:group-hover:opacity-100 focus:opacity-100 transition-opacity"
                >
                  <X size={12} strokeWidth={1.75} />
                </button>
              )}
            </div>
          ))}
        </div>
      )}

      {currentImages.length < maxFiles && (
        <button
          onClick={() => fileInputRef.current?.click()}
          disabled={uploading}
          className="w-full border-2 border-dashed border-organic-border rounded-xl p-5 sm:p-6 min-h-[44px] flex flex-col items-center justify-center gap-2 hover:border-organic-olive transition-colors cursor-pointer disabled:opacity-50"
        >
          {uploading ? (
            <>
              <Loader2 size={24} strokeWidth={1.75} className="text-organic-muted animate-spin" />
              <span className="text-sm text-organic-muted">Subiendo... (moderación automática)</span>
            </>
          ) : (
            <>
              {tipo === 'video' ? (
                <Video size={24} strokeWidth={1.75} className="text-organic-muted" />
              ) : (
                <ImageIcon size={24} strokeWidth={1.75} className="text-organic-muted" />
              )}
              <span className="text-sm text-organic-muted">
                Subir {tipo === 'video' ? 'video' : 'imagen'} ({currentImages.length}/{maxFiles})
              </span>
            </>
          )}
        </button>
      )}

      {error && (
        <p className="text-sm text-organic-cancelled">{error}</p>
      )}

      <input
        ref={fileInputRef}
        type="file"
        accept={accept}
        multiple
        onChange={handleFileSelect}
        className="hidden"
      />
    </div>
  );
}
