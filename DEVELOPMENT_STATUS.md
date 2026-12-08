# DEVELOPMENT_STATUS

## Joriy milestone: M0 (Asos) — TAYYOR
Bajarilgan:
- Monorepo (npm workspaces): `apps/web`, `packages/shared`, `functions`, `firebase`
- Next.js 15 App Router, TypeScript strict, Tailwind, shadcn uslubidagi UI (Button, Card, Input)
- Dizayn tokenlari (iliq rang palitrasi, light/dark o'zgaruvchilari)
- i18n: /uz (asosiy), /ru, /en (qisman, uz'ga fallback), middleware yo'naltirish
- Firebase klient/admin ulanish qatlami (kalit bo'lmasa aniq xato / demo emulator rejimi)
- Firestore/Storage qoidalari: sukut bo'yicha yopiq, faqat o'z profili va rollarni o'qish
- Shared: rollar, enumlar, buyurtma holat mashinasi, narx gipotezalari (konfiguratsiya), zod sxema
- Tekshiruvlar: lint, typecheck, 4 ta unit test, production build, functions typecheck — o'tgan

## M0+ : Sahifalar strukturasi — TAYYOR
- 53 ta sahifa fayli yaratildi (VAQTINCHALIK placeholder, haqiqiy funksiya yo'q): auth, kabinet, Moments, Together, Chat, QR, Shop, Cart/Checkout, Orders, Partner, Admin
- Route guruhlari: (auth), (app), (public), partner, admin — har biri o'z navigatsiyasi bilan
- Bosh sahifadagi "Boshlash" -> /register, "Kirish" -> /login
- To'liq xarita: docs/ROUTES.md
- `COLLECTIONS` konstantalari (packages/shared) — Firestore nomlari bir joyda
- features/* va server/services — keyingi milestone kodlari uchun bo'sh papkalar

## Ma'lum cheklovlar
- Barcha yangi sahifalar placeholder: tugmalar, formalar va ma'lumotlar hali ishlamaydi
- Auth UI va rol berish yo'q (M1)
- Firestore rules emulator testlari yo'q (M1)
- Emulator Suite bu muhitda ishga tushirilmagan (Java/Firebase CLI kerak); siz mahalliy tekshirasiz
- ru/en tarjimalar qisman
- `next lint` Next 16 da olib tashlanadi; keyin ESLint CLI'ga o'tish kerak

## Keyingi qadamlar: M1 — Auth va rollar
1. Ro'yxatdan o'tish / kirish sahifalari (Firebase Auth)
2. Server session cookie + `requireRole()` guard
3. Custom claims o'rnatish (faqat server), `userRoles` bilan sinxron
4. Rules emulator testlari
