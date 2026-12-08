# MIMO sahifalar xaritasi

Barcha manzillar `/{locale}` bilan boshlanadi (uz, ru, en). Fayl: `apps/web/src/app/[locale]/<guruh>/<papka>/page.tsx`.
`( )` ichidagi guruh nomlari manzilga kirmaydi.

| Manzil | Fayl papkasi | Kalit | Bosqich | Vazifasi |
|---|---|---|---|---|
| `/` | `[locale]/page.tsx` | home | M0 | Bosh sahifa (tayyor) |
| `/login` | `[locale]/(auth)/login` | login | M1 | Kirish |
| `/register` | `[locale]/(auth)/register` | register | M1 | Ro'yxatdan o'tish |
| `/forgot-password` | `[locale]/(auth)/forgot-password` | forgotPassword | M1 | Parolni tiklash |
| `/app` | `[locale]/(app)/app` | dashboard | M1 | Shaxsiy kabinet |
| `/app/profile` | `[locale]/(app)/app/profile` | profile | M1 | Profil |
| `/app/settings` | `[locale]/(app)/app/settings` | settings | M1 | Sozlamalar va maxfiylik |
| `/app/notifications` | `[locale]/(app)/app/notifications` | notifications | M4 | Bildirishnomalar |
| `/app/integrations` | `[locale]/(app)/app/integrations` | integrations | Keyinroq | Integratsiyalar |
| `/app/moments` | `[locale]/(app)/app/moments` | moments | M2 | Mening bayram sahifalarim |
| `/app/moments/new` | `[locale]/(app)/app/moments/new` | momentsNew | M2 | Yangi sahifa yaratish |
| `/app/moments/[id]` | `[locale]/(app)/app/moments/[id]` | momentView | M2 | Bayram sahifasi |
| `/app/moments/[id]/edit` | `[locale]/(app)/app/moments/[id]/edit` | momentEdit | M2 | Sahifani tahrirlash |
| `/app/moments/[id]/media` | `[locale]/(app)/app/moments/[id]/media` | momentMedia | M2 | Foto va video |
| `/app/moments/[id]/qr` | `[locale]/(app)/app/moments/[id]/qr` | momentQr | M3 | QR kodlar |
| `/app/together` | `[locale]/(app)/app/together` | together | M4 | MIMO Together |
| `/app/together/[id]` | `[locale]/(app)/app/together/[id]` | togetherRoom | M4 | Tabriklar lentasi |
| `/app/together/[id]/album` | `[locale]/(app)/app/together/[id]/album` | togetherAlbum | M4 | Umumiy albom |
| `/app/together/[id]/members` | `[locale]/(app)/app/together/[id]/members` | togetherMembers | M4 | Ishtirokchilar |
| `/app/chat` | `[locale]/(app)/app/chat` | chatList | M4 | Chatlar |
| `/app/chat/[chatId]` | `[locale]/(app)/app/chat/[chatId]` | chatRoom | M4 | Suhbat |
| `/app/orders` | `[locale]/(app)/app/orders` | myOrders | M5 | Buyurtmalarim |
| `/app/orders/[orderId]` | `[locale]/(app)/app/orders/[orderId]` | orderTracking | M5 | Buyurtmani kuzatish |
| `/c/[token]` | `[locale]/(public)/c/[token]` | qrAccess | M3 | Tabrikni ochish |
| `/invite/[token]` | `[locale]/(public)/invite/[token]` | invite | M4 | Taklif |
| `/shop` | `[locale]/(public)/shop` | shop | M5 | MIMO Shop |
| `/shop/[shopId]` | `[locale]/(public)/shop/[shopId]` | shopProfile | M5 | Do'kon profili |
| `/shop/[shopId]/products/[productId]` | `[locale]/(public)/shop/[shopId]/products/[productId]` | productDetail | M5 | Mahsulot |
| `/cart` | `[locale]/(public)/cart` | cart | M5 | Savat |
| `/checkout` | `[locale]/(public)/checkout` | checkout | M5 | Buyurtma berish |
| `/partner` | `[locale]/partner` | partnerDashboard | M5 | Hamkor paneli |
| `/partner/login` | `[locale]/partner/login` | partnerLogin | M5 | Hamkor kirishi |
| `/partner/shop` | `[locale]/partner/shop` | partnerShop | M5 | Do'kon profili |
| `/partner/products` | `[locale]/partner/products` | partnerProducts | M5 | Mahsulotlar |
| `/partner/products/new` | `[locale]/partner/products/new` | partnerProductNew | M5 | Yangi mahsulot |
| `/partner/products/[productId]` | `[locale]/partner/products/[productId]` | partnerProductEdit | M5 | Mahsulotni tahrirlash |
| `/partner/orders` | `[locale]/partner/orders` | partnerOrders | M5 | Buyurtmalar |
| `/partner/orders/[orderId]` | `[locale]/partner/orders/[orderId]` | partnerOrderDetail | M5 | Buyurtma tafsiloti |
| `/partner/delivery` | `[locale]/partner/delivery` | partnerDelivery | M5 | Yetkazish hududlari |
| `/partner/reviews` | `[locale]/partner/reviews` | partnerReviews | M5 | Sharhlar |
| `/partner/stats` | `[locale]/partner/stats` | partnerStats | M5 | Statistika |
| `/partner/staff` | `[locale]/partner/staff` | partnerStaff | M5 | Xodimlar |
| `/admin` | `[locale]/admin` | adminDashboard | M6 | Admin paneli |
| `/admin/shops` | `[locale]/admin/shops` | adminShops | M6 | Do'konlarni tasdiqlash |
| `/admin/users` | `[locale]/admin/users` | adminUsers | M6 | Foydalanuvchilar |
| `/admin/products` | `[locale]/admin/products` | adminProducts | M6 | Mahsulotlar |
| `/admin/orders` | `[locale]/admin/orders` | adminOrders | M6 | Buyurtmalar |
| `/admin/categories` | `[locale]/admin/categories` | adminCategories | M6 | Kategoriyalar |
| `/admin/reports` | `[locale]/admin/reports` | adminReports | M6 | Shikoyatlar |
| `/admin/moderation` | `[locale]/admin/moderation` | adminModeration | M6 | Moderatsiya |
| `/admin/commissions` | `[locale]/admin/commissions` | adminCommissions | M6 | Komissiyalar |
| `/admin/banners` | `[locale]/admin/banners` | adminBanners | M6 | Bannerlar |
| `/admin/settings` | `[locale]/admin/settings` | adminSettings | M6 | Platforma sozlamalari |
| `/admin/audit-logs` | `[locale]/admin/audit-logs` | adminAudit | M6 | Audit jurnali |
