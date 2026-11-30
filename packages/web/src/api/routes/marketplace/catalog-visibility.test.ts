import { describe, it, expect, vi } from "vitest";
import { call } from "@orpc/server";

vi.mock("../../database", async () => {
  const { createTestDb } = await import("../../database/test-helpers");
  const { db } = await createTestDb();
  return { db };
});
vi.mock("../../auth", () => ({
  auth: {
    api: {
      getSession: async ({ headers }: { headers: Headers }) => {
        const raw = headers.get("x-test-session");
        if (!raw) return null;
        const { user } = JSON.parse(raw);
        return { user, session: { id: "test-session", userId: user.id } };
      },
    },
  },
}));

const { db } = await import("../../database");
const schema = await import("../../database/schema");
const { seedUser } = await import("../../database/test-helpers");
const { products } = await import("./admin/products");
const { catalog } = await import("./catalog");
const { sessionHeaders, adminWithRole } = await import("./admin/test-auth-helpers");

const anon = { context: { headers: new Headers() } };

async function makeProduct(manager: Awaited<ReturnType<typeof adminWithRole>>, name: string, status: "demo" | "draft" | "published" | "archived") {
  const ctx = { context: { headers: sessionHeaders(manager) } };
  return call(products.create, { nameEn: name, nameAr: name, type: "other", status, internalNotes: "SECRET-NOTE" }, ctx);
}

describe("product status + demo visibility", () => {
  it("shows published and demo products, hides draft and archived", async () => {
    const manager = await adminWithRole(db, "super_admin");
    await makeProduct(manager, "Vis Demo", "demo");
    await makeProduct(manager, "Vis Draft", "draft");
    await makeProduct(manager, "Vis Pub", "published");
    await makeProduct(manager, "Vis Arch", "archived");
    const { items } = await call(catalog.products.list, { q: "Vis " }, anon);
    expect(items.map((i) => i.nameEn).sort()).toEqual(["Vis Demo", "Vis Pub"]);
    expect(items.find((i) => i.nameEn === "Vis Demo")?.status).toBe("demo");
  });

  it("hides demo products when the store setting is on, but admins can still preview", async () => {
    const manager = await adminWithRole(db, "super_admin");
    const ctx = { context: { headers: sessionHeaders(manager) } };
    const demo = await makeProduct(manager, "Hide Demo", "demo");
    await call(products.settings.setHideDemo, { hide: true }, ctx);
    const pub = await call(catalog.products.list, { q: "Hide Demo" }, anon);
    expect(pub.items).toHaveLength(0);
    await expect(call(catalog.products.get, { slug: demo.slug }, anon)).rejects.toMatchObject({ code: "NOT_FOUND" });
    // Anonymous callers cannot ask for a preview.
    await expect(call(catalog.products.get, { slug: demo.slug, preview: true }, anon)).rejects.toMatchObject({ code: "NOT_FOUND" });
    const customer = await seedUser(db);
    await expect(
      call(catalog.products.get, { slug: demo.slug, preview: true }, { context: { headers: sessionHeaders(customer) } }),
    ).rejects.toMatchObject({ code: "NOT_FOUND" });
    // Admin preview works.
    const previewed = await call(catalog.products.get, { slug: demo.slug, preview: true }, ctx);
    expect(previewed.nameEn).toBe("Hide Demo");
    await call(products.settings.setHideDemo, { hide: false }, ctx);
    const back = await call(catalog.products.list, { q: "Hide Demo" }, anon);
    expect(back.items).toHaveLength(1);
  });

  it("setStatus keeps isActive in sync and archive does not delete", async () => {
    const manager = await adminWithRole(db, "super_admin");
    const ctx = { context: { headers: sessionHeaders(manager) } };
    const p = await makeProduct(manager, "Lifecycle", "demo");
    expect(p.isActive).toBe(true);
    const pub = await call(products.setStatus, { id: p.id, status: "published" }, ctx);
    expect(pub).toMatchObject({ status: "published", isActive: true, isOfficial: true });
    const arch = await call(products.setStatus, { id: p.id, status: "archived" }, ctx);
    expect(arch).toMatchObject({ status: "archived", isActive: false });
    const [row] = await db.select().from(schema.products);
    expect(row).toBeTruthy();
  });
});

describe("public API never exposes internal data", () => {
  it("omits internalNotes, supplier and cost fields everywhere on the public catalog", async () => {
    const manager = await adminWithRole(db, "super_admin");
    const p = await makeProduct(manager, "Privacy Check", "published");
    const [supplier] = await db.insert(schema.suppliers).values({ nameEn: "SupplierSecretCo", nameAr: "مورد" }).returning();
    await db.insert(schema.productSuppliers).values({ productId: p.id, supplierId: supplier.id, costPriceCents: 123456 });
    const list = await call(catalog.products.list, { q: "Privacy" }, anon);
    const detail = await call(catalog.products.get, { slug: p.slug }, anon);
    const cats = await call(catalog.categories.list, undefined, anon);
    const blob = JSON.stringify({ list, detail, cats });
    for (const needle of ["SECRET-NOTE", "internalNotes", "SupplierSecretCo", "123456", "costPrice", "supplier"]) {
      expect(blob.toLowerCase()).not.toContain(needle.toLowerCase());
    }
  });

  it("strips internal notes from admins without manage_suppliers", async () => {
    const full = await adminWithRole(db, "super_admin");
    const p = await makeProduct(full, "Notes Gate", "draft");
    const editor = await adminWithRole(db, "content_editor");
    const got = await call(products.get, { id: p.id }, { context: { headers: sessionHeaders(editor) } });
    expect(got.internalNotes).toBeNull();
    const own = await call(products.get, { id: p.id }, { context: { headers: sessionHeaders(full) } });
    expect(own.internalNotes).toBe("SECRET-NOTE");
  });
});
