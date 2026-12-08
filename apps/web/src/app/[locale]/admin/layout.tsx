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
        title={t.nav.admin}
        items={[
          { href: "/admin/shops", label: t.nav.shops },
          { href: "/admin/users", label: t.nav.users },
          { href: "/admin/products", label: t.nav.products },
          { href: "/admin/orders", label: t.nav.orders },
          { href: "/admin/categories", label: t.nav.categories },
          { href: "/admin/reports", label: t.nav.reports },
          { href: "/admin/moderation", label: t.nav.moderation },
          { href: "/admin/audit-logs", label: t.nav.audit },
        ]}
      />
      {children}
    </>
  );
}
