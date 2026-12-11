"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Card, CardDescription, CardTitle } from "@/components/ui/card";
import { ProductMediaPreview } from "@/components/ui/product-media-preview";
import { useAuthUser } from "@/features/auth/use-auth-user";
import {
  mimoStore,
  useMimoStoreTick,
  type LocalOrder,
} from "@/lib/storage/mimo-store";

export function ShopCatalog({ locale }: { locale: string }) {
  const { user } = useAuthUser();
  const router = useRouter();
  useMimoStoreTick();

  const products = mimoStore.getProducts();
  const [selectedShop, setSelectedShop] = useState<string>("ALL");
  const [search, setSearch] = useState("");
  const [cartOpen, setCartOpen] = useState(false);

  const [buyerName, setBuyerName] = useState("");
  const [buyerPhone, setBuyerPhone] = useState("");
  const [buyerAddress, setBuyerAddress] = useState("");
  const [note, setNote] = useState("");
  const [selectedQrId, setSelectedQrId] = useState("");
  const [lastCreatedOrders, setLastCreatedOrders] = useState<LocalOrder[]>([]);

  // Xaridor profili ma'lumotlarini avtomatik to'ldirish
  useEffect(() => {
    if (!user) return;
    const profile = mimoStore.getProfile(
      user.uid,
      user.displayName || user.email || "",
    );
    if (!buyerName && profile.displayName) setBuyerName(profile.displayName);
    if (!buyerPhone && profile.phone) setBuyerPhone(profile.phone);
    if (!buyerAddress && profile.address) setBuyerAddress(profile.address);
  }, [user, buyerName, buyerPhone, buyerAddress]);

  const shopNames = useMemo(() => {
    const names = new Set<string>();
    products.forEach((p) => names.add(p.shopName));
    return Array.from(names);
  }, [products]);

  const filteredProducts = useMemo(() => {
    return products.filter((p) => {
      const matchShop = selectedShop === "ALL" || p.shopName === selectedShop;
      const matchText =
        !search.trim() ||
        p.title.toLowerCase().includes(search.toLowerCase()) ||
        p.shopName.toLowerCase().includes(search.toLowerCase());
      return matchShop && matchText;
    });
  }, [products, selectedShop, search]);

  const cart = user ? mimoStore.getCart(user.uid) : [];
  const totalCartItems = cart.reduce((acc, i) => acc + i.quantity, 0);
  const totalCartSum = cart.reduce((acc, i) => acc + i.price * i.quantity, 0);
  const userQrPages = user ? mimoStore.getUserGreetingPages(user.uid) : [];

  function handleAddToCart(productId: string) {
    if (!user) {
      router.push(`/${locale}/login`);
      return;
    }
    const prod = products.find((p) => p.id === productId);
    if (!prod) return;
    mimoStore.addToCart(user.uid, prod);
  }

  function handlePlaceOrder(e: React.FormEvent) {
    e.preventDefault();
    if (!user || cart.length === 0) return;

    const byShop = new Map<string, typeof cart>();
    for (const item of cart) {
      const list = byShop.get(item.shopId) ?? [];
      list.push(item);
      byShop.set(item.shopId, list);
    }

    const attachedPage = selectedQrId
      ? mimoStore.getGreetingPageById(selectedQrId)
      : null;

    const createdList: LocalOrder[] = [];
    byShop.forEach((items, shopId) => {
      const shop = mimoStore.getShopById(shopId);
      const totalAmount = items.reduce(
        (sum, i) => sum + i.price * i.quantity,
        0,
      );
      const order = mimoStore.createOrder({
        buyerId: user.uid,
        buyerName: buyerName.trim() || user.displayName || "Mijoz",
        buyerPhone: buyerPhone.trim(),
        buyerAddress: buyerAddress.trim(),
        note: note.trim(),
        attachedPageId: attachedPage?.id,
        attachedPageTitle: attachedPage?.title,
        shopId,
        shopName: items[0]!.shopName,
        shopEmail: shop?.email || "",
        items: items.map((i) => ({
          productId: i.productId,
          title: i.title,
          price: i.price,
          quantity: i.quantity,
        })),
        totalAmount,
      });
      createdList.push(order);
    });

    mimoStore.clearCart(user.uid);
    setLastCreatedOrders(createdList);
  }

  function buildMailtoHref(order: LocalOrder): string {
    const origin = typeof window !== "undefined" ? window.location.origin : "";
    const qrLink = order.attachedPageId
      ? `\nBiriktirilgan QR tabrik sahifasi: ${origin}/${locale}/m/${order.attachedPageId}`
      : "";
    const itemsText = order.items
      .map(
        (i) =>
          `- ${i.title} (${i.quantity} ta) = ${(i.price * i.quantity).toLocaleString("uz-UZ")} so'm`,
      )
      .join("\n");

    const subject = encodeURIComponent(
      `Yangi buyurtma ${order.id} — ${order.buyerName}`,
    );
    const body = encodeURIComponent(
      `Assalomu alaykum, ${order.shopName}!\n\n` +
        `Buyurtma raqami: ${order.id}\n` +
        `Xaridor: ${order.buyerName}\n` +
        `Telefon: ${order.buyerPhone}\n` +
        `Manzil: ${order.buyerAddress}\n` +
        `Izoh: ${order.note || "-"}${qrLink}\n\n` +
        `Tanlangan mahsulotlar:\n${itemsText}\n\n` +
        `Jami summa: ${order.totalAmount.toLocaleString("uz-UZ")} so'm`,
    );
    return `mailto:${order.shopEmail}?subject=${subject}&body=${body}`;
  }

  return (
    <main className="container py-8 md:py-12">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl font-bold md:text-4xl">
            🛍️ MIMO Do‘kon
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Mahsulot rasmlari va Instagram videolari bilan tanishing, magazin
            nomi bo‘yicha saralang.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <Button variant="outline" asChild>
            <Link href={`/${locale}/app/moments`}>🎁 Sahifalar (QR)</Link>
          </Button>
          <Button variant="outline" asChild>
            <Link href={`/${locale}/app/orders`}>📦 Buyurtmalarim</Link>
          </Button>
          <Button onClick={() => setCartOpen(true)}>
            🛒 Savatcha ({totalCartItems})
          </Button>
        </div>
      </div>

      {/* MAGAZIN NOMI BO'YICHA FILTR */}
      <div className="mt-6 flex flex-col gap-3 rounded-2xl border border-border bg-card p-4 sm:flex-row sm:items-center">
        <div className="flex-1">
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Mahsulot yoki magazin nomini qidiring..."
            className="w-full rounded-xl border border-input bg-background px-3.5 py-2 text-sm outline-none focus:border-primary"
          />
        </div>

        <div className="flex items-center gap-2">
          <span className="text-xs font-medium text-muted-foreground">
            Magazin:
          </span>
          <select
            value={selectedShop}
            onChange={(e) => setSelectedShop(e.target.value)}
            className="rounded-xl border border-input bg-background px-3.5 py-2 text-sm font-medium outline-none focus:border-primary"
          >
            <option value="ALL">Barcha magazinlar ({shopNames.length})</option>
            {shopNames.map((shop) => (
              <option key={shop} value={shop}>
                🏪 {shop}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* MAGAZIN CHIP-FILTRLARI */}
      <div className="mt-3 flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => setSelectedShop("ALL")}
          className={
            selectedShop === "ALL"
              ? "rounded-full bg-primary px-3.5 py-1 text-xs font-semibold text-primary-foreground"
              : "rounded-full bg-muted px-3.5 py-1 text-xs font-medium text-muted-foreground hover:text-foreground"
          }
        >
          Hammasi
        </button>
        {shopNames.map((shop) => (
          <button
            key={shop}
            type="button"
            onClick={() => setSelectedShop(shop)}
            className={
              selectedShop === shop
                ? "rounded-full bg-primary px-3.5 py-1 text-xs font-semibold text-primary-foreground"
                : "rounded-full bg-muted px-3.5 py-1 text-xs font-medium text-muted-foreground hover:text-foreground"
            }
          >
            🏪 {shop}
          </button>
        ))}
      </div>

      {/* MAHSULOTLAR VITRINASI (RASM + VIDEO + INSTAGRAM) */}
      <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {filteredProducts.map((p) => {
          const inCart = cart.find((c) => c.productId === p.id);
          return (
            <Card key={p.id} className="flex flex-col justify-between">
              <div>
                <div className="mb-3">
                  <ProductMediaPreview
                    url={p.imageUrl}
                    mediaType={p.mediaType}
                    alt={p.title}
                    heightClass="h-52"
                  />
                </div>

                <div className="flex items-center justify-between gap-2">
                  <span className="rounded-full bg-violet-500/10 px-2.5 py-0.5 text-xs font-semibold text-violet-700">
                    🏪 {p.shopName}
                  </span>
                  <span className="text-xs text-muted-foreground">
                    {p.category}
                  </span>
                </div>

                <CardTitle className="mt-2.5 text-lg">{p.title}</CardTitle>
                <CardDescription className="mt-1 line-clamp-2">
                  {p.description}
                </CardDescription>
              </div>

              <div className="mt-4 border-t border-border/70 pt-3">
                <div className="flex items-center justify-between">
                  <span className="font-display text-lg font-bold text-primary">
                    {p.price.toLocaleString("uz-UZ")} so‘m
                  </span>
                  <span className="text-xs text-muted-foreground">
                    Qoldiq: {p.stock} ta
                  </span>
                </div>

                <div className="mt-3">
                  {inCart ? (
                    <div className="flex items-center justify-between rounded-xl border border-primary/30 bg-primary/5 p-1.5">
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() =>
                          user &&
                          mimoStore.updateCartQuantity(
                            user.uid,
                            p.id,
                            inCart.quantity - 1,
                          )
                        }
                      >
                        −
                      </Button>
                      <span className="text-sm font-semibold">
                        Savatchada: {inCart.quantity} ta
                      </span>
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() =>
                          user &&
                          mimoStore.updateCartQuantity(
                            user.uid,
                            p.id,
                            inCart.quantity + 1,
                          )
                        }
                      >
                        +
                      </Button>
                    </div>
                  ) : (
                    <Button
                      className="w-full"
                      onClick={() => handleAddToCart(p.id)}
                    >
                      🛒 Savatchaga qo‘shish
                    </Button>
                  )}
                </div>
              </div>
            </Card>
          );
        })}
      </div>

      {/* SAVATCHA MODALI */}
      {cartOpen && (
        <div className="fixed inset-0 z-50 flex justify-end bg-black/50 backdrop-blur-sm">
          <div className="flex h-full w-full max-w-lg flex-col bg-background p-6 shadow-2xl">
            <div className="flex items-center justify-between border-b border-border pb-4">
              <h2 className="font-display text-xl font-bold">
                🛒 Savatcha ({totalCartItems})
              </h2>
              <Button
                size="sm"
                variant="ghost"
                onClick={() => {
                  setCartOpen(false);
                  setLastCreatedOrders([]);
                }}
              >
                ✕ Yopish
              </Button>
            </div>

            <div className="flex-1 overflow-y-auto py-4">
              {lastCreatedOrders.length > 0 && (
                <div className="mb-6 rounded-2xl border border-emerald-500/40 bg-emerald-500/10 p-4">
                  <p className="font-semibold text-emerald-800">
                    ✓ Buyurtmangiz muvaffaqiyatli rasmiylashtirildi!
                  </p>
                  <p className="mt-1 text-xs text-emerald-700">
                    Sotuvchi kabinetiga yuborildi. Do‘kon emailiga ham
                    yuborishingiz mumkin:
                  </p>
                  <div className="mt-3 space-y-2">
                    {lastCreatedOrders.map((ord) => (
                      <div
                        key={ord.id}
                        className="flex items-center justify-between rounded-xl bg-background p-3 text-sm"
                      >
                        <div>
                          <div className="font-semibold">{ord.shopName}</div>
                          <div className="text-xs text-muted-foreground">
                            {ord.shopEmail || "Email ko‘rsatilmagan"} · {ord.id}
                          </div>
                        </div>
                        {ord.shopEmail && (
                          <Button size="sm" asChild>
                            <a href={buildMailtoHref(ord)}>
                              ✉️ Emailga yuborish
                            </a>
                          </Button>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {cart.length === 0 ? (
                <p className="py-10 text-center text-sm text-muted-foreground">
                  Savatchangiz hozircha bo‘sh. Mahsulot tanlab qo‘shing.
                </p>
              ) : (
                <>
                  <div className="space-y-3">
                    {cart.map((item) => (
                      <div
                        key={item.productId}
                        className="flex items-center justify-between rounded-xl border border-border p-3"
                      >
                        <div>
                          <div className="text-xs text-violet-600">
                            🏪 {item.shopName}
                          </div>
                          <div className="font-medium">{item.title}</div>
                          <div className="text-sm font-semibold text-primary">
                            {(item.price * item.quantity).toLocaleString(
                              "uz-UZ",
                            )}{" "}
                            so‘m
                          </div>
                        </div>

                        <div className="flex items-center gap-1.5">
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() =>
                              user &&
                              mimoStore.updateCartQuantity(
                                user.uid,
                                item.productId,
                                item.quantity - 1,
                              )
                            }
                          >
                            −
                          </Button>
                          <span className="w-6 text-center text-sm font-semibold">
                            {item.quantity}
                          </span>
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() =>
                              user &&
                              mimoStore.updateCartQuantity(
                                user.uid,
                                item.productId,
                                item.quantity + 1,
                              )
                            }
                          >
                            +
                          </Button>
                        </div>
                      </div>
                    ))}
                  </div>

                  <form onSubmit={handlePlaceOrder} className="mt-6 space-y-3">
                    <h3 className="font-semibold">
                      Yetkazib berish va aloqa ma'lumotlari
                    </h3>
                    <input
                      type="text"
                      required
                      value={buyerName}
                      onChange={(e) => setBuyerName(e.target.value)}
                      placeholder="Ismingiz *"
                      className="w-full rounded-xl border border-input bg-background px-3.5 py-2 text-sm"
                    />
                    <input
                      type="tel"
                      required
                      value={buyerPhone}
                      onChange={(e) => setBuyerPhone(e.target.value)}
                      placeholder="Telefon raqamingiz * (+998...)"
                      className="w-full rounded-xl border border-input bg-background px-3.5 py-2 text-sm"
                    />
                    <input
                      type="text"
                      required
                      value={buyerAddress}
                      onChange={(e) => setBuyerAddress(e.target.value)}
                      placeholder="Yetkazib berish manzili *"
                      className="w-full rounded-xl border border-input bg-background px-3.5 py-2 text-sm"
                    />

                    {userQrPages.length > 0 && (
                      <div>
                        <label className="mb-1 block text-xs font-medium text-muted-foreground">
                          Sovg‘aga QR-tabrik sahifasini biriktirish (ixtiyoriy):
                        </label>
                        <select
                          value={selectedQrId}
                          onChange={(e) => setSelectedQrId(e.target.value)}
                          className="w-full rounded-xl border border-input bg-background px-3 py-2 text-sm"
                        >
                          <option value="">QR tabrik tanlanmagan</option>
                          {userQrPages.map((pg) => (
                            <option key={pg.id} value={pg.id}>
                              🎁 {pg.title} ({pg.recipientName} uchun)
                            </option>
                          ))}
                        </select>
                      </div>
                    )}

                    <textarea
                      rows={2}
                      value={note}
                      onChange={(e) => setNote(e.target.value)}
                      placeholder="Do‘kon uchun qo‘shimcha izoh..."
                      className="w-full rounded-xl border border-input bg-background px-3.5 py-2 text-sm"
                    />

                    <div className="flex items-center justify-between border-t border-border pt-3 text-base font-bold">
                      <span>Jami:</span>
                      <span className="text-primary">
                        {totalCartSum.toLocaleString("uz-UZ")} so‘m
                      </span>
                    </div>

                    <Button type="submit" className="w-full" size="lg">
                      Buyurtma berish va do‘konga yuborish
                    </Button>
                  </form>
                </>
              )}
            </div>
          </div>
        </div>
      )}
    </main>
  );
}
