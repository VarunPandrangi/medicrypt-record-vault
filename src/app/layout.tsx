import type { Metadata } from 'next';
import type { ReactNode } from 'react';
import { Providers } from './providers';
import './globals.css';

export const metadata: Metadata = {
  title: 'MediCrypt | Record Vault Demo',
  description: 'A local Ethereum demo for registering synthetic record references.',
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" className="dark">
      <body className="bg-zinc-900 text-zinc-100">
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
