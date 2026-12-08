import Link from "next/link";
import type { Locale } from "@mimo/shared";
import { LanguageSwitcher } from "./ui/language-switcher";

export interface NavItem {
  /** Manzil, tilsiz: masalan "/app/moments" */
  href: string;
  label: string;
}

export function SectionNav({
  locale,
  title,
  items,
}: {
  locale: Locale;
  title: string;
  items: NavItem[];
}) {
  return (
    <header className="sticky top-0 z-10 border-b border-border bg-background/90 backdrop-blur">
      <div className="container flex flex-wrap items-center gap-x-6 gap-y-2 py-3">
        <Link
          href={`/${locale}`}
          className="font-display text-lg font-semibold text-primary"
        >
          MIMO
          <span className="ml-2 text-xs font-normal tracking-wide text-muted-foreground">
            {title}
          </span>
        </Link>

        <nav
          aria-label={title}
          className="flex flex-wrap gap-x-4 gap-y-1 text-sm"
        >
          {items.map((i) => (
            <Link
              key={i.href}
              href={`/${locale}${i.href}`}
              className="text-muted-foreground hover:text-foreground"
            >
              {i.label}
            </Link>
          ))}
        </nav>

        {/* Language Switcher */}
        <div className="ml-auto">
          <LanguageSwitcher current={locale} />
        </div>
      </div>
    </header>
  );
}
