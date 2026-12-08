# MIMO — Make Moments Matter

Raqamli tabrik, birgalikda tabriklash, xotira va sovg'a platformasi. (Next.js + Firebase monorepo)

## Talablar
- Node.js 20+
- Firebase CLI: `npm i -g firebase-tools`
- Java 11+ (Firebase Emulator uchun)

## Tez boshlash (emulator rejimi, kalitlarsiz)
```bash
npm install
cp apps/web/.env.example apps/web/.env.local   # NEXT_PUBLIC_USE_EMULATORS=true qoladi
npm run emulators      # 1-terminal: Auth/Firestore/Storage/Functions + UI (http://localhost:4000)
npm run dev            # 2-terminal: http://localhost:3000  (/uz, /ru, /en)
```
Tekshirish: `http://localhost:3000/api/health` — qaysi xizmat sozlanganini ko'rsatadi.

## Haqiqiy Firebase'ga ulash (SIZ KIRITADIGAN JOYLAR)
1. Firebase Console'da loyiha yarating, **Blaze** tarifini yoqing (Functions/Storage uchun).
2. Authentication → Sign-in method: Email/Password (keyin Phone, Google) yoqing.
3. Firestore Database va Storage yarating (region: `eur3` yoki `europe-west1`).
4. **`apps/web/.env.local`** ga Web app config qiymatlarini kiriting (`NEXT_PUBLIC_FIREBASE_*`) va `NEXT_PUBLIC_USE_EMULATORS=false` qiling.
5. **`apps/web/.env.local`** ga Service account qiymatlarini kiriting (`FIREBASE_ADMIN_*`). Bu faqat server uchun, hech qachon gitga qo'shmang.
6. `cp .firebaserc.example .firebaserc` va ichiga project ID ni yozing.
7. Qoidalarni joylang: `firebase deploy --only firestore:rules,firestore:indexes,storage`
8. Vercel'da shu env o'zgaruvchilarni "Environment Variables" ga kiriting.

## Skriptlar
| Buyruq | Vazifa |
|---|---|
| `npm run dev` | Next.js dev server |
| `npm run emulators` | Firebase Emulator Suite |
| `npm run lint` / `typecheck` / `test` | Sifat tekshiruvlari |
| `npm run check` | Uchalasi birdan |
| `npm run build` | Production build |

## Tuzilma
- `apps/web` — Next.js (App Router), `src/server` — faqat server kodi
- `packages/shared` — rollar, enumlar, buyurtma holat mashinasi, zod sxemalar (testlangan)
- `functions` — Cloud Functions (hozircha faqat `health`)
- `firebase` — Firestore/Storage qoidalari va indekslar

## Sahifalar
Barcha sahifalar `apps/web/src/app/[locale]/` ichida. To'liq ro'yxat: `docs/ROUTES.md`.
Placeholder sahifani haqiqiyga aylantirish: `page.tsx` dagi `<PagePlaceholder />` ni o'z kodingiz bilan almashtiring.

## Muhim qoidalar
- Rollar faqat serverda beriladi (custom claims); klientga ishonilmaydi.
- Admin SDK Rules'ni chetlab o'tadi: har bir server funksiyasida avtorizatsiya yozilishi shart.
- To'lov va Google Drive hozircha yo'q; ular ulanganda ham soxta "muvaffaqiyat" ko'rsatilmaydi.
