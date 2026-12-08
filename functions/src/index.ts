import { onRequest } from "firebase-functions/v2/https";
import { initializeApp, getApps } from "firebase-admin/app";

if (getApps().length === 0) initializeApp();

/** M0: faqat sog'liq tekshiruvi. Triggerlar (bildirishnoma, webhook, cron) keyingi milestone'larda. */
export const health = onRequest({ region: "europe-west1" }, (_req, res) => {
  res.json({ ok: true, service: "mimo-functions" });
});
