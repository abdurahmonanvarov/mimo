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
        title={t.nav.partner}
        items={[
          { href: "/partner", label: t.nav.dashboard },
          { href: "/partner/products", label: t.nav.products },
          { href: "/partner/orders", label: t.nav.orders },
          { href: "/partner/delivery", label: t.nav.delivery },
          { href: "/partner/reviews", label: t.nav.reviews },
          { href: "/partner/stats", label: t.nav.stats },
        ]}
      />
      {children}
    </>
  );
}
