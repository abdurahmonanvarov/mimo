"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardDescription, CardTitle } from "@/components/ui/card";
import {
  isSuperAdminEmail,
  mimoStore,
  useMimoStoreTick,
  type AdminPrivilege,
} from "@/lib/storage/mimo-store";

const PRIVILEGE_LABELS: { key: AdminPrivilege; label: string }[] = [
  { key: "free_qr", label: "🎁 Bepul QR ruxsati" },
  { key: "vip_badge", label: "⭐ VIP foydalanuvchi" },
  { key: "verified_seller", label: "✅ Tasdiqlangan hamkor" },
  { key: "blocked", label: "🚫 Bloklash" },
];

export function SuperAdminUsersManager() {
  useMimoStoreTick();
  const [search, setSearch] = useState("");
  const [selectedUids, setSelectedUids] = useState<string[]>([]);

  const users = mimoStore.getAllUsers().filter((u) => {
    const q = search.toLowerCase().trim();
    if (!q) return true;
    return (
      u.displayName.toLowerCase().includes(q) ||
      u.email.toLowerCase().includes(q) ||
      u.phone.toLowerCase().includes(q)
    );
  });

  function toggleSelect(uid: string) {
    setSelectedUids((prev) =>
      prev.includes(uid) ? prev.filter((x) => x !== uid) : [...prev, uid],
    );
  }

  function applyBulkPrivilege(priv: AdminPrivilege) {
    selectedUids.forEach((uid) => mimoStore.toggleUserPrivilege(uid, priv));
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-display text-xl font-bold">
            👥 Saytga qo‘shilgan foydalanuvchilar ({users.length})
          </h2>
          <p className="text-xs text-muted-foreground">
            Ism, telefon raqam va email ma'lumotlari — istalgan foydalanuvchini
            Admin qiling yoki maxsus buyruq bering.
          </p>
        </div>

        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Ism, email yoki telefon qidirish..."
          className="w-full rounded-xl border border-input bg-background px-3.5 py-2 text-sm sm:w-72"
        />
      </div>

      {/* TANLANGAN FOYDALANUVCHILARGA OMMAVIY BUYRUQ BERISH */}
      {selectedUids.length > 0 && (
        <Card className="flex flex-wrap items-center justify-between gap-3 border-primary/40 bg-primary/5 p-4">
          <span className="text-xs font-semibold text-primary">
            Tanlangan foydalanuvchilar: {selectedUids.length} ta
          </span>
          <div className="flex flex-wrap gap-2">
            {PRIVILEGE_LABELS.map((p) => (
              <Button
                key={p.key}
                size="sm"
                variant="outline"
                onClick={() => applyBulkPrivilege(p.key)}
              >
                {p.label}
              </Button>
            ))}
            <Button
              size="sm"
              variant="ghost"
              onClick={() => setSelectedUids([])}
            >
              Bekor qilish
            </Button>
          </div>
        </Card>
      )}

      <div className="space-y-3">
        {users.map((u) => {
          const isOwner = isSuperAdminEmail(u.email);
          const isSelected = selectedUids.includes(u.uid);

          return (
            <Card
              key={u.uid}
              className={`p-4 md:p-5 ${
                isSelected ? "border-primary bg-primary/[0.03]" : ""
              }`}
            >
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div className="flex items-start gap-3">
                  {!isOwner && (
                    <input
                      type="checkbox"
                      checked={isSelected}
                      onChange={() => toggleSelect(u.uid)}
                      className="mt-1.5 h-4 w-4 accent-primary"
                    />
                  )}
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <CardTitle className="text-base">
                        {u.displayName}
                      </CardTitle>
                      {isOwner ? (
                        <span className="rounded-full bg-amber-500 px-2.5 py-0.5 text-[11px] font-bold text-white">
                          👑 Super Admin
                        </span>
                      ) : u.isAdmin ? (
                        <span className="rounded-full bg-indigo-600 px-2.5 py-0.5 text-[11px] font-semibold text-white">
                          🛡️ Admin
                        </span>
                      ) : (
                        <span className="rounded-full bg-muted px-2.5 py-0.5 text-[11px] text-muted-foreground">
                          Foydalanuvchi
                        </span>
                      )}
                    </div>

                    <CardDescription className="mt-1">
                      📧 <b>{u.email || "Email yo‘q"}</b> · 📞{" "}
                      <b>{u.phone || "Raqam kiritilmagan"}</b> · 📍 {u.city}
                    </CardDescription>
                  </div>
                </div>

                {!isOwner && (
                  <Button
                    size="sm"
                    variant={u.isAdmin ? "outline" : "default"}
                    onClick={() => mimoStore.toggleUserAdmin(u.uid)}
                  >
                    {u.isAdmin ? "Adminlikdan olish" : "🛡️ Admin tayinlash"}
                  </Button>
                )}
              </div>

              {/* MAXSUS BUYRUQLAR (PRIVILEGES) */}
              {!isOwner && (
                <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-border/60 pt-3">
                  <span className="text-xs text-muted-foreground">
                    Buyruqlar:
                  </span>
                  {PRIVILEGE_LABELS.map((priv) => {
                    const active = u.privileges.includes(priv.key);
                    return (
                      <button
                        key={priv.key}
                        type="button"
                        onClick={() =>
                          mimoStore.toggleUserPrivilege(u.uid, priv.key)
                        }
                        className={
                          active
                            ? "rounded-full bg-primary px-3 py-1 text-xs font-semibold text-primary-foreground"
                            : "rounded-full bg-muted px-3 py-1 text-xs text-muted-foreground hover:text-foreground"
                        }
                      >
                        {priv.label}
                      </button>
                    );
                  })}
                </div>
              )}
            </Card>
          );
        })}
      </div>
    </div>
  );
}
