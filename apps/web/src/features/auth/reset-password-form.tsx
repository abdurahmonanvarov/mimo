"use client";

import { useCallback, useEffect, useState, type FormEvent } from "react";
import Link from "next/link";
import { FirebaseError } from "firebase/app";
import { confirmPasswordReset, verifyPasswordResetCode } from "firebase/auth";
import { Button } from "@/components/ui/button";
import { Card, CardDescription, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Toast } from "@/components/ui/toast";
import { getFirebaseServices } from "@/lib/firebase/client";
import type { Dictionary } from "@/lib/i18n";

type Text = Dictionary["reset"];
type Status = "checking" | "ready" | "invalid" | "done";

function isCodeError(e: unknown): boolean {
  return (
    e instanceof FirebaseError &&
    (e.code === "auth/invalid-action-code" ||
      e.code === "auth/expired-action-code")
  );
}

function resetError(e: unknown, t: Text["errors"]): string {
  if (isCodeError(e)) return t.invalidCode;
  if (e instanceof FirebaseError) {
    if (e.code === "auth/weak-password") return t.weak;
    if (e.code === "auth/network-request-failed") return t.network;
  }
  if (e instanceof Error && e.message.includes("Firebase sozlanmagan"))
    return t.notConfigured;
  return t.generic;
}

export function ResetPasswordForm({
  locale,
  t,
  oobCode,
}: {
  locale: string;
  t: Text;
  oobCode: string | null;
}) {
  const [status, setStatus] = useState<Status>(
    oobCode ? "checking" : "invalid",
  );
  const [accountEmail, setAccountEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const closeToast = useCallback(() => setError(null), []);

  // Havoladagi kodni tekshiramiz
  useEffect(() => {
    if (!oobCode) {
      setError(t.errors.invalidCode);
      return;
    }
    let cancelled = false;
    (async () => {
      try {
        const { auth } = getFirebaseServices();
        const email = await verifyPasswordResetCode(auth, oobCode);
        if (!cancelled) {
          setAccountEmail(email);
          setStatus("ready");
        }
      } catch (err) {
        if (cancelled) return;
        if (!isCodeError(err)) console.error(err);
        setStatus("invalid");
        setError(resetError(err, t.errors));
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [oobCode, t.errors]);

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!oobCode) return;
    setError(null);
    if (password.length < 8) return setError(t.errors.weak);
    if (password !== confirm) return setError(t.errors.mismatch);

    setSaving(true);
    try {
      const { auth } = getFirebaseServices();
      await confirmPasswordReset(auth, oobCode, password);
      setStatus("done");
    } catch (err) {
      if (isCodeError(err)) setStatus("invalid");
      else if (!(err instanceof FirebaseError)) console.error(err);
      setError(resetError(err, t.errors));
    } finally {
      setSaving(false);
    }
  }

  return (
    <Card className="mx-auto max-w-md">
      <Toast message={error} onClose={closeToast} />

      {status === "checking" && (
        <p role="status" className="text-center text-sm text-muted-foreground">
          {t.checking}
        </p>
      )}

      {status === "invalid" && (
        <div className="text-center">
          <CardTitle className="text-2xl">{t.invalidTitle}</CardTitle>
          <p className="mt-5">
            <Link
              href={`/${locale}/forgot-password`}
              className="font-medium text-primary hover:underline"
            >
              {t.requestNew}
            </Link>
          </p>
        </div>
      )}

      {status === "ready" && (
        <>
          <CardTitle className="text-2xl">{t.title}</CardTitle>
          <CardDescription>
            {t.account} {accountEmail}
          </CardDescription>
          <form onSubmit={onSubmit} className="mt-6 space-y-4">
            <div>
              <label
                htmlFor="new-password"
                className="mb-1 block text-sm font-medium"
              >
                {t.newPassword}
              </label>
              <Input
                id="new-password"
                type="password"
                autoComplete="new-password"
                required
                minLength={8}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
              <p className="mt-1 text-xs text-muted-foreground">{t.hint}</p>
            </div>
            <div>
              <label
                htmlFor="confirm-password"
                className="mb-1 block text-sm font-medium"
              >
                {t.confirmPassword}
              </label>
              <Input
                id="confirm-password"
                type="password"
                autoComplete="new-password"
                required
                value={confirm}
                onChange={(e) => setConfirm(e.target.value)}
              />
            </div>
            <Button type="submit" className="w-full" disabled={saving}>
              {saving ? t.saving : t.submit}
            </Button>
          </form>
        </>
      )}

      {status === "done" && (
        <div role="status" className="text-center">
          <CardTitle className="text-2xl">{t.successTitle}</CardTitle>
          <CardDescription className="text-base">
            {t.successText}
          </CardDescription>
          <div className="mt-6">
            <Button asChild className="w-full">
              <Link href={`/${locale}/login`}>{t.goLogin}</Link>
            </Button>
          </div>
        </div>
      )}
    </Card>
  );
}
