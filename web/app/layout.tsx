import './globals.css';
import { Metadata, Viewport } from 'next';
import Providers from '@/components/Providers';

export const metadata: Metadata = {
  title: 'Eventia | Marketplace de Lujo Orgánico',
  description: 'Curaduría de Proveedores para Eventos. Encuentra talento extraordinario para celebraciones memorables.',
  manifest: '/manifest.json',
  appleWebApp: {
    capable: true,
    statusBarStyle: 'black-translucent',
    title: 'Eventia',
  },
};

export const viewport: Viewport = {
  themeColor: '#FDFBF7',
  width: 'device-width',
  initialScale: 1,
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="es">
      <body className="bg-organic-bg text-organic-text min-h-screen font-sans">
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
