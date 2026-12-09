import { notFound } from "next/navigation";
import { ResetPasswordForm } from "@/features/auth/reset-password-form";
import { getDictionary, isLocale } from "@/lib/i18n";

export default async function Page({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ oobCode?: string | string[] }>;
}) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const { oobCode } = await searchParams;
  const t = await getDictionary(locale);
  return (
    <main className="container py-10 md:py-16">
      <ResetPasswordForm
        locale={locale}
        t={t.reset}
        oobCode={typeof oobCode === "string" ? oobCode : null}
      />
    </main>
  );
}
