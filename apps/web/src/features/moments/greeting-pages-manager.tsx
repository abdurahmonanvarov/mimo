"use client";

import { useEffect, useState } from "react";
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

const PUBLIC_ORIGIN_KEY = "mimo:publicOrigin";

/** QR havolasiga faqat ixcham matn maydonlarini joylaymiz (fayl DataURL bo'lsa localStorage'da turadi) */
function encodeGreetingPayload(pg: LocalGreetingPage): string {
  const safeMedia = pg.mediaUrl.startsWith("data:") ? "" : pg.mediaUrl;
  const compact = JSON.stringify([
    pg.recipientName,
    pg.occasion,
    pg.title,
    pg.message,
    safeMedia,
    pg.mediaType,
    pg.hasInvite ? 1 : 0,
    pg.invitePlace,
    pg.inviteTime,
    pg.inviteQuestion,
    pg.creatorEmail,
  ]);
  const bytes = new TextEncoder().encode(compact);
  let binary = "";
  bytes.forEach((b) => {
    binary += String.fromCharCode(b);
  });
  return btoa(binary)
    .replace(/\+/g, "-")
    .replace(/\//g, "_")
    .replace(/=+$/, "");
}

export function GreetingPagesManager({ locale }: { locale: string }) {
  const { user, loading } = useAuthUser();
  const router = useRouter();
  useMimoStoreTick();

  const [creatorEmail, setCreatorEmail] = useState("");
  const [recipientName, setRecipientName] = useState("");
  const [occasion, setOccasion] = useState("Maxsus taklif");
  const [title, setTitle] = useState("");
  const [message, setMessage] = useState("");

  // Rasm yoki Video yuklash
  const [mediaType, setMediaType] = useState<"none" | "image" | "video">(
    "none",
  );
  const [mediaUrl, setMediaUrl] = useState("");
  const [fileError, setFileError] = useState("");

  // Biron joyga taklif bloki
  const [hasInvite, setHasInvite] = useState(true);
  const [inviteQuestion, setInviteQuestion] = useState(
    "Men bilan birga borishga rozimisiz?",
  );
  const [invitePlace, setInvitePlace] = useState("");
  const [inviteTime, setInviteTime] = useState("");

  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [downloadingId, setDownloadingId] = useState<string | null>(null);
  const [publicOrigin, setPublicOrigin] = useState("");

  useEffect(() => {
    if (typeof window !== "undefined") {
      const saved = window.localStorage.getItem(PUBLIC_ORIGIN_KEY);
      setPublicOrigin(saved || window.location.origin);
    }
  }, []);

  useEffect(() => {
    if (user?.email && !creatorEmail) {
      setCreatorEmail(user.email);
    }
  }, [user, creatorEmail]);

  function updatePublicOrigin(val: string) {
    setPublicOrigin(val);
    if (typeof window !== "undefined") {
      window.localStorage.setItem(PUBLIC_ORIGIN_KEY, val.trim());
    }
  }

  function handleFileUpload(e: React.ChangeEvent<HTMLInputElement>) {
    setFileError("");
    const file = e.target.files?.[0];
    if (!file) return;

    // localStorage sig'imi uchun 2.5 MB cheklov
    if (file.size > 2.5 * 1024 * 1024) {
      setFileError(
        "Fayl hajmi 2.5 MB dan kichik bo‘lishi kerak (yoki pastga video/rasm havolasini kiriting).",
      );
      return;
    }

    const isVideo = file.type.startsWith("video/");
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        setMediaType(isVideo ? "video" : "image");
        setMediaUrl(reader.result);
      }
    };
    reader.readAsDataURL(file);
  }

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
  const cleanOrigin = (publicOrigin || "http://localhost:3000").replace(
    /\/+$/,
    "",
  );

  function handleCreate(e: React.FormEvent) {
    e.preventDefault();
    if (!user || !recipientName.trim() || !title.trim()) return;

    const detectedType: "none" | "image" | "video" = !mediaUrl.trim()
      ? "none"
      : mediaType !== "none"
        ? mediaType
        : /\.(mp4|webm|mov)(\?|$)/i.test(mediaUrl)
          ? "video"
          : "image";

    mimoStore.createGreetingPage({
      ownerId: user.uid,
      creatorEmail: creatorEmail.trim() || user.email || "",
      recipientName: recipientName.trim(),
      occasion,
      title: title.trim(),
      message: message.trim(),
      mediaType: detectedType,
      mediaUrl: mediaUrl.trim(),
      hasInvite,
      invitePlace: invitePlace.trim(),
      inviteTime: inviteTime.trim(),
      inviteQuestion:
        inviteQuestion.trim() || "Men bilan birga borishga rozimisiz?",
    });

    setRecipientName("");
    setTitle("");
    setMessage("");
    setMediaUrl("");
    setMediaType("none");
    setInvitePlace("");
    setInviteTime("");
  }

  function buildSharePath(pg: LocalGreetingPage) {
    const d = encodeGreetingPayload(pg);
    return `/${locale}/m/${pg.id}?d=${d}`;
  }

  function buildFullUrl(pg: LocalGreetingPage) {
    return `${cleanOrigin}${buildSharePath(pg)}`;
  }

  function getQrImageUrl(pg: LocalGreetingPage) {
    const targetUrl = buildFullUrl(pg);
    return `https://api.qrserver.com/v1/create-qr-code/?size=300x300&margin=12&ecc=M&data=${encodeURIComponent(targetUrl)}`;
  }

  function copyLink(pg: LocalGreetingPage) {
    navigator.clipboard.writeText(buildFullUrl(pg));
    setCopiedId(pg.id);
    setTimeout(() => setCopiedId(null), 2500);
  }

  async function downloadQrPng(pg: LocalGreetingPage) {
    try {
      setDownloadingId(pg.id);
      const res = await fetch(getQrImageUrl(pg));
      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `mimo-qr-${pg.id}.png`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
    } finally {
      setDownloadingId(null);
    }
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
            🎁 Animatsiyali Sahifalar va QR-kodlar
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Rasm/video yuklang va interaktiv anime-himoyachili taklifnoma
            yarating!
          </p>
        </div>

        <Button variant="outline" asChild>
          <Link href={`/${locale}/shop`}>🛍️ Do‘konda sovg‘aga qo‘shish</Link>
        </Button>
      </div>

      {/* SAYT MANZILI */}
      <Card className="mb-6 border-primary/20 bg-primary/5 p-4">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-xs font-semibold text-primary">
              🌐 QR-kod ochiladigan sayt manzili (URL)
            </p>
            <p className="text-xs text-muted-foreground">
              iPhone’dan ochish uchun tarmoq IP-manzilingizni (masalan
              http://10.211.64.87:3000) yoki domeningizni yozing:
            </p>
          </div>
          <input
            type="url"
            value={publicOrigin}
            onChange={(e) => updatePublicOrigin(e.target.value)}
            className="w-full rounded-xl border border-input bg-background px-3 py-1.5 text-xs font-medium sm:w-72"
          />
        </div>
      </Card>

      {/* YANGI SAHIFA FORMASI */}
      <Card className="p-6 md:p-8">
        <CardTitle className="text-xl">
          ✨ Yangi interaktiv QR-sahifa yaratish
        </CardTitle>

        <form onSubmit={handleCreate} className="mt-5 space-y-5">
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <div>
              <label className="mb-1 block text-xs font-medium">
                Kimga (Ismi) *
              </label>
              <input
                type="text"
                required
                value={recipientName}
                onChange={(e) => setRecipientName(e.target.value)}
                placeholder="Masalan: Madina"
                className="w-full rounded-xl border border-input bg-background px-3 py-2 text-sm"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-medium">Turi</label>
              <select
                value={occasion}
                onChange={(e) => setOccasion(e.target.value)}
                className="w-full rounded-xl border border-input bg-background px-3 py-2 text-sm"
              >
                <option>Maxsus taklif</option>
                <option>Tug‘ilgan kun</option>
                <option>Uchrashuvga taklif</option>
                <option>Bayram tabrigi</option>
                <option>To‘y va Nikoh</option>
              </select>
            </div>

            <div>
              <label className="mb-1 block text-xs font-medium">
                Sarlavha *
              </label>
              <input
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Siz uchun kichik syurpriz!"
                className="w-full rounded-xl border border-input bg-background px-3 py-2 text-sm"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-medium">
                Sizning Emailingiz (javob uchun) *
              </label>
              <input
                type="email"
                required
                value={creatorEmail}
                onChange={(e) => setCreatorEmail(e.target.value)}
                placeholder="you@gmail.com"
                className="w-full rounded-xl border border-input bg-background px-3 py-2 text-sm"
              />
            </div>
          </div>

          <div>
            <label className="mb-1 block text-xs font-medium">
              Tabrik yoki taklif matni *
            </label>
            <textarea
              rows={3}
              required
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="Samimiy so‘zlaringizni yozing..."
              className="w-full rounded-xl border border-input bg-background px-3 py-2 text-sm"
            />
          </div>

          {/* RASM YOKI VIDEO YUKLASH */}
          <div className="rounded-2xl border border-dashed border-primary/30 bg-primary/5 p-4">
            <p className="text-sm font-semibold">
              📸 Rasm yoki Video yuklash (ixtiyoriy)
            </p>
            <div className="mt-3 grid gap-3 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs text-muted-foreground">
                  Qurilmadan fayl tanlash (Rasm yoki MP4 video):
                </label>
                <input
                  type="file"
                  accept="image/*,video/*"
                  onChange={handleFileUpload}
                  className="w-full rounded-xl border border-input bg-background px-3 py-1.5 text-xs"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs text-muted-foreground">
                  Yoki tayyor Rasm / Video URL havolasi:
                </label>
                <input
                  type="url"
                  value={mediaUrl.startsWith("data:") ? "" : mediaUrl}
                  onChange={(e) => {
                    setMediaType("none");
                    setMediaUrl(e.target.value);
                  }}
                  placeholder="https://..."
                  className="w-full rounded-xl border border-input bg-background px-3 py-2 text-sm"
                />
              </div>
            </div>
            {fileError && (
              <p className="mt-2 text-xs font-medium text-destructive">
                {fileError}
              </p>
            )}
            {mediaUrl && (
              <p className="mt-2 text-xs font-medium text-emerald-600">
                ✓ Media biriktirildi ({mediaType === "video" ? "Video" : "Rasm"}
                )
              </p>
            )}
          </div>

          {/* BIRON JOYGA TAKLIF + ANIME QIZCHA SOZLAMASI */}
          <div className="rounded-2xl border border-violet-500/30 bg-violet-500/5 p-4">
            <label className="flex cursor-pointer items-center gap-2.5 text-sm font-semibold">
              <input
                type="checkbox"
                checked={hasInvite}
                onChange={(e) => setHasInvite(e.target.checked)}
                className="h-4 w-4 accent-primary"
              />
              <span>
                🎀 Biron joyga taklif tugmasi + Anime qizcha himoyachisini
                qo‘shish
              </span>
            </label>

            {hasInvite && (
              <div className="mt-4 grid gap-3 sm:grid-cols-3">
                <div>
                  <label className="mb-1 block text-xs font-medium">
                    Taklif savoli
                  </label>
                  <input
                    type="text"
                    value={inviteQuestion}
                    onChange={(e) => setInviteQuestion(e.target.value)}
                    placeholder="Men bilan kofe ichishga borasizmi?"
                    className="w-full rounded-xl border border-input bg-background px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium">
                    Qayerga (Joy nomi)
                  </label>
                  <input
                    type="text"
                    value={invitePlace}
                    onChange={(e) => setInvitePlace(e.target.value)}
                    placeholder="Masalan: Bon! Kafe / Magic City"
                    className="w-full rounded-xl border border-input bg-background px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium">
                    Qachon (Sana va vaqt)
                  </label>
                  <input
                    type="text"
                    value={inviteTime}
                    onChange={(e) => setInviteTime(e.target.value)}
                    placeholder="Shanba, soat 18:00 da"
                    className="w-full rounded-xl border border-input bg-background px-3 py-2 text-sm"
                  />
                </div>
              </div>
            )}
          </div>

          <Button type="submit" size="lg">
            ✨ Sahifa yaratish va QR-kod olish
          </Button>
        </form>
      </Card>

      {/* YARATILGAN SAHIFALAR VA QR-KODLAR */}
      <div className="mt-8 grid gap-5 md:grid-cols-2">
        {pages.map((pg) => (
          <Card
            key={pg.id}
            className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center"
          >
            <div className="flex-1">
              <div className="flex flex-wrap items-center gap-2">
                <span className="rounded-full bg-primary/10 px-2.5 py-0.5 text-xs font-semibold text-primary">
                  {pg.occasion} · {pg.recipientName}
                </span>
                {pg.hasInvite && (
                  <span className="rounded-full bg-pink-500/10 px-2.5 py-0.5 text-xs font-semibold text-pink-600">
                    🎀 Anime Taklif
                  </span>
                )}
                {pg.acceptedAt && (
                  <span className="rounded-full bg-emerald-500/15 px-2.5 py-0.5 text-xs font-semibold text-emerald-700">
                    ✓ Qabul qilindi!
                  </span>
                )}
              </div>

              <CardTitle className="mt-2 text-lg">{pg.title}</CardTitle>
              <CardDescription className="mt-1 line-clamp-2">
                {pg.message}
              </CardDescription>

              {pg.hasInvite && pg.invitePlace && (
                <p className="mt-1.5 text-xs font-medium text-violet-700">
                  📍 {pg.invitePlace}{" "}
                  {pg.inviteTime ? `· 🕒 ${pg.inviteTime}` : ""}
                </p>
              )}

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
                  {copiedId === pg.id ? "✓ Nusxalandi" : "🔗 Havola"}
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

            <div className="flex flex-col items-center rounded-xl border border-border bg-white p-3 text-center">
              <img
                src={getQrImageUrl(pg)}
                alt={`QR ${pg.title}`}
                className="h-32 w-32"
              />
              <button
                type="button"
                disabled={downloadingId === pg.id}
                onClick={() => downloadQrPng(pg)}
                className="mt-2 text-xs font-semibold text-primary hover:underline disabled:opacity-50"
              >
                {downloadingId === pg.id
                  ? "Yuklanmoqda..."
                  : "⬇️ QR-kodni yuklash"}
              </button>
            </div>
          </Card>
        ))}
      </div>
    </main>
  );
}
