"use client";

import { useCallback, useEffect, useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { FirebaseError } from "firebase/app";
import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  updateProfile,
} from "firebase/auth";
import { doc, serverTimestamp, setDoc } from "firebase/firestore";
import { Button } from "@/components/ui/button";
import { Card, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Toast } from "@/components/ui/toast";
import { getFirebaseServices } from "@/lib/firebase/client";
import type { Dictionary } from "@/lib/i18n";
import { useAuthUser } from "./use-auth-user";

type AuthText = Dictionary["auth"];

const WRONG_CREDENTIAL_CODES = [
  "auth/invalid-credential",
  "auth/wrong-password",
  "auth/user-not-found",
];

function isWrongCredentials(e: unknown): boolean {
  return e instanceof FirebaseError && WRONG_CREDENTIAL_CODES.includes(e.code);
}

/** Parolni tiklash sahifasiga email'ni URL'siz, vaqtinchalik uzatish uchun kalit */
export const RESET_EMAIL_KEY = "mimo:resetEmail";

function errorMessage(e: unknown, t: AuthText["errors"]): string {
  if (e instanceof FirebaseError) {
    switch (e.code) {
      case "auth/invalid-email":
        return t.invalidEmail;
      case "auth/weak-password":
        return t.weakPassword;
      case "auth/email-already-in-use":
        return t.emailInUse;
      case "auth/invalid-credential":
      case "auth/user-not-found":
      case "auth/wrong-password":
        return t.wrongCredentials;
      case "auth/too-many-requests":
        return t.tooMany;
      case "auth/network-request-failed":
        return t.network;
      case "auth/operation-not-allowed":
        return t.notAllowed;
    }
  }
  if (e instanceof Error && e.message.includes("Firebase sozlanmagan"))
    return t.notConfigured;
  return t.generic;
}

export function AuthForm({
  mode,
  locale,
  t,
}: {
  mode: "login" | "register";
  locale: string;
  t: AuthText;
}) {
  const router = useRouter();
  const { user: currentUser, loading: authLoading } = useAuthUser();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [showForgot, setShowForgot] = useState(false);
  const [loading, setLoading] = useState(false);
  const isRegister = mode === "register";
  const closeToast = useCallback(() => setError(null), []);

  // Allaqachon kirgan bo'lsa, formani ko'rsatmasdan uy sahifasiga o'tkazamiz
  useEffect(() => {
    if (!authLoading && currentUser && !loading)
      router.replace(`/${locale}/app`);
  }, [authLoading, currentUser, loading, locale, router]);

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const { auth, db } = getFirebaseServices();
      if (isRegister) {
        const cred = await createUserWithEmailAndPassword(
          auth,
          email.trim(),
          password,
        );
        const displayName = name.trim();
        if (displayName) await updateProfile(cred.user, { displayName });
        // Profil yozuvi: kutib o'tirmaymiz (Firestore hali sozlanmagan bo'lsa ham ro'yxatdan o'tish to'xtamasin)
        void setDoc(doc(db, "userProfiles", cred.user.uid), {
          displayName,
          locale,
          updatedAt: serverTimestamp(),
        }).catch((err) =>
          console.error("Profil yozilmadi (Firestore/rules tekshiring):", err),
        );
      } else {
        await signInWithEmailAndPassword(auth, email.trim(), password);
      }
      router.replace(`/${locale}/app`);
    } catch (err) {
      // Login'da parol (yoki email) xato bo'lsa, "Parolni unutdingizmi?" havolasi ajralib ko'rinadi
      if (!isRegister && isWrongCredentials(err)) setShowForgot(true);
      const message = errorMessage(err, t.errors);
      if (message === t.errors.generic) console.error(err); // faqat kutilmagan xatolar logga yoziladi
      setError(message);
      setLoading(false);
    }
  }

  function rememberEmail() {
    try {
      sessionStorage.setItem(RESET_EMAIL_KEY, email.trim());
    } catch {
      /* sessionStorage mavjud bo'lmasa, email avtomatik to'ldirilmaydi */
    }
  }

  return (
    <Card className="mx-auto max-w-md">
      <Toast message={error} onClose={closeToast} />
      <CardTitle className="text-2xl">
        {isRegister ? t.registerTitle : t.loginTitle}
      </CardTitle>

      <form onSubmit={onSubmit} className="mt-6 space-y-4">
        {isRegister && (
          <div>
            <label htmlFor="name" className="mb-1 block text-sm font-medium">
              {t.name}
            </label>
            <Input
              id="name"
              autoComplete="name"
              required
              maxLength={80}
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
          </div>
        )}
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
        <div>
          <label htmlFor="password" className="mb-1 block text-sm font-medium">
            {t.password}
          </label>
          <Input
            id="password"
            type="password"
            autoComplete={isRegister ? "new-password" : "current-password"}
            required
            minLength={isRegister ? 8 : undefined}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
          {isRegister && (
            <p className="mt-1 text-xs text-muted-foreground">
              {t.passwordHint}
            </p>
          )}
          {!isRegister && (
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
          )}
        </div>

        <Button type="submit" className="w-full" disabled={loading}>
          {loading ? t.loading : isRegister ? t.registerButton : t.loginButton}
        </Button>
      </form>

      <p className="mt-5 text-center text-sm text-muted-foreground">
        {isRegister ? t.haveAccount : t.noAccount}{" "}
        <Link
          href={`/${locale}/${isRegister ? "login" : "register"}`}
          className="font-medium text-primary hover:underline"
        >
          {isRegister ? t.loginButton : t.registerButton}
        </Link>
      </p>
    </Card>
  );
}
