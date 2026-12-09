"use client";

import { useCallback, useEffect, useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { FirebaseError } from "firebase/app";
import { signInWithEmailAndPassword } from "firebase/auth";
import { Button } from "@/components/ui/button";
import { Card, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Toast } from "@/components/ui/toast";
import { getFirebaseServices } from "@/lib/firebase/client";
import type { Dictionary } from "@/lib/i18n";
import { useAuthUser } from "./use-auth-user";

type AuthText = Dictionary["auth"];

export const RESET_EMAIL_KEY = "mimo:resetEmail";

const WRONG_CREDENTIAL_CODES = [
  "auth/invalid-credential",
  "auth/wrong-password",
  "auth/user-not-found",
];

function isWrongCredentials(e: unknown): boolean {
  return e instanceof FirebaseError && WRONG_CREDENTIAL_CODES.includes(e.code);
}

function getLoginErrorMessage(e: unknown, t: AuthText["errors"]): string {
  if (e instanceof FirebaseError) {
    switch (e.code) {
      case "auth/invalid-email":
        return t.invalidEmail;
      case "auth/user-not-found":
        return "Bunday email bilan foydalanuvchi topilmadi.";
      case "auth/wrong-password":
        return "Parol noto‘g‘ri kiritildi.";
      case "auth/invalid-credential":
        return t.wrongCredentials;
      case "auth/user-disabled":
        return "Ushbu hisob bloklangan. Qo‘llab-quvvatlash xizmatiga murojaat qiling.";
      case "auth/too-many-requests":
        return t.tooMany;
      case "auth/network-request-failed":
        return t.network;
      case "auth/operation-not-allowed":
        return t.notAllowed;
    }
  }
  if (e instanceof Error && e.message.includes("Firebase sozlanmagan")) {
    return t.notConfigured;
  }
  return t.generic;
}

export function LoginForm({ locale, t }: { locale: string; t: AuthText }) {
  const router = useRouter();
  const { user: currentUser, loading: authLoading } = useAuthUser();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [showForgot, setShowForgot] = useState(false);
  const [loading, setLoading] = useState(false);

  const closeToast = useCallback(() => setToastMessage(null), []);

  // Foydalanuvchi allaqachon tizimga kirgan bo'lsa asosiy sahifaga yo'naltirish
  useEffect(() => {
    if (!authLoading && currentUser && !loading) {
      router.replace(`/${locale}/app`);
    }
  }, [authLoading, currentUser, loading, locale, router]);

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setToastMessage(null);

    const cleanEmail = email.trim();
    if (!cleanEmail) {
      setToastMessage("Iltimos, email manzilingizni kiriting.");
      return;
    }
    if (!password) {
      setToastMessage("Iltimos, parolingizni kiriting.");
      return;
    }

    setLoading(true);
    try {
      const { auth } = getFirebaseServices();
      await signInWithEmailAndPassword(auth, cleanEmail, password);
      router.replace(`/${locale}/app`);
    } catch (err) {
      if (isWrongCredentials(err)) {
        setShowForgot(true);
      }
      const message = getLoginErrorMessage(err, t.errors);
      if (message === t.errors.generic) {
        console.error("Login error:", err);
      }
      setToastMessage(message);
      setLoading(false);
    }
  }

  function rememberEmail() {
    try {
      sessionStorage.setItem(RESET_EMAIL_KEY, email.trim());
    } catch {
      /* sessionStorage mavjud bo'lmasa e'tiborsiz qoldiramiz */
    }
  }

  return (
    <Card className="mx-auto max-w-md">
      <Toast message={toastMessage} onClose={closeToast} />
      <CardTitle className="text-2xl">{t.loginTitle}</CardTitle>

      <form onSubmit={onSubmit} noValidate className="mt-6 space-y-4">
        <div>
          <label
            htmlFor="login-email"
            className="mb-1 block text-sm font-medium"
          >
            {t.email}
          </label>
          <Input
            id="login-email"
            type="email"
            autoComplete="email"
            placeholder="name@example.com"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
        </div>

        <div>
          <label
            htmlFor="login-password"
            className="mb-1 block text-sm font-medium"
          >
            {t.password}
          </label>
          <Input
            id="login-password"
            type="password"
            autoComplete="current-password"
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />

          <p
            className={
              showForgot
                ? "mt-3 rounded-md bg-muted p-3 text-sm"
                : "mt-2 text-sm"
            }
          >
            <Link
              href={`/${locale}/forgot-password${showForgot ? "?reason=wrong-password" : ""}`}
              onClick={rememberEmail}
              className={
                showForgot
                  ? "font-semibold text-primary hover:underline"
                  : "text-primary hover:underline"
              }
            >
              {t.forgot}
            </Link>
          </p>
        </div>

        <Button type="submit" className="w-full" disabled={loading}>
          {loading ? t.loading : t.loginButton}
        </Button>
      </form>

      <p className="mt-5 text-center text-sm text-muted-foreground">
        {t.noAccount}{" "}
        <Link
          href={`/${locale}/register`}
          className="font-medium text-primary hover:underline"
        >
          {t.registerButton}
        </Link>
      </p>
    </Card>
  );
}
