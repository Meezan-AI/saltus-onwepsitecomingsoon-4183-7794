import { useState } from "react";
import { Link, useParams, useLocation, useSearch } from "wouter";
import { ArrowLeft, ArrowRight, Check, ImageOff, Loader2, Minus, Plus, FileText, MessageCircle, Phone, Mail, Play } from "lucide-react";
import { Seo, SITE_URL } from "../components/seo";
import { Nav } from "../components/nav";
import { Footer } from "../components/footer";
import { useProduct } from "../queries/catalog";
import { useSession } from "../queries/account";
import { useAddToCart } from "../queries/cart";
import { formatPriceCents } from "../lib/money";
import { useLang } from "../i18n";
import { ProductCard } from "../components/marketplace/product-card";
import { PHONE_DISPLAY, PHONE_TEL, EMAIL, WHATSAPP_URL } from "../lib/contact";

export default function MarketplaceProductPage() {
  const { slug } = useParams<{ slug: string }>();
  const { t, lang, dir } = useLang();
  const [, navigate] = useLocation();
  const search = useSearch();
  const preview = new URLSearchParams(search).get("preview") === "1";
  const query = useProduct(slug, preview);
  const [activeImage, setActiveImage] = useState(0);
  const [selectedVariantId, setSelectedVariantId] = useState<number | null>(null);
  const [qty, setQty] = useState(1);
  const [justAdded, setJustAdded] = useState(false);

  const { data: session } = useSession();
  const addToCart = useAddToCart();

  if (query.isLoading) {
    return (
      <div className="min-h-[100svh] bg-[#0b1f3a]">
        <Nav />
        <div className="flex min-h-[60vh] items-center justify-center pt-32">
          <Loader2 size={32} className="animate-spin text-[#FF6B00]" />
        </div>
        <Footer />
      </div>
    );
  }

  if (query.isError || !query.data) {
    return (
      <div className="min-h-[100svh] bg-[#0b1f3a]">
        <Nav />
        <div className="mx-auto max-w-2xl px-6 pt-48 pb-24 text-center">
          <h1 className="font-display text-3xl font-extrabold text-white">{t.marketplace.product.notFoundTitle}</h1>
          <p className="mt-4 text-[#B9C2D0]">{t.marketplace.product.notFoundDesc}</p>
          <Link
            href="/marketplace"
            className="mt-8 inline-flex items-center gap-2 rounded-full bg-[#FF6B00] px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#FF8A3D]"
          >
            {dir === "rtl" ? <ArrowRight size={16} /> : <ArrowLeft size={16} />}
            {t.marketplace.product.backToMarketplace}
          </Link>
        </div>
        <Footer />
      </div>
    );
  }

  const product = query.data;
  const name = lang === "ar" ? product.nameAr : product.nameEn;
  const description = lang === "ar" ? product.descriptionAr : product.descriptionEn;
  const images = product.images;
  const minVariantPrice = product.variants.length
    ? Math.min(...product.variants.map((v) => v.salePriceCents))
    : null;
  const minListPrice = product.variants.length ? Math.min(...product.variants.map((v) => v.priceCents)) : null;
  const discountPercent = product.discountPercent ?? 0;
  const currency = product.variants[0]?.currency ?? "JOD";
  const activeVariantId = selectedVariantId ?? product.variants[0]?.id ?? null;
  const activeVariant = product.variants.find((v) => v.id === activeVariantId) ?? null;

  const redirectTarget = `/marketplace/product/${product.slug}`;
  const loginHref = `/account/login?redirect=${encodeURIComponent(redirectTarget)}`;
  const rfqHref = `/marketplace/quote?product=${encodeURIComponent(product.slug)}`;
  const L = t.store.labels;
  const P = t.store.product;
  const isRental = product.fulfillmentType === "pickup_rental";
  const quoteLabel = isRental ? L.requestRentalQuote : L.requestQuote;
  const unavailable = product.stockStatus === "coming_soon" || product.stockStatus === "out_of_stock";
  const canBuyDirect = product.allowDirectPurchase && !unavailable;
  const showQuote = product.allowRfq || (product.allowDirectPurchase && unavailable) || (!product.allowDirectPurchase && !product.allowRfq);
  const pick = (en?: string | null, ar?: string | null) => ((lang === "ar" ? ar || en : en || ar) ?? "").trim();
  const shortDesc = pick(product.shortDescEn, product.shortDescAr);
  const waHref = `${WHATSAPP_URL}?text=${encodeURIComponent(P.whatsappInquiry.replace("{name}", name))}`;
  const startingPrice = product.startingPriceCents ?? minListPrice;
  const detailRows: { label: string; value: string }[] = [
    { label: P.stock, value: product.stockStatus ? (P.stockStatus as Record<string, string>)[product.stockStatus] ?? "" : "" },
    { label: P.moq, value: product.moq ? String(product.moq) : "" },
    { label: P.productionTime, value: pick(product.productionTimeEn, product.productionTimeAr) },
    { label: P.deliveryTime, value: pick(product.deliveryTimeEn, product.deliveryTimeAr) },
    { label: P.customization, value: product.isCustomizable ? P.customizable : "" },
    { label: P.dimensions, value: product.dimensions ?? "" },
    { label: P.weight, value: product.weight ?? "" },
    { label: P.material, value: pick(product.materialEn, product.materialAr) },
    { label: P.colors, value: pick(product.colorsEn, product.colorsAr) },
    { label: P.sizes, value: pick(product.sizesEn, product.sizesAr) },
  ].filter((r) => r.value);
  const seoTitle = pick(product.seoTitleEn, product.seoTitleAr) || `${name} | Saltus ONE Marketplace`;
  const seoDesc = pick(product.seoDescEn, product.seoDescAr) || (shortDesc || description || t.marketplace.desc);

  async function handleAddToCart() {
    if (!activeVariantId) return;
    setJustAdded(false);
    try {
      await addToCart.mutateAsync({ productId: product.id, variantId: activeVariantId, qty });
      setJustAdded(true);
    } catch {
      setJustAdded(false);
    }
  }

  return (
    <div className="min-h-[100svh] bg-[#0b1f3a]">
      <Seo
        path={`/marketplace/product/${product.slug}`}
        noindex={preview}
        custom={{
          title: seoTitle,
          desc: seoDesc.slice(0, 300),
          keywords: `${name}, ${t.marketplace.meta.keywords}`,
        }}
        jsonLd={{
          "@context": "https://schema.org",
          "@type": "Product",
          name,
          description: description ?? undefined,
          sku: product.sku,
          url: `${SITE_URL}/marketplace/product/${product.slug}`,
          image: images.map((img) => img.url),
          brand: { "@type": "Brand", name: "Saltus ONE" },
          offers: product.variants.map((v) => ({
            "@type": "Offer",
            name: v.name,
            price: (v.salePriceCents / 1000).toFixed(3),
            priceCurrency: v.currency,
            seller: { "@type": "Organization", name: "Saltus ONE" },
            availability:
              product.stockStatus === "out_of_stock"
                ? "https://schema.org/OutOfStock"
                : product.stockStatus === "coming_soon"
                  ? "https://schema.org/PreOrder"
                  : product.stockStatus === "made_to_order"
                    ? "https://schema.org/MadeToOrder"
                    : "https://schema.org/InStock",
          })),
        }}
      />
      <Nav />

      {preview && (
        <div className="fixed inset-x-0 top-20 z-30 bg-[#FF6B00] px-4 py-2 text-center text-xs font-semibold text-white">
          {P.previewBanner}
        </div>
      )}

      <section className="bg-[#0b1f3a] pt-36 pb-24">
        <div className="mx-auto max-w-6xl px-6">
          <Link
            href="/marketplace"
            className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-[#FF6B00] transition-colors hover:text-[#FF8A3D]"
          >
            {dir === "rtl" ? <ArrowRight size={14} /> : <ArrowLeft size={14} />}
            {t.marketplace.product.backToMarketplace}
          </Link>

          <div className="mt-6 grid gap-10 lg:grid-cols-2">
            {/* Gallery */}
            <div>
              <div className="glass-card aspect-[4/3] w-full overflow-hidden rounded-2xl">
                {images.length > 0 ? (
                  <img src={images[activeImage]?.url} alt={images[activeImage]?.altText || name} className="h-full w-full object-cover" />
                ) : (
                  <div className="flex h-full w-full items-center justify-center text-white/20">
                    <ImageOff size={48} />
                  </div>
                )}
              </div>
              {images.length > 1 && (
                <div className="mt-3 flex gap-2 overflow-x-auto">
                  {images.map((img, i) => (
                    <button
                      key={img.id}
                      onClick={() => setActiveImage(i)}
                      className={`h-16 w-16 flex-shrink-0 overflow-hidden rounded-lg border-2 transition-colors ${
                        i === activeImage ? "border-[#FF6B00]" : "border-white/10"
                      }`}
                    >
                      <img src={img.url} alt={`${name} ${i + 1}`} className="h-full w-full object-cover" />
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Info */}
            <div>
              <div className="flex flex-wrap gap-1.5">
                {product.status === "demo" && (
                  <span className="rounded-full bg-white/90 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wide text-[#0b1f3a]">
                    {L.demoProduct}
                  </span>
                )}
                {product.stockStatus === "coming_soon" && (
                  <span className="rounded-full bg-[#FF6B00] px-2.5 py-1 text-[10px] font-bold uppercase tracking-wide text-white">
                    {L.comingSoon}
                  </span>
                )}
                {product.allowDirectPurchase && (
                  <span className="rounded-full bg-[#0b1f3a] border border-white/15 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wide text-white">
                    {t.marketplace.product.directPurchaseBadge}
                  </span>
                )}
                {product.allowRfq && (
                  <span className="rounded-full bg-[#FF6B00]/90 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wide text-white">
                    {t.marketplace.product.rfqBadge}
                  </span>
                )}
              </div>

              <h1 className="font-display mt-4 text-3xl font-extrabold text-white sm:text-4xl">{name}</h1>
              <p className="mt-2 text-xs uppercase tracking-wide text-[#B9C2D0]/60">
                {t.marketplace.product.sku}: {product.sku}
              </p>

              {minVariantPrice !== null && (
                <p className="mt-5 text-2xl font-bold text-[#FF8A3D]">
                  <span className="text-sm font-medium text-[#B9C2D0]">{t.marketplace.product.priceFrom} </span>
                  {formatPriceCents(minVariantPrice, currency)}
                  {discountPercent > 0 && minListPrice !== null && (
                    <>
                      <span className="ms-3 text-base font-medium text-[#B9C2D0]/60 line-through">
                        {formatPriceCents(minListPrice, currency)}
                      </span>
                      <span className="ms-3 rounded-full bg-[#FF6B00] px-2.5 py-1 align-middle text-xs font-extrabold text-white">
                        {t.marketplace.card.off.replace("{pct}", String(discountPercent))}
                      </span>
                    </>
                  )}
                </p>
              )}

              {minVariantPrice === null && startingPrice !== null && startingPrice !== undefined && (
                <p className="mt-5 text-2xl font-bold text-[#FF8A3D]">
                  <span className="text-sm font-medium text-[#B9C2D0]">{L.startingFrom} </span>
                  {formatPriceCents(startingPrice, currency)}
                </p>
              )}

              {shortDesc && <p className="mt-4 text-base text-white/80">{shortDesc}</p>}

              {description && (
                <div className="mt-8">
                  <h2 className="font-display text-sm font-bold uppercase tracking-wide text-white/80">
                    {t.marketplace.product.descriptionTitle}
                  </h2>
                  <p className="mt-3 leading-relaxed text-[#B9C2D0]">{description}</p>
                </div>
              )}

              {product.variants.length > 0 && (
                <div className="mt-8">
                  <h2 className="font-display text-sm font-bold uppercase tracking-wide text-white/80">
                    {t.marketplace.product.optionsTitle}
                  </h2>
                  <div className="mt-3 space-y-2">
                    {product.variants.map((v) => (
                      <button
                        key={v.id}
                        type="button"
                        onClick={() => setSelectedVariantId(v.id)}
                        className={`glass-card flex w-full items-center justify-between rounded-xl px-4 py-3 text-sm text-start transition-colors ${
                          v.id === activeVariantId ? "border border-[#FF6B00]" : "border border-transparent"
                        }`}
                      >
                        <span className="text-white">
                          {v.name}
                          {v.rentalUnit && <span className="ms-2 text-xs text-[#B9C2D0]/60">/ {v.rentalUnit}</span>}
                        </span>
                        <span className="font-semibold text-[#FF8A3D]">
                          {formatPriceCents(v.salePriceCents, v.currency)}
                          {discountPercent > 0 && (
                            <span className="ms-2 text-xs font-normal text-[#B9C2D0]/60 line-through">
                              {formatPriceCents(v.priceCents, v.currency)}
                            </span>
                          )}
                        </span>
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Purchase / RFQ actions */}
              <div className="glass-card mt-10 space-y-5 rounded-2xl p-6">
                {canBuyDirect && (
                  <div>
                    {!session ? (
                      <div>
                        <p className="text-sm text-[#B9C2D0]">{t.marketplace.product.signInToBuy}</p>
                        <button
                          onClick={() => navigate(loginHref)}
                          className="mt-4 inline-flex items-center gap-2 rounded-full bg-[#FF6B00] px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#FF8A3D]"
                        >
                          {t.marketplace.product.signInCta}
                        </button>
                      </div>
                    ) : (
                      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                        <div className="flex items-center gap-3">
                          <span className="text-xs font-semibold uppercase tracking-wide text-white/60">
                            {t.marketplace.product.qtyLabel}
                          </span>
                          <div className="flex items-center gap-2 rounded-full border border-white/15 px-2 py-1">
                            <button
                              type="button"
                              onClick={() => setQty((q) => Math.max(1, q - 1))}
                              className="flex h-7 w-7 items-center justify-center rounded-full text-white/70 transition-colors hover:bg-white/10 hover:text-white"
                              aria-label="-"
                            >
                              <Minus size={14} />
                            </button>
                            <span className="w-8 text-center text-sm font-semibold text-white">{qty}</span>
                            <button
                              type="button"
                              onClick={() => setQty((q) => q + 1)}
                              className="flex h-7 w-7 items-center justify-center rounded-full text-white/70 transition-colors hover:bg-white/10 hover:text-white"
                              aria-label="+"
                            >
                              <Plus size={14} />
                            </button>
                          </div>
                        </div>

                        {justAdded ? (
                          <div className="flex items-center gap-3">
                            <span className="flex items-center gap-1.5 text-sm font-semibold text-[#6FE3A8]">
                              <Check size={16} />
                              {t.marketplace.product.addedToCart}
                            </span>
                            <button
                              onClick={() => navigate("/marketplace/cart")}
                              className="rounded-full border border-white/20 px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-white/10"
                            >
                              {t.marketplace.product.viewCart}
                            </button>
                          </div>
                        ) : (
                          <button
                            onClick={handleAddToCart}
                            disabled={!activeVariant || addToCart.isPending}
                            className="inline-flex items-center justify-center gap-2 rounded-full bg-[#FF6B00] px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#FF8A3D] disabled:cursor-not-allowed disabled:opacity-60"
                          >
                            {addToCart.isPending ? (
                              <>
                                <Loader2 size={16} className="animate-spin" />
                                {t.marketplace.product.addingToCart}
                              </>
                            ) : (
                              t.marketplace.product.buyNow
                            )}
                          </button>
                        )}
                      </div>
                    )}
                    {addToCart.isError && (
                      <p className="mt-2 text-xs text-[#FF8A8A]">{t.marketplace.product.addToCartError}</p>
                    )}
                  </div>
                )}

                {canBuyDirect && showQuote && <div className="h-px w-full bg-white/10" />}

                {showQuote && (
                  <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                    <p className="text-sm text-[#B9C2D0]">{L.handledBySaltus}</p>
                    <Link
                      href={rfqHref}
                      className="inline-flex flex-shrink-0 items-center gap-2 rounded-full border border-[#FF6B00] px-6 py-3 text-sm font-semibold text-[#FF6B00] transition-colors hover:bg-[#FF6B00]/10"
                    >
                      <FileText size={16} />
                      {quoteLabel}
                    </Link>
                  </div>
                )}

                <div className="h-px w-full bg-white/10" />
                <div className="flex flex-wrap gap-2">
                  <a
                    href={waHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 rounded-full bg-[#25D366] px-4 py-2 text-xs font-semibold text-white transition-opacity hover:opacity-90"
                  >
                    <MessageCircle size={14} />
                    {L.whatsapp}
                  </a>
                  <a
                    href={PHONE_TEL}
                    className="inline-flex items-center gap-2 rounded-full border border-white/20 px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-white/10"
                  >
                    <Phone size={14} />
                    <span dir="ltr">{PHONE_DISPLAY}</span>
                  </a>
                  <a
                    href={`mailto:${EMAIL}`}
                    className="inline-flex items-center gap-2 rounded-full border border-white/20 px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-white/10"
                  >
                    <Mail size={14} />
                    {L.emailUs}
                  </a>
                </div>
              </div>

              {detailRows.length > 0 && (
                <div className="mt-8">
                  <h2 className="font-display text-sm font-bold uppercase tracking-wide text-white/80">{P.details}</h2>
                  <dl className="glass-card mt-3 divide-y divide-white/10 rounded-2xl">
                    {detailRows.map((r) => (
                      <div key={r.label} className="flex flex-col gap-1 px-5 py-3 text-sm sm:flex-row sm:justify-between sm:gap-6">
                        <dt className="text-[#B9C2D0]">{r.label}</dt>
                        <dd className="font-medium text-white sm:text-end">{r.value}</dd>
                      </div>
                    ))}
                  </dl>
                </div>
              )}

              {product.videoUrl && (
                <a
                  href={product.videoUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-6 inline-flex items-center gap-2 text-sm font-semibold text-[#FF6B00] hover:text-[#FF8A3D]"
                >
                  <Play size={16} />
                  {P.video}
                </a>
              )}
            </div>
          </div>

          {product.related.length > 0 && (
            <div className="mt-20">
              <h2 className="font-display text-2xl font-extrabold text-white">{P.related}</h2>
              <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
                {product.related.map((r) => (
                  <ProductCard key={r.id} product={r} />
                ))}
              </div>
            </div>
          )}

          <div className="mt-20">
            <h2 className="font-display text-2xl font-extrabold text-white">{P.faqTitle}</h2>
            <div className="mt-6 grid gap-4 md:grid-cols-2">
              {P.faq.map((f) => (
                <div key={f.q} className="glass-card rounded-2xl p-5">
                  <h3 className="text-sm font-bold text-white">{f.q}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-[#B9C2D0]">{f.a}</p>
                </div>
              ))}
            </div>
            <p className="mt-6 text-sm text-[#B9C2D0]">{L.supportMessage}</p>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
}
