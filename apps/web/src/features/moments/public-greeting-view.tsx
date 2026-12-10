"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { mimoStore, useMimoStoreTick } from "@/lib/storage/mimo-store";

export function PublicGreetingView({
  locale,
  slug,
}: {
  locale: string;
  slug: string;
}) {
  useMimoStoreTick();
  const searchParams = useSearchParams();
  const storedPage = mimoStore.getGreetingPageById(slug);

  let decodedPage = null;
  const raw = searchParams.get("d");
  if (!storedPage && raw) {
    try {
      const parsed = JSON.parse(decodeURIComponent(escape(atob(raw))));
      decodedPage = {
        recipientName: parsed.r || "",
        occasion: parsed.o || "Tabrik",
        title: parsed.t || "",
        message: parsed.m || "",
        mediaUrl: parsed.u || "",
      };
    } catch {
      decodedPage = null;
    }
  }

  const page = storedPage ?? decodedPage;

  if (!page) {
    return (
      <main className="container max-w-lg py-20 text-center">
        <h1 className="font-display text-2xl font-bold">
          Tabrik sahifasi topilmadi
        </h1>
        <p className="mt-2 text-sm text-muted-foreground">
          QR-kod havolasi eskirgan yoki o‘chirilgan bo‘lishi mumkin.
        </p>
        <div className="mt-6">
          <Button asChild>
            <Link href={`/${locale}`}>Bosh sahifaga o‘tish</Link>
          </Button>
        </div>
      </main>
    );
  }

  return (
    <main className="container max-w-xl py-12 md:py-20">
      <Card className="overflow-hidden border-2 border-primary/20 bg-gradient-to-b from-primary/5 via-background to-violet-500/5 p-8 text-center shadow-xl">
        <span className="inline-block rounded-full bg-primary/10 px-3.5 py-1 text-xs font-semibold text-primary">
          {page.occasion}
        </span>

        <p className="mt-4 text-sm font-medium text-muted-foreground">
          Hurmatli <b className="text-foreground">{page.recipientName}</b> uchun
          maxsus tabrik:
        </p>

        <h1 className="mt-2 font-display text-3xl font-bold md:text-4xl">
          {page.title}
        </h1>

        {page.mediaUrl && (
          <div className="mt-6 overflow-hidden rounded-2xl border border-border">
            <img
              src={page.mediaUrl}
              alt={page.title}
              className="max-h-72 w-full object-cover"
            />
          </div>
        )}

        <p className="mt-6 whitespace-pre-line text-base leading-relaxed text-foreground/90">
          {page.message}
        </p>

        <div className="mt-8 border-t border-border/60 pt-5">
          <Link
            href={`/${locale}`}
            className="text-xs font-semibold tracking-wider text-primary"
          >
            MIMO orqali tayyorlandi ✨
          </Link>
        </div>
      </Card>
    </main>
  );
}
