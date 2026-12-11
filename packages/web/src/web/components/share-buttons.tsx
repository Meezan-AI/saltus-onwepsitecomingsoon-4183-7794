import { useState, type MouseEvent, type ReactNode } from "react";
import { Check, Link2, Mail, Share2 } from "lucide-react";
import { useLang } from "../i18n";

type Props = {
  /** Absolute URL of the article. */
  url: string;
  title: string;
  /** Absolute URL of the cover image (used by Pinterest). */
  image?: string;
  className?: string;
};

const svg = (d: string) => (
  <svg viewBox="0 0 24 24" fill="currentColor" className="size-[18px]" aria-hidden="true">
    <path d={d} />
  </svg>
);

const ICONS = {
  facebook: svg(
    "M24 12.07C24 5.4 18.63 0 12 0S0 5.4 0 12.07C0 18.1 4.39 23.1 10.13 24v-8.44H7.08v-3.49h3.05V9.41c0-3.02 1.79-4.69 4.53-4.69 1.31 0 2.69.24 2.69.24v2.97h-1.52c-1.49 0-1.96.93-1.96 1.88v2.26h3.33l-.53 3.49h-2.8V24C19.61 23.1 24 18.1 24 12.07z",
  ),
  linkedin: svg(
    "M20.45 20.45h-3.56v-5.57c0-1.33-.03-3.04-1.85-3.04-1.86 0-2.14 1.45-2.14 2.94v5.67H9.35V9h3.41v1.56h.05c.48-.9 1.64-1.85 3.37-1.85 3.6 0 4.27 2.37 4.27 5.46v6.28zM5.34 7.43a2.06 2.06 0 1 1 0-4.12 2.06 2.06 0 0 1 0 4.12zM7.12 20.45H3.56V9h3.56v11.45zM22.22 0H1.77C.79 0 0 .77 0 1.73v20.54C0 23.23.79 24 1.77 24h20.45c.98 0 1.78-.77 1.78-1.73V1.73C24 .77 23.2 0 22.22 0z",
  ),
  x: svg(
    "M18.9 1.15h3.68l-8.04 9.19L24 22.85h-7.4l-5.8-7.58-6.63 7.58H.49l8.6-9.83L0 1.15h7.59l5.24 6.93 6.07-6.93zm-1.29 19.5h2.04L6.48 3.24H4.3l13.31 17.41z",
  ),
  whatsapp: svg(
    "M17.47 14.38c-.3-.15-1.76-.87-2.03-.97-.27-.1-.47-.15-.67.15-.2.3-.77.97-.94 1.17-.17.2-.35.22-.65.07-.3-.15-1.26-.46-2.4-1.48-.89-.79-1.49-1.77-1.66-2.07-.17-.3-.02-.46.13-.61.14-.13.3-.35.45-.52.15-.17.2-.3.3-.5.1-.2.05-.37-.02-.52-.08-.15-.67-1.62-.92-2.22-.24-.58-.49-.5-.67-.51h-.57c-.2 0-.52.07-.8.37-.27.3-1.04 1.02-1.04 2.48 0 1.46 1.07 2.88 1.21 3.08.15.2 2.1 3.2 5.08 4.49.71.31 1.26.49 1.7.63.71.23 1.36.2 1.87.12.57-.08 1.76-.72 2-1.41.25-.7.25-1.29.17-1.41-.07-.13-.27-.2-.57-.35zM12.05 21.78h-.01a9.87 9.87 0 0 1-5.03-1.38l-.36-.21-3.74.98 1-3.65-.24-.37a9.86 9.86 0 0 1-1.51-5.26c0-5.45 4.44-9.88 9.89-9.88 2.64 0 5.12 1.03 6.99 2.9a9.82 9.82 0 0 1 2.89 6.99c0 5.45-4.44 9.88-9.88 9.88zM20.52 3.45A11.8 11.8 0 0 0 12.05 0C5.5 0 .16 5.34.16 11.89c0 2.1.55 4.14 1.59 5.95L.06 24l6.3-1.65a11.88 11.88 0 0 0 5.68 1.45h.01c6.55 0 11.89-5.34 11.89-11.89 0-3.18-1.24-6.16-3.48-8.4z",
  ),
  telegram: svg(
    "M11.94 0A12 12 0 1 0 24 12 12 12 0 0 0 11.94 0zm5.45 8.2c-.18 1.9-.96 6.5-1.36 8.62-.17.9-.5 1.2-.82 1.23-.7.06-1.23-.46-1.9-.9-1.06-.7-1.65-1.13-2.67-1.8-1.18-.78-.42-1.2.26-1.9.18-.18 3.25-2.98 3.31-3.23.01-.03.01-.15-.06-.21-.07-.06-.17-.04-.25-.02-.11.02-1.78 1.13-5.03 3.32-.48.33-.9.49-1.29.48-.42-.01-1.24-.24-1.85-.44-.74-.25-1.33-.38-1.28-.8.03-.22.33-.45.9-.69 3.52-1.53 5.87-2.54 7.04-3.03 3.35-1.4 4.05-1.64 4.5-1.65.1 0 .32.02.46.14.12.1.15.23.17.33-.01.07.01.28 0 .43z",
  ),
  pinterest: svg(
    "M12.02 0C5.4 0 .04 5.37.04 11.98c0 5.08 3.16 9.42 7.62 11.17-.1-.95-.2-2.4.04-3.44.22-.94 1.4-5.96 1.4-5.96s-.36-.72-.36-1.78c0-1.67.97-2.91 2.17-2.91 1.02 0 1.52.77 1.52 1.7 0 1.03-.66 2.58-1 4.01-.28 1.2.6 2.18 1.78 2.18 2.14 0 3.78-2.26 3.78-5.5 0-2.88-2.07-4.9-5.02-4.9-3.42 0-5.43 2.57-5.43 5.22 0 1.03.4 2.14.9 2.74.1.12.11.22.08.34-.09.38-.3 1.2-.34 1.37-.05.22-.18.27-.4.16-1.5-.7-2.43-2.89-2.43-4.65 0-3.78 2.75-7.26 7.92-7.26 4.16 0 7.4 2.97 7.4 6.93 0 4.14-2.6 7.47-6.22 7.47-1.21 0-2.36-.63-2.75-1.38l-.75 2.85c-.27 1.04-1 2.34-1.5 3.14A12 12 0 0 0 24 11.98C24 5.37 18.63 0 12.02 0z",
  ),
  reddit: svg(
    "M12 0A12 12 0 1 0 24 12 12 12 0 0 0 12 0zm6.67 13.6c.05.28.08.57.08.86 0 3.37-3.92 6.1-8.75 6.1s-8.75-2.73-8.75-6.1c0-.29.03-.58.08-.86a1.9 1.9 0 0 1 .8-3.46 1.9 1.9 0 0 1 1.34.56c1.2-.86 2.86-1.42 4.7-1.5l.9-4.22a.4.4 0 0 1 .48-.3l2.98.63a1.35 1.35 0 1 1-.16.77l-2.67-.57-.8 3.76c1.8.1 3.43.65 4.6 1.5a1.9 1.9 0 1 1 2.08 3.12zM8.4 13.2a1.35 1.35 0 1 0 0 2.7 1.35 1.35 0 0 0 0-2.7zm7.2 0a1.35 1.35 0 1 0 0 2.7 1.35 1.35 0 0 0 0-2.7zm-.3 4.25c-.1-.1-.1-.26 0-.36a.26.26 0 0 1 .36 0c-.8.8-2.3.86-3.66.86s-2.86-.06-3.66-.86a.26.26 0 0 1 .36-.36c.6.6 1.9.73 3.3.73s2.7-.13 3.3-.73z",
  ),
} as const;

export function ShareButtons({ url, title, image, className = "" }: Props) {
  const { lang } = useLang();
  const ar = lang === "ar";
  const [copied, setCopied] = useState(false);

  const label = {
    heading: ar ? "شارك هذا المقال" : "Share this article",
    copy: ar ? "نسخ الرابط" : "Copy link",
    copied: ar ? "تم نسخ الرابط" : "Link copied",
    email: ar ? "بريد إلكتروني" : "Email",
    more: ar ? "مشاركة" : "Share",
    on: (n: string) => (ar ? `شارك على ${n}` : `Share on ${n}`),
  };

  const u = encodeURIComponent(url);
  const t = encodeURIComponent(title);

  const links: { key: string; name: string; href: string; icon: ReactNode }[] = [
    { key: "facebook", name: "Facebook", href: `https://www.facebook.com/sharer/sharer.php?u=${u}`, icon: ICONS.facebook },
    { key: "linkedin", name: "LinkedIn", href: `https://www.linkedin.com/sharing/share-offsite/?url=${u}`, icon: ICONS.linkedin },
    { key: "x", name: "X", href: `https://twitter.com/intent/tweet?url=${u}&text=${t}`, icon: ICONS.x },
    {
      key: "whatsapp",
      name: "WhatsApp",
      href: `https://wa.me/?text=${encodeURIComponent(`${title} ${url}`)}`,
      icon: ICONS.whatsapp,
    },
    { key: "telegram", name: "Telegram", href: `https://t.me/share/url?url=${u}&text=${t}`, icon: ICONS.telegram },
    {
      key: "pinterest",
      name: "Pinterest",
      href: `https://pinterest.com/pin/create/button/?url=${u}&description=${t}${image ? `&media=${encodeURIComponent(image)}` : ""}`,
      icon: ICONS.pinterest,
    },
    { key: "reddit", name: "Reddit", href: `https://www.reddit.com/submit?url=${u}&title=${t}`, icon: ICONS.reddit },
    {
      key: "email",
      name: label.email,
      href: `mailto:?subject=${t}&body=${encodeURIComponent(`${title}\n${url}`)}`,
      icon: <Mail size={18} />,
    },
  ];

  const open = (e: MouseEvent<HTMLAnchorElement>, href: string) => {
    if (href.startsWith("mailto:")) return;
    e.preventDefault();
    const w = 620;
    const h = 560;
    const left = Math.max(0, (window.screen.width - w) / 2);
    const top = Math.max(0, (window.screen.height - h) / 2);
    const win = window.open(href, "_blank", `noopener,noreferrer,width=${w},height=${h},left=${left},top=${top}`);
    if (!win) window.open(href, "_blank", "noopener,noreferrer");
  };

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(url);
    } catch {
      const ta = document.createElement("textarea");
      ta.value = url;
      document.body.appendChild(ta);
      ta.select();
      document.execCommand("copy");
      ta.remove();
    }
    setCopied(true);
    window.setTimeout(() => setCopied(false), 2200);
  };

  const canNative = typeof navigator !== "undefined" && typeof navigator.share === "function";
  const native = () => {
    navigator.share({ title, url }).catch(() => {});
  };

  const btn =
    "inline-flex size-11 items-center justify-center rounded-full border border-white/15 bg-white/5 text-white/80 transition hover:border-[#FF6B00] hover:bg-[#FF6B00] hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FF6B00]";

  return (
    <div className={className}>
      <p className="mb-3 text-xs font-semibold uppercase tracking-[0.2em] text-white/50">{label.heading}</p>
      <div className="flex flex-wrap items-center gap-2.5">
        {canNative && (
          <button type="button" onClick={native} className={btn} aria-label={label.more} title={label.more}>
            <Share2 size={18} />
          </button>
        )}
        {links.map((l) => (
          <a
            key={l.key}
            href={l.href}
            target="_blank"
            rel="noopener noreferrer"
            onClick={(e) => open(e, l.href)}
            className={btn}
            aria-label={label.on(l.name)}
            title={label.on(l.name)}
          >
            {l.icon}
          </a>
        ))}
        <button type="button" onClick={copy} className={btn} aria-label={label.copy} title={label.copy}>
          {copied ? <Check size={18} /> : <Link2 size={18} />}
        </button>
        <span role="status" aria-live="polite" className="text-sm font-medium text-[#FF8A3D]">
          {copied ? label.copied : ""}
        </span>
      </div>
    </div>
  );
}
