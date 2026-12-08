/**
 * Narxlar va komissiya — GIPOTEZALAR. Haqiqiy qiymatlar Firestore'dagi
 * `platformSettings/main` hujjatidan o'qiladi; bu faqat boshlang'ich (seed) qiymatlar.
 */
export interface PlatformSettings {
  currency: "UZS";
  premiumGreetingPrice: number;
  groupGreetingPrice: number;
  specialPagePrice: number;
  /** Muvaffaqiyatli buyurtma uchun komissiya (USD) */
  orderCommissionUsd: number;
}

export const DEFAULT_PLATFORM_SETTINGS: PlatformSettings = {
  currency: "UZS",
  premiumGreetingPrice: 12_000,
  groupGreetingPrice: 20_000,
  specialPagePrice: 30_000,
  orderCommissionUsd: 0.5,
};
