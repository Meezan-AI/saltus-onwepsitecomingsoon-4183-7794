import { useState } from "react";
import { Link } from "wouter";
import {
  Phone,
  Mail,
  Globe,
  MessageCircle,
  Youtube,
  Facebook,
  Linkedin,
  FileText,
  CalendarDays,
  Download,
  Share2,
  Check,
  ArrowLeft,
} from "lucide-react";
import { Seo, SITE_URL } from "../components/seo";
import { BrandWordmark } from "../components/brand-wordmark";
import { useLang } from "../i18n";
import { PHONE_TEL, PHONE_DISPLAY, WHATSAPP_URL, YOUTUBE_URL } from "../lib/contact";

const CARD_URL = `${SITE_URL}/card`;
const VCF_URL = "/Basel-Obeidat-Saltus-ONE.vcf";
const PERSONAL_EMAIL = "basel.obeidat@gmail.com";
const LINKEDIN_URL = "https://www.linkedin.com/in/basel-obeidat-665b00307";
const FACEBOOK_URL = "https://www.facebook.com/share/1ESzXCW2kB/";
const CATALOG_URL = `${SITE_URL}/catalog/Saltus-ONE-Catalog-2026.pdf`;
const DX_URL = "https://dxforwardjo.com/";

const COPY = {
  en: {
    name: "Basel Mahasneh Obeidat",
    title: "Founder & CEO",
    save: "Save to contacts",
    saveHint: "Works on iPhone and Android — adds all details in one tap.",
    share: "Share",
    shared: "Link copied",
    phone: "Phone",
    whatsapp: "WhatsApp",
    email: "Email",
    website: "Website",
    social: "Follow Saltus ONE",
    resources: "Explore",
    catalog: "Catalog 2026 (PDF)",
    dx: "DX Forward Jordan 2027",
    shareText: "Basel Obeidat — Saltus ONE",
    metaTitle: "Basel Obeidat | Saltus ONE Digital Card",
    metaDesc:
      "Basel Mahasneh Obeidat, Founder & CEO of Saltus ONE. Call, WhatsApp, email, view the 2026 catalog or save the contact to your phone.",
  },
  ar: {
    name: "باسل المحاسنة عبيدات",
    title: "المؤسس والرئيس التنفيذي",
    save: "حفظ في جهات الاتصال",
    saveHint: "يعمل على iPhone وAndroid — يضيف كل البيانات بضغطة وحدة.",
    share: "مشاركة",
    shared: "تم نسخ الرابط",
    phone: "الهاتف",
    whatsapp: "واتساب",
    email: "البريد الإلكتروني",
    website: "الموقع",
    social: "تابع Saltus ONE",
    resources: "استكشف",
    catalog: "كتالوج 2026",
    dx: "مؤتمر DX Forward 2027",
    shareText: "باسل عبيدات — Saltus ONE",
    metaTitle: "باسل عبيدات | بطاقة Saltus ONE الرقمية",
    metaDesc:
      "باسل المحاسنة عبيدات، المؤسس والرئيس التنفيذي لشركة Saltus ONE. اتصل، راسل عبر واتساب أو البريد، تصفح كتالوج 2026 أو احفظ جهة الاتصال على هاتفك.",
  },
} as const;

export default function CardPage() {
  const { lang, dir, toggleLang } = useLang();
  const c = COPY[lang];
  const [copied, setCopied] = useState(false);

  async function handleShare() {
    const data = { title: "Saltus ONE", text: c.shareText, url: CARD_URL };
    if (typeof navigator !== "undefined" && navigator.share) {
      try {
        await navigator.share(data);
        return;
      } catch {
        /* cancelled — fall through to copy */
      }
    }
    try {
      await navigator.clipboard.writeText(CARD_URL);
    } catch {
      const input = document.createElement("input");
      input.value = CARD_URL;
      document.body.appendChild(input);
      input.select();
      document.execCommand("copy");
      input.remove();
    }
    setCopied(true);
    setTimeout(() => setCopied(false), 2500);
  }

  const rows = [
    { icon: Phone, label: c.phone, value: PHONE_DISPLAY, href: PHONE_TEL },
    { icon: MessageCircle, label: c.whatsapp, value: PHONE_DISPLAY, href: WHATSAPP_URL },
    { icon: Mail, label: c.email, value: PERSONAL_EMAIL, href: `mailto:${PERSONAL_EMAIL}` },
    { icon: Globe, label: c.website, value: "www.saltus-one.com", href: `${SITE_URL}/` },
  ];

  const links = [
    { icon: Linkedin, label: "LinkedIn", href: LINKEDIN_URL, hover: "hover:border-[#0A66C2]/70 hover:bg-[#0A66C2]/15" },
    { icon: Facebook, label: "Facebook", href: FACEBOOK_URL, hover: "hover:border-[#1877F2]/70 hover:bg-[#1877F2]/15" },
    { icon: Youtube, label: "YouTube", href: YOUTUBE_URL, hover: "hover:border-[#FF0000]/60 hover:bg-[#FF0000]/15" },
  ];

  const resources = [
    { icon: FileText, label: c.catalog, href: CATALOG_URL },
    { icon: CalendarDays, label: c.dx, href: DX_URL },
  ];

  return (
    <div className="relative flex min-h-[100svh] flex-col items-center overflow-hidden bg-[#060f1f] px-4 py-8 sm:py-14">
      <Seo
        custom={{ title: c.metaTitle, desc: c.metaDesc, keywords: "Basel Obeidat, Saltus ONE, digital business card" }}
        path="/card"
        noindex
      />

      <div aria-hidden className="pointer-events-none absolute inset-0">
        <div className="absolute -top-40 left-1/2 h-96 w-96 -translate-x-1/2 rounded-full bg-[#FF6B00]/20 blur-[120px]" />
        <div className="absolute bottom-0 left-1/4 h-80 w-80 rounded-full bg-[#1D4ED8]/25 blur-[130px]" />
      </div>

      <main className="relative w-full max-w-md">
        <div className="mb-3 flex justify-end">
          <button
            type="button"
            onClick={toggleLang}
            className="rounded-full border border-white/15 bg-white/5 px-3 py-1 text-xs font-semibold text-white/80 transition-colors hover:border-[#FF6B00]/60"
          >
            {lang === "en" ? "العربية" : "English"}
          </button>
        </div>

        <div className="overflow-hidden rounded-[28px] border border-white/12 bg-gradient-to-b from-[#0b1f3a] to-[#060f1f] shadow-[0_30px_80px_-30px_rgba(0,0,0,0.9)]">
          <div className="relative border-b border-white/10 bg-[#0b1f3a] px-6 pt-9 pb-7 text-center">
            <div aria-hidden className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-transparent via-[#FF6B00] to-transparent" />
            <img
              src="/images/basel-card.jpg"
              alt={COPY.en.name}
              width={112}
              height={112}
              className="mx-auto h-28 w-28 rounded-full border-[3px] border-[#FF6B00] object-cover shadow-[0_0_40px_rgba(255,107,0,0.35)]"
            />
            <h1 className="font-display mt-4 text-2xl font-bold text-white">{c.name}</h1>
            <p className="mt-1 text-sm font-semibold uppercase tracking-[0.16em] text-[#FF6B00]">{c.title}</p>
            <div className="mt-4 flex items-center justify-center gap-2">
              <img src="/images/logo-stacked.png" alt="" className="h-7 w-7 object-contain" />
              <BrandWordmark className="font-display text-lg font-bold" />
            </div>
          </div>

          <div className="px-6 pt-6">
            <a
              href={VCF_URL}
              download="Basel-Obeidat-Saltus-ONE.vcf"
              className="flex w-full items-center justify-center gap-3 rounded-2xl bg-gradient-to-r from-[#FF6B00] to-[#ff8c33] px-6 py-4 text-base font-bold text-[#0b1f3a] shadow-[0_18px_40px_-16px_rgba(255,107,0,0.85)] transition-all hover:brightness-110 active:scale-[0.98]"
            >
              <Download size={20} />
              {c.save}
            </a>
            <p className="mt-2 text-center text-[11px] text-white/45">{c.saveHint}</p>
          </div>

          <ul className="divide-y divide-white/8 px-6 py-2">
            {rows.map((r) => (
              <li key={r.label}>
                <a
                  href={r.href}
                  target={r.href.startsWith("http") ? "_blank" : undefined}
                  rel={r.href.startsWith("http") ? "noopener noreferrer" : undefined}
                  className="group -mx-2 flex items-center gap-4 rounded-2xl px-2 py-3.5 transition-colors hover:bg-white/5"
                >
                  <span className="flex h-11 w-11 flex-shrink-0 items-center justify-center rounded-xl border border-[#FF6B00]/30 bg-[#FF6B00]/10 text-[#FF6B00]">
                    <r.icon size={19} />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block text-[11px] font-semibold uppercase tracking-widest text-white/45">{r.label}</span>
                    <span dir="ltr" className={`mt-0.5 block truncate text-base font-medium text-white ${dir === "rtl" ? "text-right" : ""}`}>
                      {r.value}
                    </span>
                  </span>
                </a>
              </li>
            ))}
          </ul>

          <div className="px-6 pt-2">
            <p className="mb-2 text-[11px] font-semibold uppercase tracking-widest text-white/45">{c.social}</p>
            <div className="grid grid-cols-3 gap-3">
              {links.map((a) => (
                <a
                  key={a.label}
                  href={a.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={`flex min-h-[80px] flex-col items-center justify-center gap-2 rounded-2xl border border-white/12 bg-white/[0.04] px-2 py-3 text-center text-xs font-semibold text-white transition-all active:scale-95 ${a.hover}`}
                >
                  <a.icon size={20} className="text-[#FF6B00]" />
                  <span>{a.label}</span>
                </a>
              ))}
            </div>
          </div>

          <div className="px-6 pt-5">
            <p className="mb-2 text-[11px] font-semibold uppercase tracking-widest text-white/45">{c.resources}</p>
            <div className="space-y-3">
              {resources.map((r) => (
                <a
                  key={r.href}
                  href={r.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-3 rounded-2xl border border-white/12 bg-white/[0.04] px-4 py-3.5 text-sm font-semibold text-white transition-colors hover:border-[#FF6B00]/50 hover:bg-white/10"
                >
                  <r.icon size={18} className="text-[#FF6B00]" />
                  {r.label}
                </a>
              ))}
            </div>
          </div>

          <div className="px-6 pt-5 pb-7">
            <button
              type="button"
              onClick={handleShare}
              className="flex w-full items-center justify-center gap-2 rounded-2xl border border-white/15 bg-white/5 px-4 py-3.5 text-sm font-semibold text-white transition-colors hover:border-[#FF6B00]/50 hover:bg-white/10 active:scale-[0.98]"
            >
              {copied ? <Check size={17} className="text-[#25D366]" /> : <Share2 size={17} className="text-[#FF6B00]" />}
              {copied ? c.shared : c.share}
            </button>
          </div>
        </div>

        <div className="mt-6 text-center">
          <Link href="/" className="inline-flex items-center gap-2 text-sm text-[#B9C2D0] transition-colors hover:text-[#FF6B00]">
            <ArrowLeft size={15} className={dir === "rtl" ? "rotate-180" : undefined} />
            saltus-one.com
          </Link>
        </div>
      </main>
    </div>
  );
}
