import type { Metadata, Viewport } from 'next';
import localFont from 'next/font/local';
import type { ReactNode } from 'react';
import { COPY } from '@/lib/demo/copy';
import './globals.css';

const rubik = localFont({
  variable: '--font-rubik',
  display: 'swap',
  src: [
    { path: './fonts/rubik-hebrew-400-normal.woff2', weight: '400', style: 'normal' },
    { path: './fonts/rubik-latin-400-normal.woff2', weight: '400', style: 'normal' },
    { path: './fonts/rubik-hebrew-500-normal.woff2', weight: '500', style: 'normal' },
    { path: './fonts/rubik-latin-500-normal.woff2', weight: '500', style: 'normal' },
    { path: './fonts/rubik-hebrew-600-normal.woff2', weight: '600', style: 'normal' },
    { path: './fonts/rubik-latin-600-normal.woff2', weight: '600', style: 'normal' },
    { path: './fonts/rubik-hebrew-700-normal.woff2', weight: '700', style: 'normal' },
    { path: './fonts/rubik-latin-700-normal.woff2', weight: '700', style: 'normal' },
    { path: './fonts/rubik-hebrew-800-normal.woff2', weight: '800', style: 'normal' },
    { path: './fonts/rubik-latin-800-normal.woff2', weight: '800', style: 'normal' },
  ],
});

export const metadata: Metadata = {
  title: COPY.meta.title,
  description: COPY.meta.description,
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  viewportFit: 'cover',
  themeColor: '#1B0B5E',
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="he" dir="rtl" className={rubik.variable}>
      <body className="min-h-dvh font-sans antialiased">{children}</body>
    </html>
  );
}
