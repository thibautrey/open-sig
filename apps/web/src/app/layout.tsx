import './globals.css';

import { Header } from '@/components/header';
import { Inter } from 'next/font/google';
import type { Metadata } from 'next';
import { Providers } from '@/components/providers';
import { NextIntlClientProvider } from 'next-intl';
import { getMessages } from 'next-intl/server';
import { routing } from '@/i18n/routing';

const inter = Inter({
  subsets: ['latin'],
  variable: '--font-inter',
});

export const metadata: Metadata = {
  title: 'opensig - Plateforme Géospatiale',
  description: 'Plateforme géospatiale avec séparation stricte RAW/MAP/VIEW',
};

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const messages = await getMessages();

  return (
    <html suppressHydrationWarning className="h-full w-full">
      <body
        className={`${inter.variable} font-sans antialiased h-full w-full overflow-hidden flex flex-col`}
      >
        <NextIntlClientProvider messages={messages}>
          <Providers>
            <Header />
            <main className="flex flex-1 overflow-hidden w-full min-h-0">{children}</main>
          </Providers>
        </NextIntlClientProvider>
      </body>
    </html>
  );
}
