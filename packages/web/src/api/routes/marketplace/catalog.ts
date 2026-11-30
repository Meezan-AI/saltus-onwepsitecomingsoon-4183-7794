import { and, asc, eq, inArray, like, ne, or } from "drizzle-orm";
import { z } from "zod";
import { ORPCError } from "@orpc/server";
import { base } from "../../__core/app";
import { db } from "../../database";
import * as schema from "../../database/schema";
import { publicUrl } from "../../lib/s3";
import { activeDiscountPercent, applyDiscount } from "../../lib/pricing";
import { bannerHref } from "./admin/banners";
import { withUser } from "../../middleware/auth";
import { getHideDemo, isProductPublic, publicStatuses } from "../../services/store-visibility";

/** An admin session may preview draft / demo / archived products on the storefront (`preview: true`). */
function isAdminUser(user: { role?: string | null } | null): boolean {
  return user?.role === "admin";
}

/**
 * Explicit public-safe column list for a storefront product (supplier
 * confidentiality report, requirement 10) — every field a customer is
 * allowed to see, and nothing else. This is deliberately NOT `select()`
 * (which would return every column `products` ever grows) specifically so
 * that if a supplier-identifying column is ever added to `products` by
 * mistake, it does not silently start appearing on the storefront: this
 * list has to be edited on purpose first. Supplier id/name/contact/cost/
 * SKU/notes live on separate tables (`suppliers`, `product_suppliers`)
 * that this file never joins or imports at all — see admin/suppliers.ts.
 */
const PUBLIC_PRODUCT_COLUMNS = {
  id: schema.products.id,
  sku: schema.products.sku,
  slug: schema.products.slug,
  nameEn: schema.products.nameEn,
  nameAr: schema.products.nameAr,
  descriptionEn: schema.products.descriptionEn,
  descriptionAr: schema.products.descriptionAr,
  categoryId: schema.products.categoryId,
  type: schema.products.type,
  fulfillmentType: schema.products.fulfillmentType,
  allowDirectPurchase: schema.products.allowDirectPurchase,
  allowRfq: schema.products.allowRfq,
  isActive: schema.products.isActive,
  discountPercent: schema.products.discountPercent,
  discountEndsAt: schema.products.discountEndsAt,
  status: schema.products.status,
  isOfficial: schema.products.isOfficial,
  shortDescEn: schema.products.shortDescEn,
  shortDescAr: schema.products.shortDescAr,
  videoUrl: schema.products.videoUrl,
  moq: schema.products.moq,
  stockStatus: schema.products.stockStatus,
  productionTimeEn: schema.products.productionTimeEn,
  productionTimeAr: schema.products.productionTimeAr,
  deliveryTimeEn: schema.products.deliveryTimeEn,
  deliveryTimeAr: schema.products.deliveryTimeAr,
  isCustomizable: schema.products.isCustomizable,
  dimensions: schema.products.dimensions,
  weight: schema.products.weight,
  materialEn: schema.products.materialEn,
  materialAr: schema.products.materialAr,
  colorsEn: schema.products.colorsEn,
  colorsAr: schema.products.colorsAr,
  sizesEn: schema.products.sizesEn,
  sizesAr: schema.products.sizesAr,
  startingPriceCents: schema.products.startingPriceCents,
  seoTitleEn: schema.products.seoTitleEn,
  seoTitleAr: schema.products.seoTitleAr,
  seoDescEn: schema.products.seoDescEn,
  seoDescAr: schema.products.seoDescAr,
  // NEVER add internalNotes (or anything supplier / cost related) here.
};

type PublicProductRow = {
  id: number;
  discountPercent: number;
  discountEndsAt: Date | null;
  startingPriceCents: number | null;
};

/** Turns public product rows into storefront cards: cover image + "from" price. */
async function toCards<T extends PublicProductRow>(rows: T[]) {
  const productIds = rows.map((p) => p.id);
  const [images, variants] = productIds.length
    ? await Promise.all([
        db
          .select()
          .from(schema.productImages)
          .where(inArray(schema.productImages.productId, productIds))
          .orderBy(asc(schema.productImages.sortOrder)),
        db
          .select()
          .from(schema.productVariants)
          .where(and(inArray(schema.productVariants.productId, productIds), eq(schema.productVariants.isActive, true))),
      ])
    : [[], []];

  // One cheap image + the lowest active variant price per card — the grid never
  // needs the full image gallery or every variant, just enough to render a card.
  return rows.map((product) => {
    const cover = images.find((img) => img.productId === product.id);
    const productVariants = variants.filter((v) => v.productId === product.id);
    const variantMin = productVariants.length ? Math.min(...productVariants.map((v) => v.priceCents)) : null;
    // An admin-set "starting from" price wins over the lowest variant price.
    const minPriceCents = product.startingPriceCents ?? variantMin;
    const discountPercent = activeDiscountPercent(product);
    return {
      ...product,
      discountPercent,
      coverImageUrl: cover ? publicUrl(cover.s3Key) : null,
      /** Lowest list price (before discount). */
      minPriceCents,
      /** Lowest price the customer actually pays. */
      minSalePriceCents: minPriceCents === null ? null : applyDiscount(minPriceCents, discountPercent),
      currency: productVariants[0]?.currency ?? "JOD",
    };
  });
}

/**
 * Public storefront catalog — categories and products, no auth required.
 * Mirrors report section 3 (storefront pages).
 */
export const catalog = {
  categories: {
    list: base.handler(async () => {
      const [rows, hideDemo] = await Promise.all([
        db.select().from(schema.categories).orderBy(asc(schema.categories.sortOrder), asc(schema.categories.id)),
        getHideDemo(),
      ]);
      // Product count + a cover photo per category so the marketplace can show category cards.
      const products = await db
        .select({ id: schema.products.id, categoryId: schema.products.categoryId })
        .from(schema.products)
        .where(and(eq(schema.products.isActive, true), inArray(schema.products.status, publicStatuses(hideDemo))))
        .orderBy(asc(schema.products.id));
      const images = products.length
        ? await db
            .select()
            .from(schema.productImages)
            .where(inArray(schema.productImages.productId, products.map((p) => p.id)))
            .orderBy(asc(schema.productImages.sortOrder), asc(schema.productImages.id))
        : [];
      return rows.map((c) => {
        const inCat = products.filter((p) => p.categoryId === c.id);
        const cover = images.find((img) => inCat.some((p) => p.id === img.productId));
        return {
          ...c,
          imageUrl: c.imageKey ? publicUrl(c.imageKey) : cover ? publicUrl(cover.s3Key) : null,
          productCount: inCat.length,
        };
      });
    }),
  },

  products: {
    list: withUser
      .input(
        z.object({
          categorySlug: z.string().optional(),
          q: z.string().max(120).optional(),
          page: z.number().int().min(1).default(1),
          pageSize: z.number().int().min(1).max(60).default(24),
          /** Admin sessions only: also list draft / demo / archived products. */
          preview: z.boolean().optional(),
        }),
      )
      .handler(async ({ input, context }) => {
        const previewing = !!input.preview && isAdminUser(context.user);
        const hideDemo = await getHideDemo();
        const filters = previewing
          ? [ne(schema.products.status, "archived")]
          : [eq(schema.products.isActive, true), inArray(schema.products.status, publicStatuses(hideDemo))];

        if (input.categorySlug) {
          const [category] = await db
            .select({ id: schema.categories.id })
            .from(schema.categories)
            .where(eq(schema.categories.slug, input.categorySlug));
          if (!category) return { items: [], total: 0, page: input.page, pageSize: input.pageSize };
          filters.push(eq(schema.products.categoryId, category.id));
        }

        if (input.q) {
          const needle = `%${input.q}%`;
          filters.push(
            or(like(schema.products.nameEn, needle), like(schema.products.nameAr, needle))!,
          );
        }

        const where = and(...filters);
        const offset = (input.page - 1) * input.pageSize;

        const [rows, totalRows] = await Promise.all([
          db
            .select(PUBLIC_PRODUCT_COLUMNS)
            .from(schema.products)
            .where(where)
            .orderBy(asc(schema.products.id))
            .limit(input.pageSize)
            .offset(offset),
          db.select({ id: schema.products.id }).from(schema.products).where(where),
        ]);

        const items = await toCards(rows);

        return { items, total: totalRows.length, page: input.page, pageSize: input.pageSize };
      }),

    get: withUser
      .input(z.object({ slug: z.string(), preview: z.boolean().optional() }))
      .handler(async ({ input, context }) => {
        const [product] = await db.select(PUBLIC_PRODUCT_COLUMNS).from(schema.products).where(eq(schema.products.slug, input.slug));
        const previewing = !!input.preview && isAdminUser(context.user);
        const hideDemo = await getHideDemo();
        if (!product || (!previewing && !isProductPublic(product, hideDemo))) {
          throw new ORPCError("NOT_FOUND", { message: "Product not found" });
        }

        const [images, variants, [rel]] = await Promise.all([
          db
            .select()
            .from(schema.productImages)
            .where(eq(schema.productImages.productId, product.id))
            .orderBy(asc(schema.productImages.sortOrder)),
          db
            .select()
            .from(schema.productVariants)
            .where(and(eq(schema.productVariants.productId, product.id), eq(schema.productVariants.isActive, true))),
          db.select({ ids: schema.products.relatedProductIds }).from(schema.products).where(eq(schema.products.id, product.id)),
        ]);

        // Related products: the ones the admin picked, otherwise others in the same category.
        let relatedIds: number[] = [];
        try {
          const parsed = JSON.parse(rel?.ids ?? "[]");
          if (Array.isArray(parsed)) relatedIds = parsed.filter((n): n is number => Number.isInteger(n));
        } catch {
          relatedIds = [];
        }
        const visible = and(eq(schema.products.isActive, true), inArray(schema.products.status, publicStatuses(hideDemo)));
        const relatedRows = relatedIds.length
          ? await db.select(PUBLIC_PRODUCT_COLUMNS).from(schema.products).where(and(visible, inArray(schema.products.id, relatedIds)))
          : product.categoryId
            ? await db
                .select(PUBLIC_PRODUCT_COLUMNS)
                .from(schema.products)
                .where(and(visible, eq(schema.products.categoryId, product.categoryId), ne(schema.products.id, product.id)))
                .orderBy(asc(schema.products.id))
                .limit(4)
            : [];
        const related = await toCards(relatedRows.filter((r) => r.id !== product.id).slice(0, 4));

        const discountPercent = activeDiscountPercent(product);
        return {
          ...product,
          discountPercent,
          images: images.map((img) => ({ ...img, url: publicUrl(img.s3Key) })),
          variants: variants.map((v) => ({ ...v, salePriceCents: applyDiscount(v.priceCents, discountPercent) })),
          related,
        };
      }),
  },

  /** Hero slides for the marketplace landing page, in the order the admin set. */
  banners: {
    list: base.handler(async () => {
      const hideDemo = await getHideDemo();
      const [rows, products, categories] = await Promise.all([
        db.select().from(schema.marketplaceBanners).where(eq(schema.marketplaceBanners.isActive, true)).orderBy(asc(schema.marketplaceBanners.sortOrder), asc(schema.marketplaceBanners.id)),
        db.select().from(schema.products),
        db.select().from(schema.categories),
      ]);
      return rows.flatMap((b) => {
        const product = b.productId ? products.find((p) => p.id === b.productId) : undefined;
        // A slide pointing at an archived product would lead to a 404 page — hide it.
        if (b.productId && (!product || !isProductPublic(product, hideDemo))) return [];
        const category = b.categoryId ? categories.find((c) => c.id === b.categoryId) : undefined;
        return [
          {
            id: b.id,
            titleEn: b.titleEn,
            titleAr: b.titleAr,
            subtitleEn: b.subtitleEn,
            subtitleAr: b.subtitleAr,
            badgeEn: b.badgeEn,
            badgeAr: b.badgeAr,
            ctaEn: b.ctaEn,
            ctaAr: b.ctaAr,
            imageUrl: publicUrl(b.imageKey),
            href: bannerHref(b, product, category),
            /** Active discount on the linked product, so the slide can show "-20%" without a custom badge. */
            discountPercent: product ? activeDiscountPercent(product) : 0,
          },
        ];
      });
    }),
  },
};
