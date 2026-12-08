import type { Metadata, Viewport } from "next";
import { notFound } from "next/navigation";
import { LOCALES, type Locale } from "@mimo/shared";
import { isLocale } from "@/lib/i18n";
// @ts-ignore Next.js processes this stylesheet import at build time.
import "../globals.css";

export const metadata: Metadata = {
  title: {
    default: "MIMO — Make Moments Matter",
    template: "%s · MIMO",
  },
  description: "Digital celebrations, collaborative greetings and gifts.",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#fbf6ee",
};

export function generateStaticParams() {
  return LOCALES.map((locale) => ({ locale }));
}

export default async function LocaleLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;

  if (!isLocale(locale)) notFound();

  const currentLocale: Locale = locale;

  return (
    <html lang={currentLocale}>
      <body className="min-h-screen font-sans">{children}</body>
    </html>
  );
}
