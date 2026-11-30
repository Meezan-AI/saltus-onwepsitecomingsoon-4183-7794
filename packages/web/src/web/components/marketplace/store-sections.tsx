import { Link } from "wouter";
import {
  ArrowRight,
  CalendarCheck,
  CheckCircle2,
  Download,
  Globe2,
  Handshake,
  Mail,
  MapPin,
  MessageCircle,
  PackageCheck,
  Palette,
  Phone,
  Ticket,
} from "lucide-react";
import { useLang } from "../../i18n";
import { EMAIL, PHONE_DISPLAY, PHONE_TEL, WHATSAPP_URL } from "../../lib/contact";
import { ProductCard } from "./product-card";

export const CATALOG_URL = "/catalog/Saltus-ONE-Catalog-2026.pdf";

/** Site-owned artwork used when a category has no uploaded image and no product photo yet. */
const CATEGORY_FALLBACK_IMAGE: Record<string, string> = {
  "conference-equipment": "/images/exhibition-booth.png",
  printing: "/images/smart-printing.png",
  gifts: "/images/crop-gifts.png",
  "flags-apparel": "/images/crop-flags.png",
  "event-services": "/images/conference-hall.png",
};

type CategoryCard = {
  id: number;
  slug: string;
  nameEn: string;
  nameAr: string;
  descriptionEn: string | null;
  descriptionAr: string | null;
  imageUrl: string | null;
  productCount: number;
};

const sectionTitle = "font-display text-2xl font-extrabold text-white sm:text-3xl";

function SectionHead({ title, desc, action }: { title: string; desc?: string; action?: React.ReactNode }) {
  return (
    <div className="mb-8 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
      <div>
        <h2 className={sectionTitle}>{title}</h2>
        {desc && <p className="mt-2 max-w-2xl text-sm leading-relaxed text-[#B9C2D0] sm:text-base">{desc}</p>}
      </div>
      {action}
    </div>
  );
}

export function StoreHero({ hasSlides }: { hasSlides: boolean }) {
  const { t } = useLang();
  const h = t.store.home;
  return (
    <section className={`relative overflow-hidden bg-[#060f1f] ${hasSlides ? "pt-32 pb-10 sm:pt-36" : "pt-36 pb-16 sm:pt-40"}`}>
      <div className="absolute inset-0">
        <img src="/images/hero-bg.png" alt="" className="h-full w-full object-cover opacity-25" />
        <div className="absolute inset-0 bg-gradient-to-b from-[#060f1f]/70 to-[#060f1f]" />
      </div>
      <div className="relative mx-auto max-w-4xl px-5 text-center sm:px-6">
        <span className="text-xs font-semibold uppercase tracking-[0.25em] text-[#FF6B00]">{h.eyebrow}</span>
        <h1 className="font-display mt-4 text-3xl font-extrabold leading-tight text-white sm:text-5xl">{h.heroTitle}</h1>
        <p className="mx-auto mt-5 max-w-2xl text-base leading-relaxed text-[#B9C2D0] sm:text-lg">{h.heroText}</p>
        <div className="mt-8 flex flex-col items-stretch justify-center gap-3 sm:flex-row sm:items-center">
          <a
            href="#products"
            className="inline-flex items-center justify-center rounded-full bg-[#FF6B00] px-7 py-3.5 text-sm font-semibold text-white transition-colors hover:bg-[#FF8A3D]"
          >
            {h.shopProducts}
          </a>
          <Link
            href="/marketplace/plan"
            className="inline-flex items-center justify-center rounded-full border border-white/25 bg-white/5 px-7 py-3.5 text-sm font-semibold text-white transition-colors hover:border-[#FF6B00]"
          >
            {h.planEvent}
          </Link>
          <Link
            href="/marketplace/quote"
            className="inline-flex items-center justify-center rounded-full border border-white/25 bg-white/5 px-7 py-3.5 text-sm font-semibold text-white transition-colors hover:border-[#FF6B00]"
          >
            {h.requestQuote}
          </Link>
        </div>
      </div>
    </section>
  );
}

export function CategoriesSection({
  categories,
  onSelect,
}: {
  categories: CategoryCard[];
  onSelect: (slug: string) => void;
}) {
  const { lang, t } = useLang();
  const h = t.store.home.categories;
  if (!categories.length) return null;
  return (
    <section className="bg-[#0b1f3a] py-14 sm:py-16" id="categories">
      <div className="mx-auto max-w-7xl px-5 sm:px-6">
        <SectionHead title={h.title} desc={h.desc} />
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {categories.map((c) => {
            const name = lang === "ar" ? c.nameAr : c.nameEn;
            const desc = lang === "ar" ? c.descriptionAr : c.descriptionEn;
            const img = c.imageUrl ?? CATEGORY_FALLBACK_IMAGE[c.slug] ?? null;
            return (
              <div key={c.id} className="glass-card flex flex-col overflow-hidden rounded-2xl">
                <div className="relative aspect-[16/9] w-full overflow-hidden bg-[#142B4D]">
                  {img && <img src={img} alt={name} loading="lazy" className="h-full w-full object-cover" />}
                  <div className="absolute inset-0 bg-gradient-to-t from-[#0b1f3a]/70 to-transparent" />
                </div>
                <div className="flex flex-1 flex-col p-5">
                  <h3 className="font-display text-lg font-bold text-white">{name}</h3>
                  {desc && <p className="mt-1.5 flex-1 text-sm leading-relaxed text-[#B9C2D0]">{desc}</p>}
                  <p className="mt-3 text-xs text-white/50">{h.products.replace("{count}", String(c.productCount))}</p>
                  <div className="mt-4 flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={() => onSelect(c.slug)}
                      className="inline-flex items-center gap-1.5 rounded-full bg-[#FF6B00] px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#FF8A3D]"
                    >
                      {h.viewProducts}
                      <ArrowRight size={13} className="rtl:rotate-180" />
                    </button>
                    <Link
                      href={`/marketplace/quote?category=${c.slug}`}
                      className="inline-flex items-center rounded-full border border-white/20 px-4 py-2 text-xs font-semibold text-white transition-colors hover:border-[#FF6B00]"
                    >
                      {h.quote}
                    </Link>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

type Card = Parameters<typeof ProductCard>[0]["product"] & { id: number };

export function FeaturedProductsSection({ products, onViewAll }: { products: Card[]; onViewAll: () => void }) {
  const { t } = useLang();
  const h = t.store.home.featured;
  if (!products.length) return null;
  return (
    <section className="bg-[#0b1f3a] pb-14 sm:pb-16">
      <div className="mx-auto max-w-7xl px-5 sm:px-6">
        <SectionHead
          title={h.title}
          desc={h.desc}
          action={
            <button
              type="button"
              onClick={onViewAll}
              className="inline-flex items-center gap-1.5 self-start text-sm font-semibold text-[#FF6B00] hover:text-[#FF8A3D] sm:self-auto"
            >
              {h.viewAll}
              <ArrowRight size={14} className="rtl:rotate-180" />
            </button>
          }
        />
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {products.map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </div>
      </div>
    </section>
  );
}

export function PlannerCtaSection() {
  const { t } = useLang();
  return (
    <section className="bg-[#0b1f3a] pb-14 sm:pb-16">
      <div className="mx-auto max-w-7xl px-5 sm:px-6">
        <div className="glass-card flex flex-col gap-5 rounded-2xl border border-[#FF6B00]/40 p-5 sm:flex-row sm:items-center sm:justify-between sm:p-6">
          <div className="flex items-start gap-4">
            <span className="flex size-12 shrink-0 items-center justify-center rounded-xl bg-[#FF6B00]/15 text-[#FF6B00]">
              <CalendarCheck size={24} />
            </span>
            <div>
              <span className="text-xs font-semibold uppercase tracking-[0.2em] text-[#FF6B00]">
                {t.eventPlanner.cta.eyebrow}
              </span>
              <h2 className="font-display mt-1 text-xl font-extrabold text-white">{t.eventPlanner.cta.title}</h2>
              <p className="mt-1 max-w-xl text-sm leading-relaxed text-[#B9C2D0]">{t.eventPlanner.cta.desc}</p>
            </div>
          </div>
          <Link
            href="/marketplace/plan"
            className="inline-flex shrink-0 items-center justify-center rounded-full bg-[#FF6B00] px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#FF8A3D]"
          >
            {t.store.home.planEvent}
          </Link>
        </div>
      </div>
    </section>
  );
}

export function ServicesSection({ products, category }: { products: Card[]; category?: CategoryCard }) {
  const { lang, t } = useLang();
  const h = t.store.home.services;
  return (
    <section className="bg-[#0b1f3a] pb-14 sm:pb-16">
      <div className="mx-auto max-w-7xl px-5 sm:px-6">
        <SectionHead title={h.title} desc={h.desc} />
        {products.length > 0 ? (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {products.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        ) : (
          <div className="glass-card flex flex-col gap-4 rounded-2xl p-6 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-start gap-4">
              <span className="flex size-12 shrink-0 items-center justify-center rounded-xl bg-[#FF6B00]/15 text-[#FF6B00]">
                <Ticket size={24} />
              </span>
              <div>
                <h3 className="font-display text-lg font-bold text-white">
                  {category ? (lang === "ar" ? category.nameAr : category.nameEn) : t.store.home.services.title}
                </h3>
                <p className="mt-1 max-w-2xl text-sm leading-relaxed text-[#B9C2D0]">
                  {h.emptyNote}
                </p>
              </div>
            </div>
            <div className="flex shrink-0 flex-wrap gap-2">
              <Link
                href="/marketplace/plan"
                className="inline-flex items-center rounded-full bg-[#FF6B00] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#FF8A3D]"
              >
                {t.store.home.planEvent}
              </Link>
              <Link
                href="/marketplace/quote?category=event-services"
                className="inline-flex items-center rounded-full border border-white/20 px-5 py-2.5 text-sm font-semibold text-white hover:border-[#FF6B00]"
              >
                {t.store.labels.requestQuote}
              </Link>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}

export function WhySection() {
  const { t } = useLang();
  const h = t.store.home.why;
  const icons = [Handshake, Palette, Ticket, Globe2];
  return (
    <section className="bg-[#081a31] py-14 sm:py-16">
      <div className="mx-auto max-w-7xl px-5 sm:px-6">
        <SectionHead title={h.title} />
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {h.items.map((it, i) => {
            const Icon = icons[i % icons.length];
            return (
              <div key={it.title} className="glass-card rounded-2xl p-5">
                <span className="flex size-11 items-center justify-center rounded-xl bg-[#FF6B00]/15 text-[#FF6B00]">
                  <Icon size={22} />
                </span>
                <h3 className="font-display mt-4 text-base font-bold text-white">{it.title}</h3>
                <p className="mt-1.5 text-sm leading-relaxed text-[#B9C2D0]">{it.desc}</p>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

export function HowSection() {
  const { t } = useLang();
  const h = t.store.home.how;
  return (
    <section className="bg-[#0b1f3a] py-14 sm:py-16">
      <div className="mx-auto max-w-7xl px-5 sm:px-6">
        <SectionHead title={h.title} />
        <ol className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {h.items.map((it, i) => (
            <li key={it.title} className="relative rounded-2xl border border-white/10 bg-white/[0.03] p-5">
              <span className="font-display flex size-9 items-center justify-center rounded-full bg-[#FF6B00] text-sm font-extrabold text-white">
                {i + 1}
              </span>
              <h3 className="font-display mt-4 text-base font-bold text-white">{it.title}</h3>
              <p className="mt-1.5 text-sm leading-relaxed text-[#B9C2D0]">{it.desc}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

export function TrustSection() {
  const { t } = useLang();
  const h = t.store.home.trust;
  const rows = [
    { Icon: Phone, label: PHONE_DISPLAY, href: PHONE_TEL, dirLtr: true },
    { Icon: Mail, label: EMAIL, href: `mailto:${EMAIL}`, dirLtr: true },
    { Icon: MessageCircle, label: t.store.labels.whatsapp, href: WHATSAPP_URL, dirLtr: false },
    { Icon: MapPin, label: h.location, href: undefined, dirLtr: false },
  ];
  return (
    <section className="bg-[#081a31] py-14 sm:py-16">
      <div className="mx-auto grid max-w-7xl gap-8 px-5 sm:px-6 lg:grid-cols-2 lg:items-center">
        <div>
          <h2 className={sectionTitle}>{h.title}</h2>
          <p className="mt-3 max-w-xl text-sm leading-relaxed text-[#B9C2D0] sm:text-base">{h.desc}</p>
          <p className="mt-4 flex items-center gap-2 text-sm font-medium text-white">
            <CheckCircle2 size={16} className="text-[#FF6B00]" />
            {t.store.labels.handledBySaltus}
          </p>
        </div>
        <ul className="grid gap-3 sm:grid-cols-2">
          {rows.map(({ Icon, label, href, dirLtr }) => {
            const inner = (
              <>
                <span className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-[#FF6B00]/15 text-[#FF6B00]">
                  <Icon size={18} />
                </span>
                <span className="text-sm font-medium text-white" dir={dirLtr ? "ltr" : undefined}>
                  {label}
                </span>
              </>
            );
            return (
              <li key={label}>
                {href ? (
                  <a
                    href={href}
                    target={href.startsWith("http") ? "_blank" : undefined}
                    rel="noopener noreferrer"
                    className="glass-card flex items-center gap-3 rounded-xl p-3.5 transition-colors hover:border-[#FF6B00]/60"
                  >
                    {inner}
                  </a>
                ) : (
                  <div className="glass-card flex items-center gap-3 rounded-xl p-3.5">{inner}</div>
                )}
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}

export function CatalogCtaSection() {
  const { t } = useLang();
  const h = t.store.home.catalog;
  return (
    <section className="bg-[#0b1f3a] py-12">
      <div className="mx-auto max-w-7xl px-5 sm:px-6">
        <div className="glass-card flex flex-col gap-5 rounded-2xl p-6 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-start gap-4">
            <span className="flex size-12 shrink-0 items-center justify-center rounded-xl bg-[#FF6B00]/15 text-[#FF6B00]">
              <PackageCheck size={24} />
            </span>
            <div>
              <h2 className="font-display text-xl font-extrabold text-white">{h.title}</h2>
              <p className="mt-1 max-w-xl text-sm leading-relaxed text-[#B9C2D0]">{h.desc}</p>
            </div>
          </div>
          <a
            href={CATALOG_URL}
            download
            className="inline-flex shrink-0 items-center justify-center gap-2 rounded-full bg-[#FF6B00] px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#FF8A3D]"
          >
            <Download size={16} />
            {t.store.labels.downloadCatalog}
          </a>
        </div>
      </div>
    </section>
  );
}

export function WhatsAppCtaSection() {
  const { t } = useLang();
  const h = t.store.home.whatsapp;
  return (
    <section className="bg-[#081a31] py-12">
      <div className="mx-auto max-w-3xl px-5 text-center sm:px-6">
        <h2 className={sectionTitle}>{h.title}</h2>
        <p className="mt-3 text-sm leading-relaxed text-[#B9C2D0] sm:text-base">{h.desc}</p>
        <div className="mt-6 flex flex-col justify-center gap-3 sm:flex-row">
          <a
            href={WHATSAPP_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center justify-center gap-2 rounded-full bg-[#25D366] px-7 py-3.5 text-sm font-semibold text-[#06231a] transition-opacity hover:opacity-90"
          >
            <MessageCircle size={18} />
            {t.store.labels.whatsapp}
          </a>
          <Link
            href="/marketplace/quote"
            className="inline-flex items-center justify-center rounded-full border border-white/25 px-7 py-3.5 text-sm font-semibold text-white transition-colors hover:border-[#FF6B00]"
          >
            {t.store.labels.requestQuote}
          </Link>
        </div>
      </div>
    </section>
  );
}
