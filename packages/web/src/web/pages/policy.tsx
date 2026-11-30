import { Link, Redirect, useParams } from "wouter";
import { ArrowLeft, ArrowRight, FileText } from "lucide-react";
import { Seo } from "../components/seo";
import { Nav } from "../components/nav";
import { Footer, POLICY_SLUGS } from "../components/footer";
import { useLang } from "../i18n";
import { PHONE_DISPLAY, PHONE_TEL, EMAIL, WHATSAPP_URL } from "../lib/contact";

/** Store policy placeholder. The official wording is supplied by Saltus ONE — nothing legal is invented here. */
export default function PolicyPage() {
  const { slug } = useParams<{ slug: string }>();
  const { t, dir } = useLang();
  const P = t.store.policies;
  const key = POLICY_SLUGS.find((s) => s === slug);
  if (!key) return <Redirect href="/marketplace" />;
  const title = P.items[key];

  return (
    <div className="min-h-[100svh] bg-[#0b1f3a]">
      <Seo path={`/policies/${key}`} noindex custom={{ title: `${title} | Saltus ONE`, desc: P.meta.desc }} />
      <Nav />
      <section className="pt-36 pb-24">
        <div className="mx-auto max-w-3xl px-6">
          <Link
            href="/marketplace"
            className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-[#FF6B00] hover:text-[#FF8A3D]"
          >
            {dir === "rtl" ? <ArrowRight size={14} /> : <ArrowLeft size={14} />}
            {P.backHome}
          </Link>
          <p className="mt-8 text-xs font-semibold uppercase tracking-widest text-[#FF6B00]">{P.title}</p>
          <h1 className="font-display mt-2 text-3xl font-extrabold text-white sm:text-4xl">{title}</h1>

          <div className="glass-card mt-8 rounded-2xl p-6">
            <div className="flex items-center gap-2 text-sm font-bold text-white">
              <FileText size={16} className="text-[#FF6B00]" />
              {P.placeholderTitle}
            </div>
            <p className="mt-3 text-sm leading-relaxed text-[#B9C2D0]">{P.placeholderText}</p>
            <div className="mt-5 flex flex-wrap gap-2 text-xs font-semibold">
              <a href={WHATSAPP_URL} target="_blank" rel="noopener noreferrer" className="rounded-full bg-[#25D366] px-4 py-2 text-white">
                {t.store.labels.whatsapp}
              </a>
              <a href={PHONE_TEL} dir="ltr" className="rounded-full border border-white/20 px-4 py-2 text-white">
                {PHONE_DISPLAY}
              </a>
              <a href={`mailto:${EMAIL}`} dir="ltr" className="rounded-full border border-white/20 px-4 py-2 text-white">
                {EMAIL}
              </a>
            </div>
          </div>
        </div>
      </section>
      <Footer />
    </div>
  );
}
