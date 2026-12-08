"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { LOCALES, type Locale } from "@mimo/shared";

const LABELS: Record<Locale, string> = {
  uz: "UZ",
  ru: "RU",
  en: "EN",
};

export function LanguageSwitcher({ current }: { current: Locale }) {
  const pathname = usePathname() ?? "/";
  const segments = pathname.split("/");
  const rest = segments.slice(2).join("/");

  return (
    <nav className="flex items-center gap-3 text-sm" aria-label="Language">
      {LOCALES.map((locale) => (
        <Link
          key={locale}
          href={`/${locale}${rest ? `/${rest}` : ""}`}
          aria-current={locale === current ? "page" : undefined}
          className={
            locale === current
              ? "font-bold text-primary"
              : "text-muted-foreground transition-colors hover:text-foreground"
          }
        >
          {LABELS[locale]}
        </Link>
      ))}
    </nav>
  );
}
