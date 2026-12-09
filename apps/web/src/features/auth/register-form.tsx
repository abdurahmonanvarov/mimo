"use client";

import { useCallback, useEffect, useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { FirebaseError } from "firebase/app";
import { createUserWithEmailAndPassword, updateProfile } from "firebase/auth";
import { doc, serverTimestamp, setDoc } from "firebase/firestore";
import { Button } from "@/components/ui/button";
import { Card, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Toast } from "@/components/ui/toast";
import { getFirebaseServices } from "@/lib/firebase/client";
import type { Dictionary } from "@/lib/i18n";
import { useAuthUser } from "./use-auth-user";

type AuthText = Dictionary["auth"];

function getRegisterErrorMessage(e: unknown, t: AuthText["errors"]): string {
  if (e instanceof FirebaseError) {
    switch (e.code) {
      case "auth/invalid-email":
        return t.invalidEmail;
      case "auth/weak-password":
        return t.weakPassword;
      case "auth/email-already-in-use":
        return t.emailInUse;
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

export function RegisterForm({ locale, t }: { locale: string; t: AuthText }) {
  const router = useRouter();
  const { user: currentUser, loading: authLoading } = useAuthUser();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const closeToast = useCallback(() => setError(null), []);

  useEffect(() => {
    if (!authLoading && currentUser && !loading) {
      router.replace(`/${locale}/app`);
    }
  }, [authLoading, currentUser, loading, locale, router]);

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const { auth, db } = getFirebaseServices();
      const cred = await createUserWithEmailAndPassword(
        auth,
        email.trim(),
        password,
      );
      const displayName = name.trim();
      if (displayName) {
        await updateProfile(cred.user, { displayName });
      }
      void setDoc(doc(db, "userProfiles", cred.user.uid), {
        displayName,
        locale,
        updatedAt: serverTimestamp(),
      }).catch((err) =>
        console.error("Profil yozilmadi (Firestore/rules tekshiring):", err),
      );
      router.replace(`/${locale}/app`);
    } catch (err) {
      const message = getRegisterErrorMessage(err, t.errors);
      if (message === t.errors.generic) console.error(err);
      setError(message);
      setLoading(false);
    }
  }

  return (
    <Card className="mx-auto max-w-md">
      <Toast message={error} onClose={closeToast} />
      <CardTitle className="text-2xl">{t.registerTitle}</CardTitle>

      <form onSubmit={onSubmit} className="mt-6 space-y-4">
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
            autoComplete="new-password"
            required
            minLength={8}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
          <p className="mt-1 text-xs text-muted-foreground">{t.passwordHint}</p>
        </div>

        <Button type="submit" className="w-full" disabled={loading}>
          {loading ? t.loading : t.registerButton}
        </Button>
      </form>

      <p className="mt-5 text-center text-sm text-muted-foreground">
        {t.haveAccount}{" "}
        <Link
          href={`/${locale}/login`}
          className="font-medium text-primary hover:underline"
        >
          {t.loginButton}
        </Link>
      </p>
    </Card>
  );
}
