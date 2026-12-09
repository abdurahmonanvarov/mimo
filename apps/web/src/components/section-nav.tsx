"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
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
  const [open, setOpen] = useState(false);
  const pathname = usePathname();

  // Boshqa sahifaga o'tilganda menyuni avtomatik yopish
  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  // Menyu ochiq paytda orqa fon scroll bo'lmasligi va Escape tugmasi ishlashi uchun
  useEffect(() => {
    if (!open) return;
    document.body.style.overflow = "hidden";
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  const isActive = (href: string) => {
    const fullHref = `/${locale}${href}`;
    return pathname === fullHref || pathname.startsWith(`${fullHref}/`);
  };

  return (
    <>
      <header className="sticky top-0 z-30 border-b border-border/80 bg-background/85 shadow-sm backdrop-blur-md">
        {/* TELEFON KO'RINISHI: chapda Burger, o'rtada MIMO, o'ngda Til */}
        <div className="container grid h-14 grid-cols-3 items-center md:hidden">
          <div className="flex items-center justify-start">
            <button
              type="button"
              onClick={() => setOpen(true)}
              aria-label="Menyuni ochish"
              aria-expanded={open}
              className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-primary/20 bg-primary/10 text-primary transition hover:bg-primary/20 active:scale-95"
            >
              <svg
                className="h-5 w-5"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.2"
                strokeLinecap="round"
              >
                <line x1="4" y1="7" x2="20" y2="7" />
                <line x1="4" y1="12" x2="20" y2="12" />
                <line x1="4" y1="17" x2="15" y2="17" />
              </svg>
            </button>
          </div>

          <div className="flex justify-center">
            <Link
              href={`/${locale}`}
              className="bg-gradient-to-r from-primary via-indigo-500 to-violet-600 bg-clip-text font-display text-xl font-extrabold tracking-wider text-transparent"
            >
              MIMO
            </Link>
          </div>

          <div className="flex items-center justify-end">
            <LanguageSwitcher current={locale} />
          </div>
        </div>

        {/* KOMPYUTER KO'RINISHI */}
        <div className="container hidden items-center gap-x-6 py-3 md:flex">
          <Link
            href={`/${locale}`}
            className="flex items-center gap-2.5 font-display text-xl font-extrabold tracking-wide"
          >
            <span className="bg-gradient-to-r from-primary via-indigo-500 to-violet-600 bg-clip-text text-transparent">
              MIMO
            </span>
            <span className="rounded-full bg-primary/10 px-2.5 py-0.5 text-xs font-medium text-primary">
              {title}
            </span>
          </Link>

          <nav
            aria-label={title}
            className="flex flex-wrap items-center gap-1.5 text-sm"
          >
            {items.map((i) => {
              const active = isActive(i.href);
              return (
                <Link
                  key={i.href}
                  href={`/${locale}${i.href}`}
                  className={
                    active
                      ? "rounded-lg bg-primary px-3 py-1.5 font-medium text-primary-foreground shadow-sm transition"
                      : "rounded-lg px-3 py-1.5 font-medium text-muted-foreground transition hover:bg-primary/10 hover:text-primary"
                  }
                >
                  {i.label}
                </Link>
              );
            })}
          </nav>

          <div className="ml-auto">
            <LanguageSwitcher current={locale} />
          </div>
        </div>
      </header>

      {/* TELEFON UCHUN OCHILADIGAN MENYU OYNASI */}
      {open && (
        <div className="fixed inset-0 z-50 md:hidden">
          {/* Qoraytirilgan orqa fon (ustiga bossa yopiladi) */}
          <div
            onClick={() => setOpen(false)}
            className="fixed inset-0 bg-black/50 backdrop-blur-sm transition-opacity"
          />

          {/* Ochilgan menyu paneli */}
          <aside className="fixed inset-y-0 left-0 flex w-[82%] max-w-xs flex-col border-r border-border bg-gradient-to-b from-background via-background to-primary/5 shadow-2xl">
            {/* Oynaning tepa qismi va yopish burger tugmasi */}
            <div className="flex h-14 items-center justify-between border-b border-border/80 px-4">
              <div className="flex items-center gap-2">
                <span className="bg-gradient-to-r from-primary via-indigo-500 to-violet-600 bg-clip-text font-display text-xl font-extrabold tracking-wider text-transparent">
                  MIMO
                </span>
                <span className="rounded-full bg-primary/10 px-2.5 py-0.5 text-xs font-medium text-primary">
                  {title}
                </span>
              </div>

              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label="Menyuni yopish"
                className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-primary/20 bg-primary/10 text-primary transition hover:bg-primary hover:text-primary-foreground active:scale-95"
              >
                {/* Burger / Yopish ikonkasi */}
                <svg
                  className="h-5 w-5"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.2"
                  strokeLinecap="round"
                >
                  <line x1="6" y1="6" x2="18" y2="18" />
                  <line x1="6" y1="18" x2="18" y2="6" />
                </svg>
              </button>
            </div>

            {/* Ichidagi navigatsiya tugmalari */}
            <nav
              aria-label={title}
              className="flex-1 space-y-1.5 overflow-y-auto p-4"
            >
              {items.map((i) => {
                const active = isActive(i.href);
                return (
                  <Link
                    key={i.href}
                    href={`/${locale}${i.href}`}
                    onClick={() => setOpen(false)}
                    className={
                      active
                        ? "flex items-center justify-between rounded-xl bg-gradient-to-r from-primary to-indigo-600 px-4 py-3 text-sm font-semibold text-white shadow-md shadow-primary/20"
                        : "flex items-center justify-between rounded-xl px-4 py-3 text-sm font-medium text-foreground/85 transition hover:bg-primary/10 hover:text-primary"
                    }
                  >
                    <span>{i.label}</span>
                    <span
                      className={
                        active ? "text-white/90" : "text-muted-foreground/50"
                      }
                    >
                      →
                    </span>
                  </Link>
                );
              })}
            </nav>

            {/* Pastki qismda til almashtirgich */}
            <div className="border-t border-border/80 bg-muted/30 p-4">
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-muted-foreground">
                  Til / Язык
                </span>
                <LanguageSwitcher current={locale} />
              </div>
            </div>
          </aside>
        </div>
      )}
    </>
  );
}
