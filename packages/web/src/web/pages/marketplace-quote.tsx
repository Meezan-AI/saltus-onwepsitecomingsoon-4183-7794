import { useMemo, useRef, useState } from "react";
import { Link, useSearch } from "wouter";
import { CheckCircle2, Loader2, MessageCircle, Paperclip, X } from "lucide-react";
import { Seo } from "../components/seo";
import { Nav } from "../components/nav";
import { Footer } from "../components/footer";
import { useLang } from "../i18n";
import { useCategories, useProduct, useProducts } from "../queries/catalog";
import {
  QUOTE_FILE_ACCEPT,
  QUOTE_FILE_MAX_BYTES,
  QUOTE_FILE_MAX_COUNT,
  uploadQuoteFile,
  useCreateQuoteRequest,
} from "../queries/quote-requests";
import { PHONE_E164 } from "../lib/contact";

const fieldClass =
  "w-full rounded-xl border border-white/15 bg-white/[0.04] px-4 py-3 text-sm text-white placeholder:text-white/30 outline-none transition-colors focus:border-[#FF6B00] focus:bg-white/[0.07]";
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function Field({ label, required, children }: { label: string; required?: boolean; children: React.ReactNode }) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-xs font-semibold text-white/70">
        {label}
        {required && <span className="text-[#FF6B00]"> *</span>}
      </span>
      {children}
    </label>
  );
}

export default function MarketplaceQuotePage() {
  const { t, lang } = useLang();
  const q = t.store.quote;
  const search = useSearch();
  const params = useMemo(() => new URLSearchParams(search), [search]);
  const productSlug = params.get("product") || undefined;
  const categorySlug = params.get("category") || undefined;

  const linked = useProduct(productSlug);
  const categories = useCategories();
  const products = useProducts({ pageSize: 60 });
  const create = useCreateQuoteRequest();

  const linkedName = linked.data ? (lang === "ar" ? linked.data.nameAr : linked.data.nameEn) : undefined;
  const category = categories.data?.find((c) => c.slug === categorySlug);
  const categoryName = category ? (lang === "ar" ? category.nameAr : category.nameEn) : undefined;

  const [form, setForm] = useState({
    name: "",
    company: "",
    email: "",
    phone: "",
    whatsapp: "",
    productId: "",
    subject: "",
    quantity: "",
    eventDate: "",
    deliveryLocation: "",
    requiredBy: "",
    customizationDetails: "",
    notes: "",
    preferredLang: lang as "en" | "ar",
    consent: false,
    website: "",
  });
  const [files, setFiles] = useState<File[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState<"idle" | "uploading" | "sending">("idle");
  const [result, setResult] = useState<string | null>(null);
  const fileInput = useRef<HTMLInputElement>(null);
  const set = <K extends keyof typeof form>(k: K, v: (typeof form)[K]) => setForm((f) => ({ ...f, [k]: v }));

  // Prefill from ?product= / ?category= once the names have loaded, never over the visitor's own typing.
  const prefill = linkedName ?? categoryName ?? "";
  const subject = form.subject || prefill;
  const productId = form.productId || (linked.data ? String(linked.data.id) : "");

  function addFiles(list: FileList | null) {
    if (!list) return;
    const next = [...files];
    for (const f of Array.from(list)) {
      if (f.size > QUOTE_FILE_MAX_BYTES || next.length >= QUOTE_FILE_MAX_COUNT) {
        setError(q.errors.file);
        continue;
      }
      next.push(f);
    }
    setFiles(next);
    if (fileInput.current) fileInput.current.value = "";
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    if (!form.name.trim() || !form.phone.trim() || !subject.trim()) return setError(q.errors.required);
    if (!EMAIL_RE.test(form.email.trim())) return setError(q.errors.email);
    if (!form.consent) return setError(q.errors.consent);
    try {
      let fileKeys: string[] = [];
      if (files.length) {
        setBusy("uploading");
        fileKeys = await Promise.all(files.map(uploadQuoteFile));
      }
      setBusy("sending");
      const res = await create.mutateAsync({
        name: form.name,
        company: form.company,
        email: form.email,
        phone: form.phone,
        whatsapp: form.whatsapp,
        productId: productId ? Number(productId) : undefined,
        subject,
        quantity: form.quantity,
        eventDate: form.eventDate,
        deliveryLocation: form.deliveryLocation,
        requiredBy: form.requiredBy,
        customizationDetails: form.customizationDetails,
        notes: form.notes,
        fileKeys,
        preferredLang: form.preferredLang,
        consent: form.consent,
        website: form.website,
      });
      setResult(res.requestNumber);
    } catch {
      setError(files.length ? q.errors.file : q.errors.generic);
    } finally {
      setBusy("idle");
    }
  }

  const waHref = `https://wa.me/${PHONE_E164.replace("+", "")}?text=${encodeURIComponent(
    q.waIntro.replace("{number}", result ?? ""),
  )}`;

  return (
    <div className="min-h-[100svh] bg-[#0b1f3a]">
      <Seo path="/marketplace/quote" custom={q.meta} />
      <Nav />
      <section className="pt-36 pb-24">
        <div className="mx-auto max-w-3xl px-5 sm:px-6">
          <span className="block text-xs font-semibold uppercase tracking-[0.25em] text-[#FF6B00]">{q.eyebrow}</span>
          <h1 className="font-display mt-3 text-3xl font-extrabold text-white sm:text-4xl">{q.title}</h1>
          <p className="mt-2 text-sm text-[#B9C2D0]">{q.desc}</p>

          {result ? (
            <div className="glass-card mt-8 rounded-2xl p-8 text-center" role="status">
              <CheckCircle2 size={44} className="mx-auto text-emerald-400" />
              <h2 className="font-display mt-4 text-2xl font-bold text-white">{q.successTitle}</h2>
              <p className="mx-auto mt-3 max-w-xl text-sm leading-relaxed text-[#B9C2D0]">{q.successText}</p>
              {result !== "QR-00000" && (
                <div className="mx-auto mt-6 inline-block rounded-xl border border-[#FF6B00]/40 bg-[#FF6B00]/10 px-6 py-3">
                  <p className="text-xs font-semibold uppercase tracking-wide text-[#FF8A3D]">{q.requestNumber}</p>
                  <p className="mt-1 font-mono text-xl font-bold text-white" dir="ltr">
                    {result}
                  </p>
                </div>
              )}
              <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
                <a
                  href={waHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 rounded-full bg-[#25D366] px-6 py-3 text-sm font-semibold text-[#06210f] hover:brightness-110"
                >
                  <MessageCircle size={16} /> {q.sendWhatsapp}
                </a>
                <Link
                  href="/marketplace"
                  className="inline-flex items-center rounded-full border border-white/20 px-6 py-3 text-sm font-semibold text-white hover:border-[#FF6B00]"
                >
                  {q.backToMarketplace}
                </Link>
              </div>
            </div>
          ) : (
            <form onSubmit={submit} className="mt-8 space-y-8" noValidate>
              <fieldset className="glass-card space-y-4 rounded-2xl p-5 sm:p-6">
                <legend className="px-1 text-sm font-bold text-white">{q.sections.contact}</legend>
                <div className="grid gap-4 sm:grid-cols-2">
                  <Field label={q.fields.name} required>
                    <input className={fieldClass} value={form.name} onChange={(e) => set("name", e.target.value)} autoComplete="name" maxLength={120} />
                  </Field>
                  <Field label={q.fields.company}>
                    <input className={fieldClass} value={form.company} onChange={(e) => set("company", e.target.value)} autoComplete="organization" maxLength={160} />
                  </Field>
                  <Field label={q.fields.email} required>
                    <input type="email" dir="ltr" className={fieldClass} value={form.email} onChange={(e) => set("email", e.target.value)} autoComplete="email" maxLength={160} />
                  </Field>
                  <Field label={q.fields.phone} required>
                    <input type="tel" dir="ltr" className={fieldClass} value={form.phone} onChange={(e) => set("phone", e.target.value)} autoComplete="tel" maxLength={40} />
                  </Field>
                  <Field label={q.fields.whatsapp}>
                    <input type="tel" dir="ltr" className={fieldClass} value={form.whatsapp} onChange={(e) => set("whatsapp", e.target.value)} maxLength={40} />
                  </Field>
                  <Field label={q.fields.language}>
                    <select className={`${fieldClass} [&>option]:bg-[#0b1f3a]`} value={form.preferredLang} onChange={(e) => set("preferredLang", e.target.value as "en" | "ar")}>
                      <option value="en">{q.fields.langEn}</option>
                      <option value="ar">{q.fields.langAr}</option>
                    </select>
                  </Field>
                </div>
              </fieldset>

              <fieldset className="glass-card space-y-4 rounded-2xl p-5 sm:p-6">
                <legend className="px-1 text-sm font-bold text-white">{q.sections.request}</legend>
                <Field label={q.fields.product}>
                  <select
                    className={`${fieldClass} [&>option]:bg-[#0b1f3a]`}
                    value={productId}
                    onChange={(e) => {
                      const id = e.target.value;
                      const p = products.data?.items.find((x) => String(x.id) === id);
                      setForm((f) => ({ ...f, productId: id, subject: p ? (lang === "ar" ? p.nameAr : p.nameEn) : f.subject }));
                    }}
                  >
                    <option value="">{q.fields.noProduct}</option>
                    {products.data?.items.map((p) => (
                      <option key={p.id} value={p.id}>
                        {lang === "ar" ? p.nameAr : p.nameEn}
                      </option>
                    ))}
                  </select>
                </Field>
                <Field label={q.fields.subject} required>
                  <input className={fieldClass} value={subject} onChange={(e) => set("subject", e.target.value)} placeholder={q.fields.subjectPlaceholder} maxLength={300} />
                </Field>
                <div className="grid gap-4 sm:grid-cols-2">
                  <Field label={q.fields.quantity}>
                    <input className={fieldClass} value={form.quantity} onChange={(e) => set("quantity", e.target.value)} maxLength={80} />
                  </Field>
                  <Field label={q.fields.location}>
                    <input className={fieldClass} value={form.deliveryLocation} onChange={(e) => set("deliveryLocation", e.target.value)} maxLength={300} />
                  </Field>
                  <Field label={q.fields.eventDate}>
                    <input type="date" dir="ltr" className={fieldClass} value={form.eventDate} onChange={(e) => set("eventDate", e.target.value)} />
                  </Field>
                  <Field label={q.fields.requiredBy}>
                    <input type="date" dir="ltr" className={fieldClass} value={form.requiredBy} onChange={(e) => set("requiredBy", e.target.value)} />
                  </Field>
                </div>
                <Field label={q.fields.customization}>
                  <textarea rows={4} className={fieldClass} value={form.customizationDetails} onChange={(e) => set("customizationDetails", e.target.value)} placeholder={q.fields.customizationPlaceholder} maxLength={4000} />
                </Field>
              </fieldset>

              <fieldset className="glass-card space-y-4 rounded-2xl p-5 sm:p-6">
                <legend className="px-1 text-sm font-bold text-white">{q.sections.extra}</legend>
                <div>
                  <span className="mb-1.5 block text-xs font-semibold text-white/70">{q.fields.files}</span>
                  <input ref={fileInput} type="file" multiple accept={QUOTE_FILE_ACCEPT} className="hidden" onChange={(e) => addFiles(e.target.files)} />
                  <button
                    type="button"
                    onClick={() => fileInput.current?.click()}
                    disabled={files.length >= QUOTE_FILE_MAX_COUNT}
                    className="inline-flex items-center gap-2 rounded-xl border border-dashed border-white/25 px-4 py-3 text-sm text-white/80 hover:border-[#FF6B00] disabled:opacity-50"
                  >
                    <Paperclip size={16} /> {q.fields.files}
                  </button>
                  <p className="mt-1.5 text-xs text-white/40">{q.fields.filesHint}</p>
                  {files.length > 0 && (
                    <ul className="mt-3 space-y-1.5">
                      {files.map((f, i) => (
                        <li key={`${f.name}-${i}`} className="flex items-center justify-between rounded-lg bg-white/[0.04] px-3 py-2 text-xs text-white/80">
                          <span className="truncate" dir="ltr">{f.name}</span>
                          <button type="button" aria-label="Remove file" onClick={() => setFiles(files.filter((_, j) => j !== i))} className="ml-3 text-white/50 hover:text-white">
                            <X size={14} />
                          </button>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
                <Field label={q.fields.notes}>
                  <textarea rows={3} className={fieldClass} value={form.notes} onChange={(e) => set("notes", e.target.value)} maxLength={4000} />
                </Field>
                {/* Honeypot: hidden from people, irresistible to bots. */}
                <div aria-hidden="true" className="absolute -left-[9999px] h-0 w-0 overflow-hidden">
                  <input tabIndex={-1} autoComplete="off" value={form.website} onChange={(e) => set("website", e.target.value)} name="website" />
                </div>
                <label className="flex items-start gap-3 text-sm text-white/80">
                  <input type="checkbox" checked={form.consent} onChange={(e) => set("consent", e.target.checked)} className="mt-1 size-4 accent-[#FF6B00]" />
                  <span>
                    {q.fields.consent} <span className="text-[#FF6B00]">*</span>
                  </span>
                </label>
              </fieldset>

              {error && (
                <p role="alert" className="rounded-xl border border-red-400/40 bg-red-500/10 px-4 py-3 text-sm text-red-200">
                  {error}
                </p>
              )}
              <div className="flex items-center gap-4">
                <button
                  type="submit"
                  disabled={busy !== "idle"}
                  className="inline-flex items-center gap-2 rounded-full bg-[#FF6B00] px-8 py-3.5 text-sm font-semibold text-white transition-colors hover:bg-[#FF8A3D] disabled:opacity-60"
                >
                  {busy !== "idle" && <Loader2 size={16} className="animate-spin" />}
                  {busy === "uploading" ? q.uploading : busy === "sending" ? q.submitting : q.submit}
                </button>
                <span className="text-xs text-white/40">* {q.required}</span>
              </div>
            </form>
          )}
        </div>
      </section>
      <Footer />
    </div>
  );
}
