"use client";

import { useEffect, useState } from "react";
import { onAuthStateChanged, type User } from "firebase/auth";
import { getFirebaseServices } from "@/lib/firebase/client";

/** Joriy foydalanuvchi. loading=true: Firebase hali tekshirmoqda. */
export function useAuthUser() {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let unsubscribe = () => {};
    try {
      const { auth } = getFirebaseServices();
      unsubscribe = onAuthStateChanged(auth, (u) => {
        setUser(u);
        setLoading(false);
      });
    } catch {
      setLoading(false); // Firebase sozlanmagan
    }
    return () => unsubscribe();
  }, []);

  return { user, loading };
}
