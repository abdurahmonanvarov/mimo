"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Card, CardDescription, CardTitle } from "@/components/ui/card";
import { useAuthUser } from "@/features/auth/use-auth-user";
import { mimoStore } from "@/lib/storage/mimo-store";

const CATEGORIES = [
  "Sovg‘alar va Suvenirlar",
  "Gullar va Tabriklar",
  "Shirinliklar va Tortlar",
  "Kiyim va Aksessuarlar",
  "Elektronika",
  "Boshqa",
];

export function PartnerShopForm({ locale }: { locale: string }) {
  const { user, loading } = useAuthUser();
  const router = useRouter();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [category, setCategory] = useState(CATEGORIES[0]);
  const [city, setCity] = useState("Farg‘ona");
  const [phone, setPhone] = useState("");
  const [description, setDescription] = useState("");
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    if (!user) return;
    const existing = mimoStore.getShopByOwner(user.uid);
    if (existing) {
      setName(existing.name);
      setEmail(existing.email || user.email || "");
      setCategory(existing.category || CATEGORIES[0]);
      setCity(existing.city || "Farg‘ona");
      setPhone(existing.phone || "");
      setDescription(existing.description || "");
    } else if (user.email) {
      setEmail(user.email);
    }
  }, [user]);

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

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!user || !name.trim()) return;

    mimoStore.saveShop(user.uid, {
      name: name.trim(),
      email: email.trim(),
      category: category ?? "Boshqa",
      city: city.trim() || "Farg‘ona",
      phone: phone.trim(),
      description: description.trim(),
    });

    setSaved(true);
    setTimeout(() => setSaved(false), 3000);
  }

  return (
    <main className="container max-w-2xl py-8 md:py-12">
      <div className="mb-6">
        <Link
          href={`/${locale}/partner`}
          className="text-sm font-medium text-muted-foreground hover:text-primary"
        >
          ← Sotuvchi kabinetiga qaytish
        </Link>
      </div>

      <Card className="p-6 md:p-8">
        <CardTitle className="text-2xl">🏪 Do‘kon ma'lumotlari</CardTitle>
        <CardDescription className="mt-1">
          Xaridorlar buyurtma berganda ma'lumotlar aynan shu do‘kon emailiga va
          kabinetingizga keladi.
        </CardDescription>

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-sm font-medium">
                Do‘kon nomi *
              </label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Masalan: Mimo Gift Studio"
                className="w-full rounded-xl border border-input bg-background px-3.5 py-2.5 text-sm outline-none focus:border-primary"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-sm font-medium">
                Buyurtmalar uchun Email *
              </label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="shop@example.com"
                className="w-full rounded-xl border border-input bg-background px-3.5 py-2.5 text-sm outline-none focus:border-primary"
              />
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-sm font-medium">
                Yo‘nalish
              </label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full rounded-xl border border-input bg-background px-3.5 py-2.5 text-sm outline-none focus:border-primary"
              >
                {CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-1.5 block text-sm font-medium">Shahar</label>
              <input
                type="text"
                value={city}
                onChange={(e) => setCity(e.target.value)}
                className="w-full rounded-xl border border-input bg-background px-3.5 py-2.5 text-sm outline-none focus:border-primary"
              />
            </div>
          </div>

          <div>
            <label className="mb-1.5 block text-sm font-medium">
              Aloqa telefoni
            </label>
            <input
              type="tel"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="+998 90 123 45 67"
              className="w-full rounded-xl border border-input bg-background px-3.5 py-2.5 text-sm outline-none focus:border-primary"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-sm font-medium">
              Do‘kon haqida tavsif
            </label>
            <textarea
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full rounded-xl border border-input bg-background px-3.5 py-2.5 text-sm outline-none focus:border-primary"
            />
          </div>

          {saved && (
            <div className="rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-4 py-2.5 text-sm font-medium text-emerald-700">
              ✓ Do‘kon ma'lumotlari va email saqlandi!
            </div>
          )}

          <div className="flex flex-wrap items-center gap-3 pt-2">
            <Button type="submit">Saqlash</Button>
            <Button type="button" variant="outline" asChild>
              <Link href={`/${locale}/partner/products/new`}>
                + Mahsulot qo‘shish
              </Link>
            </Button>
          </div>
        </form>
      </Card>
    </main>
  );
}
