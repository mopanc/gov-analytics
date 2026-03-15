import type { Metadata } from 'next';
import './globals.css';
import SidebarLayout from '@/components/layout/SidebarLayout';

export const metadata: Metadata = {
  title: 'GOV - Análise de Despesa Pública',
  description: 'Plataforma de análise e transparência da despesa pública em Portugal',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="pt">
      <body className="bg-gray-50 text-gray-900 antialiased">
        <SidebarLayout>{children}</SidebarLayout>
      </body>
    </html>
  );
}
