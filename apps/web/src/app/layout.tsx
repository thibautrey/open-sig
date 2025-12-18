import "./globals.css";

import { Header } from "@/components/header";
import { Inter } from "next/font/google";
import type { Metadata } from "next";
import { Providers } from "@/components/providers";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
});

export const metadata: Metadata = {
  title: "opensig - Plateforme Géospatiale",
  description: "Plateforme géospatiale avec séparation stricte RAW/MAP/VIEW",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="fr" suppressHydrationWarning className="h-full w-full">
      <body className={`${inter.variable} font-sans antialiased h-full w-full overflow-hidden flex flex-col`}>
        <Providers>
          <Header />
          <main className="flex flex-1 overflow-hidden w-full min-h-0">
            {children}
          </main>
        </Providers>
      </body>
    </html>
  );
}
