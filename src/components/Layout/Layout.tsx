import type { ReactNode } from 'react';
import { Header } from './Header';
import { Toasts } from './Toasts';

interface LayoutProps {
  children: ReactNode;
}

export function Layout({ children }: LayoutProps) {
  return (
    <div className="min-h-screen flex flex-col">
      <Header />
      <main className="flex-1">
        {children}
      </main>
      <Toasts />
    </div>
  );
}
