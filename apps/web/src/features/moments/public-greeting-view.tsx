"use client";

import { useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { mimoStore, useMimoStoreTick } from "@/lib/storage/mimo-store";

function decodeGreetingPayload(raw: string) {
  try {
    const normalized = raw.replace(/-/g, "+").replace(/_/g, "/");
    const padded = normalized.padEnd(
      normalized.length + ((4 - (normalized.length % 4)) % 4),
      "=",
    );
    const binary = atob(padded);
    const bytes = Uint8Array.from(binary, (c) => c.charCodeAt(0));
    const parsed = JSON.parse(new TextDecoder().decode(bytes));

    if (Array.isArray(parsed)) {
      return {
        recipientName: String(parsed[0] ?? ""),
        occasion: String(parsed[1] ?? "Tabrik"),
        title: String(parsed[2] ?? ""),
        message: String(parsed[3] ?? ""),
        mediaUrl: String(parsed[4] ?? ""),
        mediaType: (parsed[5] as "image" | "video" | "none") || "image",
        hasInvite: Boolean(parsed[6]),
        invitePlace: String(parsed[7] ?? ""),
        inviteTime: String(parsed[8] ?? ""),
        inviteQuestion: String(
          parsed[9] ?? "Men bilan birga borishga rozimisiz?",
        ),
        creatorEmail: String(parsed[10] ?? ""),
      };
    }

    return {
      recipientName: String(parsed.r ?? ""),
      occasion: String(parsed.o ?? "Tabrik"),
      title: String(parsed.t ?? ""),
      message: String(parsed.m ?? ""),
      mediaUrl: String(parsed.u ?? ""),
      mediaType: "image" as const,
      hasInvite: false,
      invitePlace: "",
      inviteTime: "",
      inviteQuestion: "",
      creatorEmail: "",
    };
  } catch {
    return null;
  }
}

/** Interaktiv Chibi Anime Qizcha SVG komponenti */
function AnimeGuardianCharacter({
  mood,
  onPoke,
}: {
  mood: "happy" | "guarding" | "poked" | "celebrating";
  onPoke: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onPoke}
      title="Meni bosib ko'ring!"
      className="group relative mx-auto flex flex-col items-center focus:outline-none"
    >
      {/* Nutq pufakchasi */}
      <div className="mb-2 max-w-[260px] animate-bounce rounded-2xl border border-pink-300 bg-white px-3.5 py-1.5 text-xs font-semibold text-pink-700 shadow-md">
        {mood === "happy" &&
          "Salom! Taklifni qabul qilasizmi? (Meni bossangiz o‘zim bosaman 😉)"}
        {mood === "guarding" &&
          "🛡️ Yo‘q tugmasi himoyalangan! Uni bosish mumkin emas!"}
        {mood === "poked" &&
          "Ay! Mayli-mayli, o‘zim 'Ha' tugmasini bosib qo‘yaman! ✨"}
        {mood === "celebrating" &&
          "Uraaa! Taklif qabul qilindi! Judayam xursandman! 🎉💖"}
      </div>

      {/* Anime Qizcha (SVG) */}
      <div
        className={`relative transition-transform duration-300 ${
          mood === "guarding"
            ? "scale-110 -rotate-6"
            : mood === "poked"
              ? "translate-x-8 scale-110 rotate-12"
              : mood === "celebrating"
                ? "scale-110"
                : "group-hover:scale-105"
        }`}
      >
        <svg
          width="140"
          height="140"
          viewBox="0 0 160 160"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          {/* Orqa sochlar */}
          <path
            d="M35 72C25 105 22 130 34 145C46 135 50 112 50 90H110C110 112 114 135 126 145C138 130 135 105 125 72C125 38 105 20 80 20C55 20 35 38 35 72Z"
            fill="#6D28D9"
          />
          {/* Bosh / Yuz */}
          <circle cx="80" cy="74" r="36" fill="#FFE4D6" />
          {/* Yonoq qizarishi */}
          <ellipse
            cx="60"
            cy="82"
            rx="6"
            ry="3.5"
            fill="#FDA4AF"
            opacity="0.8"
          />
          <ellipse
            cx="100"
            cy="82"
            rx="6"
            ry="3.5"
            fill="#FDA4AF"
            opacity="0.8"
          />

          {/* Ko'zlar (holatga qarab o'zgaradi) */}
          {mood === "celebrating" ? (
            <>
              <path
                d="M60 72C63 66 69 66 72 72"
                stroke="#1E1B4B"
                strokeWidth="3.5"
                strokeLinecap="round"
              />
              <path
                d="M88 72C91 66 97 66 100 72"
                stroke="#1E1B4B"
                strokeWidth="3.5"
                strokeLinecap="round"
              />
            </>
          ) : mood === "poked" ? (
            <>
              <path
                d="M61 68L71 74L61 78"
                stroke="#1E1B4B"
                strokeWidth="3"
                strokeLinecap="round"
              />
              <path
                d="M99 68L89 74L99 78"
                stroke="#1E1B4B"
                strokeWidth="3"
                strokeLinecap="round"
              />
            </>
          ) : (
            <>
              <ellipse cx="66" cy="72" rx="5.5" ry="7" fill="#1E1B4B" />
              <circle cx="64" cy="69" r="2" fill="white" />
              <ellipse cx="94" cy="72" rx="5.5" ry="7" fill="#1E1B4B" />
              <circle cx="92" cy="69" r="2" fill="white" />
            </>
          )}

          {/* Og'iz */}
          {mood === "guarding" ? (
            <path
              d="M74 88Q80 83 86 88"
              stroke="#BE123C"
              strokeWidth="2.8"
              strokeLinecap="round"
            />
          ) : (
            <path
              d="M73 86Q80 94 87 86"
              stroke="#BE123C"
              strokeWidth="2.8"
              strokeLinecap="round"
              fill={mood === "celebrating" ? "#FB7185" : "none"}
            />
          )}

          {/* Old soch (chelka) */}
          <path
            d="M44 66C46 38 62 24 80 24C98 24 114 38 116 66C106 54 98 48 90 58C84 46 76 46 70 58C62 48 54 54 44 66Z"
            fill="#7C3AED"
          />

          {/* Pushti bantik */}
          <path d="M104 34L122 26L116 44L104 34Z" fill="#EC4899" />
          <path d="M104 34L96 20L112 24L104 34Z" fill="#F472B6" />
          <circle cx="105" cy="33" r="4" fill="#FDF2F8" />

          {/* Ko'ylak */}
          <path
            d="M54 112L64 148H96L106 112C96 106 64 106 54 112Z"
            fill="#EC4899"
          />
          <path d="M70 110L80 124L90 110H70Z" fill="white" />

          {/* Himoya qalqoni (Yo'q tugmasini to'sganda chiqadi) */}
          {mood === "guarding" && (
            <g>
              <path
                d="M114 78L142 86V112C142 128 128 138 114 144C100 138 86 128 86 112V86L114 78Z"
                fill="#3B82F6"
                stroke="#DBEAFE"
                strokeWidth="3"
              />
              <path
                d="M105 110L112 117L125 102"
                stroke="white"
                strokeWidth="4"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </g>
          )}
        </svg>
      </div>
    </button>
  );
}

export function PublicGreetingView({
  locale,
  slug,
}: {
  locale: string;
  slug: string;
}) {
  useMimoStoreTick();
  const searchParams = useSearchParams();
  const storedPage = mimoStore.getGreetingPageById(slug);
  const raw = searchParams.get("d");
  const decodedPage = !storedPage && raw ? decodeGreetingPayload(raw) : null;

  const page = storedPage ?? decodedPage;

  const [mood, setMood] = useState<
    "happy" | "guarding" | "poked" | "celebrating"
  >("happy");
  const [noOffset, setNoOffset] = useState({ x: 0, y: 0 });
  const [accepted, setAccepted] = useState(false);

  if (!page) {
    return (
      <main className="container max-w-lg py-20 text-center">
        <h1 className="font-display text-2xl font-bold">
          Tabrik sahifasi topilmadi
        </h1>
        <p className="mt-2 text-sm text-muted-foreground">
          QR-kod havolasi noto‘g‘ri yoki o‘chirilgan bo‘lishi mumkin.
        </p>
        <div className="mt-6">
          <Button asChild>
            <Link href={`/${locale}`}>Bosh sahifaga o‘tish</Link>
          </Button>
        </div>
      </main>
    );
  }

  const isAccepted = accepted || Boolean(storedPage?.acceptedAt);

  function triggerAccept() {
    setAccepted(true);
    setMood("celebrating");
    if (storedPage) {
      mimoStore.markGreetingAccepted(storedPage.id);
    }
  }

  // "Yo'q" tugmasiga yaqinlashganda anime qizcha himoya qiladi va tugma qochadi
  function dodgeNoButton() {
    if (isAccepted) return;
    setMood("guarding");
    const rx = Math.floor(Math.random() * 140) - 70;
    const ry = Math.floor(Math.random() * 70) - 35;
    setNoOffset({ x: rx, y: ry });
  }

  // Anime qizchaning o'zini bossa ("ursa"), o'zi avtomatik "Ha" tugmasini bosadi!
  function handlePokeAnime() {
    if (isAccepted) return;
    setMood("poked");
    setTimeout(() => {
      triggerAccept();
    }, 650);
  }

  function buildAcceptMailto(): string {
    const subject = encodeURIComponent(
      `🎉 Taklif qabul qilindi! — ${page?.recipientName || "Mehmon"}`,
    );
    const body = encodeURIComponent(
      `Salom!\n\n` +
        `${page?.recipientName || "Mehmon"} sizning "${page?.title}" taklifnomangizni QABUL QILDI! 🎉\n` +
        (page?.invitePlace ? `Joy: ${page.invitePlace}\n` : "") +
        (page?.inviteTime ? `Vaqt: ${page.inviteTime}\n` : "") +
        `\nMIMO interaktiv QR-sahifa orqali yuborildi.`,
    );
    return `mailto:${page?.creatorEmail}?subject=${subject}&body=${body}`;
  }

  return (
    <main className="container max-w-xl py-8 md:py-14">
      <Card className="relative overflow-hidden border-2 border-primary/25 bg-gradient-to-b from-pink-500/5 via-background to-violet-500/10 p-6 text-center shadow-2xl sm:p-10">
        {/* Konfetti bezaklari (qabul qilinganda) */}
        {isAccepted && (
          <div className="pointer-events-none mb-4 flex justify-center gap-3 text-2xl animate-bounce">
            <span>🎉</span>
            <span>💖</span>
            <span>✨</span>
            <span>🥳</span>
            <span>🎊</span>
          </div>
        )}

        <span className="inline-block rounded-full bg-primary/10 px-4 py-1 text-xs font-semibold text-primary">
          ✨ {page.occasion}
        </span>

        {page.recipientName && (
          <p className="mt-4 text-sm font-medium text-muted-foreground">
            Hurmatli <b className="text-foreground">{page.recipientName}</b>{" "}
            uchun maxsus sahifa:
          </p>
        )}

        <h1 className="mt-2 bg-gradient-to-r from-primary via-pink-600 to-violet-600 bg-clip-text font-display text-3xl font-extrabold leading-tight text-transparent md:text-4xl">
          {page.title}
        </h1>

        {/* RASM YOKI VIDEO */}
        {page.mediaUrl && (
          <div className="mt-6 overflow-hidden rounded-2xl border border-border shadow-md">
            {page.mediaType === "video" ? (
              <video
                src={page.mediaUrl}
                controls
                playsInline
                className="max-h-80 w-full bg-black object-contain"
              />
            ) : (
              <img
                src={page.mediaUrl}
                alt={page.title}
                className="max-h-80 w-full object-cover"
              />
            )}
          </div>
        )}

        <p className="mt-6 whitespace-pre-line text-base leading-relaxed text-foreground/90">
          {page.message}
        </p>

        {/* INTERAKTIV TAKLIF VA ANIME QIZCHA BLOKI */}
        {page.hasInvite && (
          <div className="mt-8 rounded-3xl border-2 border-pink-400/30 bg-gradient-to-b from-pink-500/5 to-violet-500/10 p-5 sm:p-6">
            {(page.invitePlace || page.inviteTime) && (
              <div className="mb-4 flex flex-wrap justify-center gap-2 text-xs font-semibold">
                {page.invitePlace && (
                  <span className="rounded-full bg-background px-3 py-1 shadow-sm">
                    📍 Manzil: {page.invitePlace}
                  </span>
                )}
                {page.inviteTime && (
                  <span className="rounded-full bg-background px-3 py-1 shadow-sm">
                    🕒 Vaqt: {page.inviteTime}
                  </span>
                )}
              </div>
            )}

            <h2 className="font-display text-xl font-bold text-foreground">
              {page.inviteQuestion || "Taklifni qabul qilasizmi?"}
            </h2>

            {/* ANIME QIZCHA */}
            <div className="my-4">
              <AnimeGuardianCharacter
                mood={isAccepted ? "celebrating" : mood}
                onPoke={handlePokeAnime}
              />
            </div>

            {!isAccepted ? (
              <div className="relative mt-4 flex min-h-[64px] flex-wrap items-center justify-center gap-4">
                <Button
                  size="lg"
                  onClick={triggerAccept}
                  className="bg-gradient-to-r from-pink-500 to-violet-600 text-white shadow-lg shadow-pink-500/25 transition hover:scale-105"
                >
                  💖 Ha, albatta qabul qilaman!
                </Button>

                <button
                  type="button"
                  onMouseEnter={dodgeNoButton}
                  onTouchStart={dodgeNoButton}
                  onClick={dodgeNoButton}
                  style={{
                    transform: `translate(${noOffset.x}px, ${noOffset.y}px)`,
                  }}
                  className="rounded-xl border border-border bg-muted px-4 py-2.5 text-xs font-medium text-muted-foreground transition-transform duration-200"
                >
                  🛡️ Yo‘q, bora olmayman
                </button>
              </div>
            ) : (
              <div className="mt-4 rounded-2xl border border-emerald-500/40 bg-emerald-500/10 p-4">
                <p className="text-base font-bold text-emerald-700">
                  🎉 Ajoyib! Taklif muvaffaqiyatli qabul qilindi!
                </p>
                {page.creatorEmail && (
                  <div className="mt-3">
                    <Button size="sm" asChild>
                      <a href={buildAcceptMailto()}>
                        ✉️ Taklif egasiga email orqali xabar yuborish
                      </a>
                    </Button>
                  </div>
                )}
              </div>
            )}
          </div>
        )}

        <div className="mt-8 border-t border-border/60 pt-5">
          <Link
            href={`/${locale}`}
            className="text-xs font-semibold tracking-wider text-primary"
          >
            MIMO orqali tayyorlandi ✨
          </Link>
        </div>
      </Card>
    </main>
  );
}
