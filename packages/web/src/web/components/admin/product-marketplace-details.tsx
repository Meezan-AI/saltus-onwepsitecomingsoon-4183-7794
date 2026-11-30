import { useState } from "react";
import { Loader2 } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "../ui/card";
import { Checkbox } from "../ui/checkbox";
import { Input } from "../ui/input";
import { Label } from "../ui/label";
import { Select } from "../ui/select";
import { Textarea } from "../ui/textarea";
import { useAdminProducts, useUpdateProduct } from "../../queries/admin-products";

type Product = {
  id: number;
  shortDescEn: string | null;
  shortDescAr: string | null;
  videoUrl: string | null;
  moq: number;
  stockStatus: string | null;
  productionTimeEn: string | null;
  productionTimeAr: string | null;
  deliveryTimeEn: string | null;
  deliveryTimeAr: string | null;
  isCustomizable: boolean;
  dimensions: string | null;
  weight: string | null;
  materialEn: string | null;
  materialAr: string | null;
  colorsEn: string | null;
  colorsAr: string | null;
  sizesEn: string | null;
  sizesAr: string | null;
  startingPriceCents: number | null;
  relatedProductIds: string | null;
  seoTitleEn: string | null;
  seoTitleAr: string | null;
  seoDescEn: string | null;
  seoDescAr: string | null;
  internalNotes: string | null;
};

function parseIds(raw: string | null): number[] {
  try {
    const v = JSON.parse(raw ?? "[]");
    return Array.isArray(v) ? v.filter((n): n is number => Number.isInteger(n)) : [];
  } catch {
    return [];
  }
}

const nul = (v: string) => (v.trim() ? v.trim() : null);

/** Extended marketplace fields: details shown on the product page, SEO, related products. */
export function ProductMarketplaceDetails({ product, canSeeInternal }: { product: Product; canSeeInternal: boolean }) {
  const update = useUpdateProduct();
  const all = useAdminProducts();
  const [f, setF] = useState({
    shortDescEn: product.shortDescEn ?? "",
    shortDescAr: product.shortDescAr ?? "",
    videoUrl: product.videoUrl ?? "",
    moq: String(product.moq ?? 1),
    stockStatus: product.stockStatus ?? "",
    productionTimeEn: product.productionTimeEn ?? "",
    productionTimeAr: product.productionTimeAr ?? "",
    deliveryTimeEn: product.deliveryTimeEn ?? "",
    deliveryTimeAr: product.deliveryTimeAr ?? "",
    dimensions: product.dimensions ?? "",
    weight: product.weight ?? "",
    materialEn: product.materialEn ?? "",
    materialAr: product.materialAr ?? "",
    colorsEn: product.colorsEn ?? "",
    colorsAr: product.colorsAr ?? "",
    sizesEn: product.sizesEn ?? "",
    sizesAr: product.sizesAr ?? "",
    startingPrice: product.startingPriceCents != null ? (product.startingPriceCents / 1000).toFixed(3) : "",
    seoTitleEn: product.seoTitleEn ?? "",
    seoTitleAr: product.seoTitleAr ?? "",
    seoDescEn: product.seoDescEn ?? "",
    seoDescAr: product.seoDescAr ?? "",
    internalNotes: product.internalNotes ?? "",
  });
  const [customizable, setCustomizable] = useState(product.isCustomizable);
  const [related, setRelated] = useState<number[]>(parseIds(product.relatedProductIds));
  const [saved, setSaved] = useState(false);
  const set = (k: keyof typeof f) => (e: { target: { value: string } }) => setF((s) => ({ ...s, [k]: e.target.value }));

  function save() {
    setSaved(false);
    const price = f.startingPrice.trim() ? Math.round(Number(f.startingPrice) * 1000) : null;
    update.mutate(
      {
        id: product.id,
        shortDescEn: nul(f.shortDescEn),
        shortDescAr: nul(f.shortDescAr),
        videoUrl: f.videoUrl.trim(),
        moq: Math.max(1, Math.round(Number(f.moq) || 1)),
        stockStatus: (f.stockStatus || null) as never,
        productionTimeEn: nul(f.productionTimeEn),
        productionTimeAr: nul(f.productionTimeAr),
        deliveryTimeEn: nul(f.deliveryTimeEn),
        deliveryTimeAr: nul(f.deliveryTimeAr),
        isCustomizable: customizable,
        dimensions: nul(f.dimensions),
        weight: nul(f.weight),
        materialEn: nul(f.materialEn),
        materialAr: nul(f.materialAr),
        colorsEn: nul(f.colorsEn),
        colorsAr: nul(f.colorsAr),
        sizesEn: nul(f.sizesEn),
        sizesAr: nul(f.sizesAr),
        startingPriceCents: price !== null && Number.isFinite(price) && price >= 0 ? price : null,
        relatedProductIds: related,
        seoTitleEn: nul(f.seoTitleEn),
        seoTitleAr: nul(f.seoTitleAr),
        seoDescEn: nul(f.seoDescEn),
        seoDescAr: nul(f.seoDescAr),
        ...(canSeeInternal ? { internalNotes: nul(f.internalNotes) } : {}),
      },
      { onSuccess: () => setSaved(true) },
    );
  }

  const pair = (label: string, en: keyof typeof f, ar: keyof typeof f, area = false) => (
    <div className="grid gap-4 sm:grid-cols-2">
      <div>
        <Label>{label} (English)</Label>
        {area ? <Textarea value={f[en]} onChange={set(en)} /> : <Input value={f[en]} onChange={set(en)} />}
      </div>
      <div>
        <Label>{label} (Arabic)</Label>
        {area ? <Textarea value={f[ar]} onChange={set(ar)} dir="rtl" /> : <Input value={f[ar]} onChange={set(ar)} dir="rtl" />}
      </div>
    </div>
  );

  return (
    <Card>
      <CardHeader>
        <CardTitle>Marketplace details</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <p className="text-xs text-white/45">Shown on the product page. Leave a field empty and it is simply not shown to customers.</p>
        {pair("Short description", "shortDescEn", "shortDescAr", true)}
        <div className="grid gap-4 sm:grid-cols-4">
          <div>
            <Label>Starting price (JOD, optional)</Label>
            <Input type="number" min={0} step="0.001" value={f.startingPrice} onChange={set("startingPrice")} placeholder="auto from variants" />
          </div>
          <div>
            <Label>Minimum order qty</Label>
            <Input type="number" min={1} value={f.moq} onChange={set("moq")} />
          </div>
          <div>
            <Label>Stock status</Label>
            <Select value={f.stockStatus} onChange={set("stockStatus")}>
              <option value="">Not shown</option>
              <option value="in_stock">In stock</option>
              <option value="made_to_order">Made to order</option>
              <option value="limited">Limited stock</option>
              <option value="out_of_stock">Out of stock</option>
              <option value="coming_soon">Coming soon</option>
            </Select>
          </div>
          <div className="flex items-end pb-1">
            <label className="flex items-center gap-2 text-sm text-white/80">
              <Checkbox checked={customizable} onChange={(e) => setCustomizable(e.target.checked)} />
              Customizable (logo / print)
            </label>
          </div>
        </div>
        {pair("Production time", "productionTimeEn", "productionTimeAr")}
        {pair("Delivery time", "deliveryTimeEn", "deliveryTimeAr")}
        <div className="grid gap-4 sm:grid-cols-3">
          <div>
            <Label>Dimensions</Label>
            <Input value={f.dimensions} onChange={set("dimensions")} placeholder="e.g. 85 × 200 cm" />
          </div>
          <div>
            <Label>Weight</Label>
            <Input value={f.weight} onChange={set("weight")} />
          </div>
          <div>
            <Label>Video URL (optional)</Label>
            <Input value={f.videoUrl} onChange={set("videoUrl")} placeholder="https://…" />
          </div>
        </div>
        {pair("Material", "materialEn", "materialAr")}
        {pair("Colors", "colorsEn", "colorsAr")}
        {pair("Sizes", "sizesEn", "sizesAr")}

        <div>
          <Label>Related products (empty = same category)</Label>
          <div className="max-h-40 overflow-y-auto rounded-xl border border-white/10 bg-white/[0.03] p-3">
            <div className="grid gap-1 sm:grid-cols-2">
              {(all.data ?? [])
                .filter((p) => p.id !== product.id)
                .map((p) => (
                  <label key={p.id} className="flex items-center gap-2 text-sm text-white/75">
                    <Checkbox
                      checked={related.includes(p.id)}
                      onChange={(e) => setRelated((r) => (e.target.checked ? [...r, p.id] : r.filter((x) => x !== p.id)))}
                    />
                    {p.nameEn}
                  </label>
                ))}
            </div>
          </div>
        </div>

        {pair("SEO title", "seoTitleEn", "seoTitleAr")}
        {pair("SEO description", "seoDescEn", "seoDescAr", true)}

        {canSeeInternal && (
          <div className="rounded-xl border border-red-400/25 bg-red-500/[0.05] p-4">
            <Label>Internal notes (never shown to customers)</Label>
            <Textarea value={f.internalNotes} onChange={set("internalNotes")} />
          </div>
        )}

        {update.error && <p className="text-sm text-red-300">{update.error instanceof Error ? update.error.message : "Save failed"}</p>}
        {saved && !update.isPending && !update.error && <p className="text-sm text-emerald-300">Saved.</p>}
        <button
          type="button"
          disabled={update.isPending}
          onClick={save}
          className="flex items-center gap-2 rounded-full bg-[#FF6B00] px-4 py-2 text-sm font-semibold text-white hover:bg-[#FF8A3D] disabled:opacity-50"
        >
          {update.isPending && <Loader2 size={14} className="animate-spin" />}
          Save details
        </button>
      </CardContent>
    </Card>
  );
}
