"use client";

import { useEffect } from "react";

/** Oddiy xabar (toast). message=null bo'lsa ko'rinmaydi, 5 soniyadan keyin o'zi yopiladi. */
export function Toast({
  message,
  onClose,
  duration = 5000,
  closeLabel = "Yopish",
}: {
  message: string | null;
  onClose: () => void;
  duration?: number;
  closeLabel?: string;
}) {
  useEffect(() => {
    if (!message) return;
    const id = setTimeout(onClose, duration);
    return () => clearTimeout(id);
  }, [message, onClose, duration]);

  if (!message) return null;

  return (
    <div
      role="alert"
      className="fixed inset-x-4 top-4 z-50 mx-auto flex max-w-sm items-start gap-3 rounded-md border border-destructive bg-card p-4 text-sm shadow-soft sm:left-auto sm:right-4 sm:mx-0"
    >
      <p className="flex-1 text-destructive">{message}</p>
      <button
        type="button"
        onClick={onClose}
        aria-label={closeLabel}
        className="text-muted-foreground hover:text-foreground"
      >
        ✕
      </button>
    </div>
  );
}
