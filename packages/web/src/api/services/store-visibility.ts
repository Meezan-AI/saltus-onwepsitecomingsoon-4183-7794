import { eq } from "drizzle-orm";
import { db } from "../database";
import * as schema from "../database/schema";

/** Product lifecycle. Only `demo` (unless hidden) and `published` are ever shown to customers. */
export const PRODUCT_STATUSES = ["demo", "draft", "published", "archived"] as const;
export type ProductStatus = (typeof PRODUCT_STATUSES)[number];

export const HIDE_DEMO_KEY = "hide_demo_products";

/** `products.isActive` mirrors "is this status ever public" so older code paths keep working. */
export function isActiveForStatus(status: string): boolean {
  return status === "demo" || status === "published";
}

export async function getHideDemo(): Promise<boolean> {
  const [row] = await db.select().from(schema.storeSettings).where(eq(schema.storeSettings.key, HIDE_DEMO_KEY));
  return row?.value === "true";
}

export async function setHideDemo(hide: boolean): Promise<void> {
  const value = hide ? "true" : "false";
  await db
    .insert(schema.storeSettings)
    .values({ key: HIDE_DEMO_KEY, value })
    .onConflictDoUpdate({ target: schema.storeSettings.key, set: { value } });
}

/** Statuses a customer can see right now. */
export function publicStatuses(hideDemo: boolean): ProductStatus[] {
  return hideDemo ? ["published"] : ["published", "demo"];
}

/** Is this product visible/purchasable on the public storefront? */
export function isProductPublic(product: { status: string; isActive: boolean }, hideDemo: boolean): boolean {
  return product.isActive && publicStatuses(hideDemo).includes(product.status as ProductStatus);
}
