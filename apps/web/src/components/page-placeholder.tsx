import Link from "next/link";
import { notFound } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Card, CardDescription, CardTitle } from "@/components/ui/card";
import { getDictionary, isLocale, type Dictionary } from "@/lib/i18n";

/**
 * VAQTINCHALIK sahifa: haqiqiy funksiya hali yozilmagan.
 * Sahifani haqiqiy qilishda shu komponentni olib tashlab, o'z kodingizni yozing.
 */
export async function PagePlaceholder({
  locale,
  pageKey,
}: {
  locale: string;
  pageKey: keyof Dictionary["pages"];
}) {
  if (!isLocale(locale)) notFound();
  const t = await getDictionary(locale);
  const page = t.pages[pageKey];

  return (
    <main className="container py-10 md:py-16">
      <Card className="mx-auto max-w-2xl text-center">
        <span className="inline-block rounded-md bg-muted px-3 py-1 text-xs font-medium text-muted-foreground">
          {t.placeholder.badge} · {t.placeholder.planned}: {page.milestone}
        </span>
        <CardTitle className="mt-4 text-2xl md:text-3xl">{page.title}</CardTitle>
        <CardDescription className="text-base">{page.desc}</CardDescription>
        <p className="mt-4 text-sm text-muted-foreground">{t.placeholder.note}</p>
        <div className="mt-6">
          <Button asChild variant="outline">
            <Link href={`/${locale}`}>{t.placeholder.home}</Link>
          </Button>
        </div>
      </Card>
    </main>
  );
}
