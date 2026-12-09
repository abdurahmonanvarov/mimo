import { notFound } from "next/navigation";
import { Card, CardDescription, CardTitle } from "@/components/ui/card";
import { HomeAuthButtons } from "@/features/auth/home-auth-buttons";
import { getDictionary, isLocale } from "@/lib/i18n";

const MODULE_KEYS = [
  "moments",
  "together",
  "chat",
  "qr",
  "shop",
  "partner",
  "admin",
] as const;

export default async function HomePage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const t = await getDictionary(locale);

  return (
    <main className="container py-12 md:py-20">
      <header className="mx-auto max-w-2xl text-center">
        <p className="font-display text-sm tracking-[0.3em] text-primary">
          {t.brand.name}
        </p>
        <h1 className="mt-4 font-display text-4xl font-semibold leading-tight md:text-6xl">
          {t.home.title}
        </h1>
        <p className="mt-5 text-lg text-muted-foreground">{t.home.subtitle}</p>
        <HomeAuthButtons
          locale={locale}
          startLabel={t.home.cta}
          loginLabel={t.home.login}
          openLabel={t.dashboard.hello}
          signOutLabel={t.dashboard.signOut}
        />
      </header>

      <section className="mt-16" aria-labelledby="status">
        <h2 id="status" className="font-display text-2xl font-semibold">
          {t.home.status}
        </h2>
        <p className="mt-1 text-sm text-muted-foreground">
          {t.home.statusNote}
        </p>
        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {MODULE_KEYS.map((k) => (
            <Card key={k}>
              <CardTitle>{t.modules[k].name}</CardTitle>
              <CardDescription>{t.modules[k].desc}</CardDescription>
            </Card>
          ))}
        </div>
      </section>
    </main>
  );
}
