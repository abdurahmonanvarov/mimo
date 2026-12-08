import { notFound } from "next/navigation";
import { SectionNav } from "@/components/section-nav";
import { getDictionary, isLocale } from "@/lib/i18n";

export default async function Layout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const t = await getDictionary(locale);
  return (
    <>
      <SectionNav
        locale={locale}
        title={t.nav.shop}
        items={[
          { href: "/shop", label: t.nav.shop },
          { href: "/cart", label: t.nav.cart },
          { href: "/login", label: t.nav.login },
        ]}
      />
      {children}
    </>
  );
}
