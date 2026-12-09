"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Card, CardDescription, CardTitle } from "@/components/ui/card";
import { mimoStore, type AppCabinetRole } from "@/lib/storage/mimo-store";

export function RoleSelector({
  uid,
  name,
  locale,
  onSelected,
}: {
  uid: string;
  name: string;
  locale: string;
  onSelected: (role: AppCabinetRole) => void;
}) {
  const router = useRouter();
  const [selected, setSelected] = useState<AppCabinetRole | null>(null);

  function handleConfirm() {
    if (!selected) return;
    mimoStore.setUserRole(uid, selected);
    onSelected(selected);

    if (selected === "partner_owner") {
      router.push(`/${locale}/partner`);
    }
  }

  return (
    <div className="mx-auto max-w-3xl py-6">
      <div className="text-center">
        <span className="inline-block rounded-full bg-primary/10 px-3 py-1 text-xs font-semibold text-primary">
          Kabinet sozlamasi
        </span>
        <h1 className="mt-3 font-display text-2xl font-bold md:text-3xl">
          Xush kelibsiz{name ? `, ${name}` : ""}!
        </h1>
        <p className="mt-2 text-sm text-muted-foreground md:text-base">
          Platformadan qaysi maqsadda foydalanmoqchisiz? Keyinchalik kabinet
          ichidan istalgan payt rejimni almashtirishingiz mumkin.
        </p>
      </div>

      <div className="mt-8 grid gap-5 sm:grid-cols-2">
        {/* 1. FOYDALANUVCHI (XARIDOR) */}
        <button
          type="button"
          onClick={() => setSelected("user")}
          className="text-left focus:outline-none"
        >
          <Card
            className={
              selected === "user"
                ? "h-full border-2 border-primary bg-primary/5 shadow-md transition"
                : "h-full border-2 border-transparent transition hover:border-primary/40 hover:shadow-soft"
            }
          >
            <div className="mb-3 inline-flex h-11 w-11 items-center justify-center rounded-xl bg-indigo-500/10 text-xl text-indigo-600">
              🛍️
            </div>
            <CardTitle className="text-xl">Foydalanuvchi (Xaridor)</CardTitle>
            <CardDescription className="mt-2 leading-relaxed">
              Do‘konlardan mahsulot xarid qilish, buyurtmalarni kuzatish,
              yaqinlar uchun <b>Moments</b> va <b>Together</b> albomlari
              yaratish.
            </CardDescription>
            <div className="mt-4 text-xs font-semibold text-primary">
              {selected === "user" ? "✓ Tanlandi" : "Tanlash →"}
            </div>
          </Card>
        </button>

        {/* 2. SOTUVCHI (HAMKOR) */}
        <button
          type="button"
          onClick={() => setSelected("partner_owner")}
          className="text-left focus:outline-none"
        >
          <Card
            className={
              selected === "partner_owner"
                ? "h-full border-2 border-primary bg-primary/5 shadow-md transition"
                : "h-full border-2 border-transparent transition hover:border-primary/40 hover:shadow-soft"
            }
          >
            <div className="mb-3 inline-flex h-11 w-11 items-center justify-center rounded-xl bg-violet-500/10 text-xl text-violet-600">
              🏪
            </div>
            <CardTitle className="text-xl">Sotuvchi (Hamkor)</CardTitle>
            <CardDescription className="mt-2 leading-relaxed">
              O‘z do‘koningizni ochish, mahsulotlaringizni joylash, mijozlar
              buyurtmalarini qabul qilish va savdoni boshqarish.
            </CardDescription>
            <div className="mt-4 text-xs font-semibold text-primary">
              {selected === "partner_owner" ? "✓ Tanlandi" : "Tanlash →"}
            </div>
          </Card>
        </button>
      </div>

      <div className="mt-8 flex justify-center">
        <Button
          size="lg"
          disabled={!selected}
          onClick={handleConfirm}
          className="min-w-[220px]"
        >
          {selected === "partner_owner"
            ? "Sotuvchi kabinetiga o‘tish"
            : selected === "user"
              ? "Xaridor kabinetiga o‘tish"
              : "Rolni tanlang"}
        </Button>
      </div>
    </div>
  );
}
