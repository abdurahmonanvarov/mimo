"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { mimoStore, useMimoStoreTick } from "@/lib/storage/mimo-store";
import { useAuthUser } from "./use-auth-user";

export function HomeAuthButtons({
  locale,
  startLabel,
  loginLabel,
  openLabel,
}: {
  locale: string;
  startLabel: string;
  loginLabel: string;
  openLabel: string;
  signOutLabel?: string;
}) {
  const { user, loading } = useAuthUser();
  useMimoStoreTick();
  const [cabinetHref, setCabinetHref] = useState(`/${locale}/app`);

  useEffect(() => {
    if (!user) return;
    const role = mimoStore.getUserRole(user.uid);
    setCabinetHref(
      role === "partner_owner" ? `/${locale}/partner` : `/${locale}/app`,
    );
  }, [user, locale]);

  if (!loading && user) {
    return (
      <div className="mt-8 flex flex-wrap justify-center gap-3">
        <Button size="lg" asChild>
          <Link href={cabinetHref}>{openLabel}</Link>
        </Button>
      </div>
    );
  }

  return (
    <div className="mt-8 flex flex-wrap justify-center gap-3">
      <Button size="lg" asChild>
        <Link href={`/${locale}/register`}>{startLabel}</Link>
      </Button>
      <Button size="lg" variant="outline" asChild>
        <Link href={`/${locale}/login`}>{loginLabel}</Link>
      </Button>
    </div>
  );
}

export function HeaderAuthLink({
  locale,
  cabinetLabel,
  loginLabel,
}: {
  locale: string;
  cabinetLabel: string;
  loginLabel: string;
}) {
  const { user, loading } = useAuthUser();
  useMimoStoreTick();
  const [cabinetHref, setCabinetHref] = useState(`/${locale}/app`);

  useEffect(() => {
    if (!user) return;
    const role = mimoStore.getUserRole(user.uid);
    setCabinetHref(
      role === "partner_owner" ? `/${locale}/partner` : `/${locale}/app`,
    );
  }, [user, locale]);

  if (loading) return null;

  if (user) {
    return (
      <Button size="sm" asChild>
        <Link href={cabinetHref}>{cabinetLabel}</Link>
      </Button>
    );
  }

  return (
    <Button size="sm" variant="outline" asChild>
      <Link href={`/${locale}/login`}>{loginLabel}</Link>
    </Button>
  );
}
