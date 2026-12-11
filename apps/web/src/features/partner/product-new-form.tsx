"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Card, CardDescription, CardTitle } from "@/components/ui/card";
import {
  detectProductMediaType,
  ProductMediaPreview,
} from "@/components/ui/product-media-preview";
import { useAuthUser } from "@/features/auth/use-auth-user";
import { mimoStore } from "@/lib/storage/mimo-store";

export function PartnerNewProductForm({ locale }: { locale: string }) {
  const { user, loading } = useAuthUser();
  const router = useRouter();

  const [title, setTitle] = useState("");
  const [price, setPrice] = useState("");
  const [stock, setStock] = useState("10");
  const [category, setCategory] = useState("Sovg‘alar");
  const [mediaUrl, setMediaUrl] = useState("");
  const [mediaType, setMediaType] = useState<
    "image" | "video" | "instagram" | undefined
  >(undefined);
  const [fileError, setFileError] = useState("");
  const [description, setDescription] = useState("");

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

  const shop = mimoStore.getShopByOwner(user.uid);

  if (!shop) {
    return (
      <main className="container max-w-xl py-12">
        <Card className="p-6">
          <CardTitle>Avval do‘kon oching</CardTitle>
          <CardDescription className="mt-1">
            Mahsulot qo‘shish uchun sizda faol do‘kon bo‘lishi kerak.
          </CardDescription>
          <div className="mt-4">
            <Button asChild>
              <Link href={`/${locale}/partner/shop`}>Do‘kon yaratish →</Link>
            </Button>
          </div>
        </Card>
      </main>
    );
  }

  function handleFileUpload(e: React.ChangeEvent<HTMLInputElement>) {
    setFileError("");
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > 3 * 1024 * 1024) {
      setFileError(
        "Fayl hajmi 3 MB dan kichik bo‘lishi kerak (kattaroq video uchun Instagram havolasini kiriting).",
      );
      return;
    }

    const isVideo = file.type.startsWith("video/");
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        setMediaUrl(reader.result);
        setMediaType(isVideo ? "video" : "image");
      }
    };
    reader.readAsDataURL(file);
  }

  function handleUrlChange(val: string) {
    setFileError("");
    setMediaUrl(val);
    const detected = detectProductMediaType(val);
    setMediaType(detected === "none" ? undefined : detected);
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!shop || !title.trim()) return;

    const detected = detectProductMediaType(mediaUrl, mediaType);

    mimoStore.addProduct({
      shopId: shop.id,
      shopName: shop.name,
      title: title.trim(),
      price: Math.max(0, Number(price) || 0),
      stock: Math.max(1, Number(stock) || 1),
      category: category.trim() || "Sovg‘alar",
      imageUrl: mediaUrl.trim(),
      mediaType: detected === "none" ? undefined : detected,
      description: description.trim(),
    });

    router.push(`/${locale}/partner/products`);
  }

  return (
    <main className="container max-w-2xl py-8 md:py-12">
      <div className="mb-6">
        <Link
          href={`/${locale}/partner/products`}
          className="text-sm font-medium text-muted-foreground hover:text-primary"
        >
          ← Mahsulotlarga qaytish
        </Link>
      </div>

      <Card className="p-6 md:p-8">
        <CardTitle className="text-2xl">+ Yangi mahsulot qo‘shish</CardTitle>
        <CardDescription className="mt-1">
          Do‘kon: <b>{shop.name}</b>
        </CardDescription>

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <div>
            <label className="mb-1.5 block text-sm font-medium">
              Mahsulot nomi *
            </label>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Masalan: Bayramona gullar buketi"
              className="w-full rounded-xl border border-input bg-background px-3.5 py-2.5 text-sm outline-none focus:border-primary"
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-sm font-medium">
                Narxi (so‘m) *
              </label>
              <input
                type="number"
                required
                min={0}
                step={1000}
                value={price}
                onChange={(e) => setPrice(e.target.value)}
                placeholder="150000"
                className="w-full rounded-xl border border-input bg-background px-3.5 py-2.5 text-sm outline-none focus:border-primary"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-sm font-medium">
                Soni (qoldiq)
              </label>
              <input
                type="number"
                min={1}
                value={stock}
                onChange={(e) => setStock(e.target.value)}
                className="w-full rounded-xl border border-input bg-background px-3.5 py-2.5 text-sm outline-none focus:border-primary"
              />
            </div>
          </div>

          <div>
            <label className="mb-1.5 block text-sm font-medium">
              Kategoriya
            </label>
            <input
              type="text"
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              placeholder="Sovg‘alar / Gullar / Shirinliklar"
              className="w-full rounded-xl border border-input bg-background px-3.5 py-2.5 text-sm outline-none focus:border-primary"
            />
          </div>

          {/* RASM YOKI VIDEO YUKLASH (QURILMADAN + INSTAGRAM URL) */}
          <div className="rounded-2xl border border-dashed border-primary/35 bg-primary/5 p-4">
            <p className="text-sm font-semibold">
              📸 Mahsulot rasmi yoki videosi (Instagram / Qurilmadan)
            </p>
            <p className="mt-0.5 text-xs text-muted-foreground">
              Kompyuter/telefondan rasm yoki video tanlang yoxud Instagram
              Reel/Post havolasini joylang.
            </p>

            <div className="mt-3 grid gap-3 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs font-medium">
                  1. Qurilmadan rasm / video yuklash:
                </label>
                <input
                  type="file"
                  accept="image/*,video/*"
                  onChange={handleFileUpload}
                  className="w-full rounded-xl border border-input bg-background px-3 py-1.5 text-xs"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-medium">
                  2. Instagram video yoki rasm URL:
                </label>
                <input
                  type="url"
                  value={mediaUrl.startsWith("data:") ? "" : mediaUrl}
                  onChange={(e) => handleUrlChange(e.target.value)}
                  placeholder="https://www.instagram.com/reel/..."
                  className="w-full rounded-xl border border-input bg-background px-3 py-2 text-xs outline-none focus:border-primary"
                />
              </div>
            </div>

            {fileError && (
              <p className="mt-2 text-xs font-medium text-destructive">
                {fileError}
              </p>
            )}

            {mediaUrl && (
              <div className="mt-3">
                <div className="mb-1 flex items-center justify-between text-xs">
                  <span className="font-medium text-emerald-700">
                    ✓ Tanlangan media ko‘rinishi (
                    {mediaType === "instagram"
                      ? "Instagram video"
                      : mediaType === "video"
                        ? "Video"
                        : "Rasm"}
                    ):
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      setMediaUrl("");
                      setMediaType(undefined);
                    }}
                    className="text-destructive hover:underline"
                  >
                    Tozalash
                  </button>
                </div>
                <ProductMediaPreview
                  url={mediaUrl}
                  mediaType={mediaType}
                  alt={title || "Mahsulot"}
                  heightClass="h-48"
                />
              </div>
            )}
          </div>

          <div>
            <label className="mb-1.5 block text-sm font-medium">
              Mahsulot tavsifi
            </label>
            <textarea
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="O‘lchami, tarkibi yoki yetkazib berish tafsilotlari..."
              className="w-full rounded-xl border border-input bg-background px-3.5 py-2.5 text-sm outline-none focus:border-primary"
            />
          </div>

          <div className="flex items-center gap-3 pt-2">
            <Button type="submit">Mahsulotni joylash</Button>
            <Button type="button" variant="outline" asChild>
              <Link href={`/${locale}/partner/products`}>Bekor qilish</Link>
            </Button>
          </div>
        </form>
      </Card>
    </main>
  );
}
