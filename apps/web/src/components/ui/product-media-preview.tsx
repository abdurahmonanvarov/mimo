"use client";

export function detectProductMediaType(
  url: string,
  explicitType?: "image" | "video" | "instagram",
): "image" | "video" | "instagram" | "none" {
  const trimmed = url.trim();
  if (!trimmed) return "none";
  if (explicitType) return explicitType;
  if (/instagram\.com\/(p|reel|tv)\//i.test(trimmed)) return "instagram";
  if (
    trimmed.startsWith("data:video/") ||
    /\.(mp4|webm|mov|ogg)(\?|$)/i.test(trimmed)
  ) {
    return "video";
  }
  return "image";
}

function getInstagramEmbedUrl(url: string): string | null {
  const match = url.match(/instagram\.com\/(p|reel|tv)\/([A-Za-z0-9_-]+)/i);
  if (!match) return null;
  return `https://www.instagram.com/${match[1]}/${match[2]}/embed/`;
}

export function ProductMediaPreview({
  url,
  mediaType,
  alt,
  heightClass = "h-44",
}: {
  url: string;
  mediaType?: "image" | "video" | "instagram";
  alt: string;
  heightClass?: string;
}) {
  const kind = detectProductMediaType(url, mediaType);

  if (kind === "none") {
    return (
      <div
        className={`flex ${heightClass} w-full items-center justify-center rounded-xl bg-muted/50`}
      >
        <span className="text-4xl">🎁</span>
      </div>
    );
  }

  if (kind === "instagram") {
    const embedUrl = getInstagramEmbedUrl(url);
    return (
      <div
        className={`relative ${heightClass} w-full overflow-hidden rounded-xl border border-border bg-black/5`}
      >
        {embedUrl ? (
          <iframe
            src={embedUrl}
            title={alt}
            className="h-full w-full border-0"
            loading="lazy"
            allowFullScreen
          />
        ) : (
          <a
            href={url}
            target="_blank"
            rel="noreferrer"
            className="flex h-full w-full flex-col items-center justify-center gap-1 p-3 text-center text-xs font-semibold text-pink-600 hover:underline"
          >
            <span className="text-2xl">📸</span>
            <span>Instagram videoni ko‘rish →</span>
          </a>
        )}
      </div>
    );
  }

  if (kind === "video") {
    return (
      <div
        className={`overflow-hidden rounded-xl bg-black ${heightClass} w-full`}
      >
        <video
          src={url}
          controls
          playsInline
          muted
          className="h-full w-full object-cover"
        />
      </div>
    );
  }

  return (
    <div
      className={`overflow-hidden rounded-xl bg-muted/50 ${heightClass} w-full`}
    >
      <img src={url} alt={alt} className="h-full w-full object-cover" />
    </div>
  );
}
