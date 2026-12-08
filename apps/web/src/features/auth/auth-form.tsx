"use client";

import { useState, type FormEvent } from "react";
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
import { getFirebaseServices } from "@/lib/firebase/client";
import type { Dictionary } from "@/lib/i18n";

type AuthText = Dictionary["auth"];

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
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const isRegister = mode === "register";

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
      console.error(err);
      setError(errorMessage(err, t.errors));
      setLoading(false);
    }
  }

  return (
    <Card className="mx-auto max-w-md">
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
          {loading ? t.loading : isRegister ? t.registerButton : t.loginButton}
        </Button>
      </form>

      <div className="mt-5 space-y-1 text-center text-sm text-muted-foreground">
        {!isRegister && (
          <p>
            <Link
              href={`/${locale}/forgot-password`}
              className="text-primary hover:underline"
            >
              {t.forgot}
            </Link>
          </p>
        )}
        <p>
          {isRegister ? t.haveAccount : t.noAccount}{" "}
          <Link
            href={`/${locale}/${isRegister ? "login" : "register"}`}
            className="font-medium text-primary hover:underline"
          >
            {isRegister ? t.loginButton : t.registerButton}
          </Link>
        </p>
      </div>
    </Card>
  );
}
