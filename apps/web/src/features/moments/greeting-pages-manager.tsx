"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Card, CardDescription, CardTitle } from "@/components/ui/card";
import { useAuthUser } from "@/features/auth/use-auth-user";
import {
  mimoStore,
  useMimoStoreTick,
  type LocalGreetingPage,
} from "@/lib/storage/mimo-store";

export function GreetingPagesManager({ locale }: { locale: string }) {
  const { user, loading } = useAuthUser();
  const router = useRouter();
  useMimoStoreTick();

  const [recipientName, setRecipientName] = useState("");
  const [occasion, setOccasion] = useState("Tug‘ilgan kun");
  const [title, setTitle] = useState("");
  const [message, setMessage] = useState("");
  const [mediaUrl, setMediaUrl] = useState("");
  const [copiedId, setCopiedId] = useState<string | null>(null);

  if (loading) {
    return (
      <main className="container py-12">
        <p className="text-sm text-muted-foreground">Yuklanmoqda...</p>
      </main>
    );
  }

  if (!user) {
    router.replace(`/${locale}/login`);
    return null;
  }

  const pages = mimoStore.getUserGreetingPages(user.uid);
  const origin =
    typeof window !== "undefined"
      ? window.location.origin
      : "http://localhost:3000";

  function handleCreate(e: React.FormEvent) {
    e.preventDefault();
    if (!user || !recipientName.trim() || !title.trim()) return;

    mimoStore.createGreetingPage({
      ownerId: user.uid,
      recipientName: recipientName.trim(),
      occasion,
      title: title.trim(),
      message: message.trim(),
      mediaUrl: mediaUrl.trim(),
    });

    setRecipientName("");
    setTitle("");
    setMessage("");
    setMediaUrl("");
  }

  function buildSharePath(pg: LocalGreetingPage) {
    const payload = encodeURIComponent(
      btoa(
        unescape(
          encodeURIComponent(
            JSON.stringify({
              r: pg.recipientName,
              o: pg.occasion,
              t: pg.title,
              m: pg.message,
              u: pg.mediaUrl,
            }),
          ),
        ),
      ),
    );
    return `/${locale}/m/${pg.id}?d=${payload}`;
  }

  function buildFullUrl(pg: LocalGreetingPage) {
    return `${origin}${buildSharePath(pg)}`;
  }

  function getQrImageUrl(pg: LocalGreetingPage) {
    const targetUrl = buildFullUrl(pg);
    return `https://api.qrserver.com/v1/create-qr-code/?size=240x240&data=${encodeURIComponent(targetUrl)}`;
  }

  function copyLink(pg: LocalGreetingPage) {
    navigator.clipboard.writeText(buildFullUrl(pg));
    setCopiedId(pg.id);
    setTimeout(() => setCopiedId(null), 2500);
  }

  return (
    <main className="container py-8 md:py-12">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <div>
          <Link
            href={`/${locale}/app`}
            className="text-sm font-medium text-muted-foreground hover:text-primary"
          >
            ← Kabinetga qaytish
          </Link>
          <h1 className="mt-2 font-display text-2xl font-bold md:text-3xl">
            🎁 Sahifalar va QR-kodlar
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Yaqinlaringiz uchun tabrik sahifasi yarating — har bir sahifa uchun
            alohida QR-kod saqlanib turadi.
          </p>
        </div>

        <Button variant="outline" asChild>
          <Link href={`/${locale}/shop`}>🛍️ Do‘konda sovg‘aga qo‘shish</Link>
        </Button>
      </div>

      {/* YANGI TABRIK SAHIFASI YARATISH */}
      <Card className="p-6">
        <CardTitle>+ Yangi tabrik sahifasi yaratish</CardTitle>
        <form onSubmit={handleCreate} className="mt-4 space-y-4">
          <div className="grid gap-4 sm:grid-cols-3">
            <div>
              <label className="mb-1 block text-xs font-medium">
                Kimga (Ismi) *
              </label>
              <input
                type="text"
                required
                value={recipientName}
                onChange={(e) => setRecipientName(e.target.value)}
                placeholder="Masalan: Onajonimga / Azizbek"
                className="w-full rounded-xl border border-input bg-background px-3 py-2 text-sm"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-medium">Bayram</label>
              <select
                value={occasion}
                onChange={(e) => setOccasion(e.target.value)}
                className="w-full rounded-xl border border-input bg-background px-3 py-2 text-sm"
              >
                <option>Tug‘ilgan kun</option>
                <option>To‘y va Nikoh</option>
                <option>8-Mart / Bayram</option>
                <option>Bitiruv kechasi</option>
                <option>Maxsus sovg‘a</option>
              </select>
            </div>

            <div>
              <label className="mb-1 block text-xs font-medium">
                Sahifa sarlavhasi *
              </label>
              <input
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Tavallud ayyomingiz muborak!"
                className="w-full rounded-xl border border-input bg-background px-3 py-2 text-sm"
              />
            </div>
          </div>

          <div>
            <label className="mb-1 block text-xs font-medium">
              Tabrik matni *
            </label>
            <textarea
              rows={3}
              required
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="Samimiy tilaklaringizni yozing..."
              className="w-full rounded-xl border border-input bg-background px-3 py-2 text-sm"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-medium">
              Rasm yoki video havolasi (ixtiyoriy)
            </label>
            <input
              type="url"
              value={mediaUrl}
              onChange={(e) => setMediaUrl(e.target.value)}
              placeholder="https://..."
              className="w-full rounded-xl border border-input bg-background px-3 py-2 text-sm"
            />
          </div>

          <Button type="submit">Sahifa yaratish va QR-kod olish</Button>
        </form>
      </Card>

      {/* SAQLANGAN SAHIFALAR VA ULARNING QR-KODLARI */}
      <div className="mt-8 grid gap-5 md:grid-cols-2">
        {pages.map((pg) => (
          <Card
            key={pg.id}
            className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center"
          >
            <div className="flex-1">
              <span className="rounded-full bg-primary/10 px-2.5 py-0.5 text-xs font-semibold text-primary">
                {pg.occasion} · {pg.recipientName}
              </span>
              <CardTitle className="mt-2 text-lg">{pg.title}</CardTitle>
              <CardDescription className="mt-1 line-clamp-3">
                {pg.message}
              </CardDescription>

              <div className="mt-4 flex flex-wrap gap-2">
                <Button size="sm" variant="outline" asChild>
                  <Link href={buildSharePath(pg)} target="_blank">
                    👁️ Sahifani ochish
                  </Link>
                </Button>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => copyLink(pg)}
                >
                  {copiedId === pg.id ? "✓ Nusxalandi" : "🔗 Havolani ulashish"}
                </Button>
                <Button
                  size="sm"
                  variant="ghost"
                  className="text-destructive"
                  onClick={() => mimoStore.deleteGreetingPage(pg.id)}
                >
                  O‘chirish
                </Button>
              </div>
            </div>

            {/* SAQLANGAN QR-KOD BLOKI */}
            <div className="flex flex-col items-center rounded-xl border border-border bg-white p-3 text-center">
              <img
                src={getQrImageUrl(pg)}
                alt={`QR ${pg.title}`}
                className="h-28 w-28"
              />
              <a
                href={getQrImageUrl(pg)}
                download={`mimo-qr-${pg.id}.png`}
                target="_blank"
                rel="noreferrer"
                className="mt-2 text-xs font-semibold text-primary hover:underline"
              >
                ⬇️ QR-kodni yuklash
              </a>
            </div>
          </Card>
        ))}
      </div>
    </main>
  );
}
