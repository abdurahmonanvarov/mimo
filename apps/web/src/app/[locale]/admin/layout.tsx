import { notFound } from "next/navigation";
import { SuperAdminShell } from "@/features/admin/super-admin-shell";
import { isLocale } from "@/lib/i18n";

export default async function AdminLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  return <SuperAdminShell locale={locale}>{children}</SuperAdminShell>;
}
