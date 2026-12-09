"use client";

import { useEffect, useState, type FormEvent } from "react";
import Link from "next/link";
import { FirebaseError } from "firebase/app";
import { sendPasswordResetEmail } from "firebase/auth";
import { Button } from "@/components/ui/button";
import { Card, CardDescription, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { getFirebaseServices } from "@/lib/firebase/client";
import type { Dictionary } from "@/lib/i18n";
import { RESET_EMAIL_KEY } from "./auth-form";

type Text = Dictionary["forgot"];

export function ForgotPasswordForm({
  locale,
  t,
  wrongPassword = false,
}: {
  locale: string;
  t: Text;
  wrongPassword?: boolean;
}) {
  const [email, setEmail] = useState("");
  const [sent, setSent] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  // Login sahifasidan kelgan bo'lsa, email avtomatik to'ldiriladi
  useEffect(() => {
    try {
      const saved = sessionStorage.getItem(RESET_EMAIL_KEY);
      if (saved) {
        setEmail(saved);
        sessionStorage.removeItem(RESET_EMAIL_KEY);
      }
    } catch {
      /* e'tibor bermaymiz */
    }
  }, []);

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const { auth } = getFirebaseServices();
      await sendPasswordResetEmail(auth, email.trim());
      setSent(true);
    } catch (err) {
      if (err instanceof FirebaseError) {
        switch (err.code) {
          case "auth/user-not-found":
            setSent(true); // hisob bor-yo'qligini oshkor qilmaymiz
            break;
          case "auth/invalid-email":
            setError(t.errors.invalidEmail);
            break;
          case "auth/too-many-requests":
            setError(t.errors.tooMany);
            break;
          case "auth/network-request-failed":
            setError(t.errors.network);
            break;
          default:
            console.error(err);
            setError(t.errors.generic);
        }
      } else if (
        err instanceof Error &&
        err.message.includes("Firebase sozlanmagan")
      ) {
        setError(t.errors.notConfigured);
      } else {
        console.error(err);
        setError(t.errors.generic);
      }
    } finally {
      setLoading(false);
    }
  }

  return (
    <Card className="mx-auto max-w-md">
      {sent ? (
        <div role="status">
          <CardTitle className="text-2xl">{t.sentTitle}</CardTitle>
          <CardDescription className="text-base">{t.sentText}</CardDescription>
        </div>
      ) : (
        <>
          <CardTitle className="text-2xl">{t.title}</CardTitle>
          <CardDescription>{t.desc}</CardDescription>
          {wrongPassword && (
            <p role="status" className="mt-4 rounded-md bg-muted p-3 text-sm">
              {t.wrongPasswordNotice}
            </p>
          )}
          <form onSubmit={onSubmit} className="mt-6 space-y-4">
            <div>
              <label htmlFor="email" className="mb-1 block text-sm font-medium">
                {t.email}
              </label>
              <Input
                id="email"
                type="email"
                autoComplete="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>
            {error && (
              <p
                role="alert"
                className="rounded-md bg-muted p-3 text-sm text-destructive"
              >
                {error}
              </p>
            )}
            <Button type="submit" className="w-full" disabled={loading}>
              {loading ? t.sending : t.send}
            </Button>
          </form>
        </>
      )}
      <p className="mt-5 text-center text-sm">
        <Link
          href={`/${locale}/login`}
          className="font-medium text-primary hover:underline"
        >
          {t.back}
        </Link>
      </p>
    </Card>
  );
}
