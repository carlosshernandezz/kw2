import type { Metadata } from 'next';
import AppSidebar from '@/components/AppSidebar';
import './globals.css';

export const metadata: Metadata = {
  title: 'KW2 Mesa',
  description: 'Sistema interno KW2',
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="es" className="h-full antialiased">
      <body className="min-h-full bg-slate-50 text-slate-800">
        <div className="min-h-screen">
          <AppSidebar />
          <main className="min-h-screen px-4 py-6 md:ml-64 md:px-8 md:py-8">{children}</main>
        </div>
      </body>
    </html>
  );
}
