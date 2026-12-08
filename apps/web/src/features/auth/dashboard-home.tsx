"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { signOut } from "firebase/auth";
import { Button } from "@/components/ui/button";
import { Card, CardDescription, CardTitle } from "@/components/ui/card";
import { getFirebaseServices } from "@/lib/firebase/client";
import type { Dictionary } from "@/lib/i18n";
import { useAuthUser } from "./use-auth-user";

const CARDS = [
  { key: "moments", href: "/app/moments" },
  { key: "together", href: "/app/together" },
  { key: "chat", href: "/app/chat" },
  { key: "shop", href: "/shop" },
] as const;

export function DashboardHome({
  locale,
  t,
  modules,
}: {
  locale: string;
  t: Dictionary["dashboard"];
  modules: Dictionary["modules"];
}) {
  const { user } = useAuthUser();
  const router = useRouter();
  const name = user?.displayName || user?.email || "";

  async function onSignOut() {
    await signOut(getFirebaseServices().auth);
    router.replace(`/${locale}/login`);
  }

  return (
    <main className="container py-10 md:py-14">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl font-semibold md:text-4xl">
            {t.hello}, {name}!
          </h1>
          <p className="mt-2 text-muted-foreground">{t.subtitle}</p>
        </div>
        <Button variant="outline" onClick={onSignOut}>
          {t.signOut}
        </Button>
      </div>

      <div className="mt-10 grid gap-4 sm:grid-cols-2">
        {CARDS.map(({ key, href }) => (
          <Link
            key={key}
            href={`/${locale}${href}`}
            className="block rounded-lg"
          >
            <Card className="h-full transition-shadow hover:shadow-soft">
              <CardTitle>{modules[key].name}</CardTitle>
              <CardDescription>{modules[key].desc}</CardDescription>
            </Card>
          </Link>
        ))}
      </div>
    </main>
  );
}
