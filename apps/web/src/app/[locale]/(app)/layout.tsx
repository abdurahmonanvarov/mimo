import { notFound } from "next/navigation";
import { SectionNav } from "@/components/section-nav";
import { AuthGate } from "@/features/auth/auth-gate";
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
        title={t.nav.dashboard}
        items={[
          { href: "/app", label: t.nav.dashboard },
          { href: "/app/moments", label: t.nav.moments },
          { href: "/app/together", label: t.nav.together },
          { href: "/app/chat", label: t.nav.chat },
          { href: "/shop", label: t.nav.shop },
          { href: "/app/orders", label: t.nav.orders },
          { href: "/app/profile", label: t.nav.profile },
        ]}
      />
      <AuthGate locale={locale} loadingText={t.common.loading}>
        {children}
      </AuthGate>
    </>
  );
}
