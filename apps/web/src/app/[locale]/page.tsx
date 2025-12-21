import { setRequestLocale } from 'next-intl/server';

export default async function Home({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);

  return (
    <div className="flex flex-col items-center justify-center h-full w-full">
      <h1 className="text-4xl font-bold mb-4">opensig</h1>
      <p className="text-lg text-muted-foreground">
        Plateforme géospatiale avec séparation stricte RAW/MAP/VIEW
      </p>
    </div>
  );
}
