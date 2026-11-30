import { describe, it, expect, vi, beforeEach } from "vitest";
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
vi.mock("../../services/email", () => ({ sendEmail: vi.fn(async () => ({ sent: true })) }));
vi.mock("../../lib/s3", () => ({ s3: {}, publicUrl: (k: string) => `https://cdn.test/${k}` }));
vi.mock("@aws-sdk/s3-request-presigner", () => ({ getSignedUrl: vi.fn(async () => "https://signed.test/url") }));

const { db } = await import("../../database");
const schema = await import("../../database/schema");
const { seedProduct } = await import("../../database/test-helpers");
const { quoteRequests } = await import("./quote-requests");
const { quoteRequestsAdmin } = await import("./admin/quote-requests");
const { sessionHeaders, adminWithRole } = await import("./admin/test-auth-helpers");
const { sendEmail } = await import("../../services/email");

const valid = {
  name: "Dana Customer",
  email: "Dana@Example.com",
  phone: "+962795881811",
  subject: "Roll-up banners",
  quantity: "10",
  preferredLang: "ar" as const,
  consent: true,
};

beforeEach(() => vi.mocked(sendEmail).mockClear());

describe("quoteRequests.create (guest)", () => {
  it("stores the request, returns only a QR number, and emails Saltus + the customer", async () => {
    const res = await call(quoteRequests.create, valid, { context: { headers: new Headers() } });
    expect(res).toEqual({ ok: true, requestNumber: expect.stringMatching(/^QR-\d{5}$/) });
    const [row] = await db.select().from(schema.quoteRequests);
    expect(row).toMatchObject({ email: "dana@example.com", status: "new", consent: true, requestNumber: (res as { requestNumber: string }).requestNumber });
    const calls = vi.mocked(sendEmail).mock.calls.map((c) => c[0]);
    expect(calls.some((c) => c.to === "info@saltus-one.com" && c.replyTo === "dana@example.com")).toBe(true);
    expect(calls.some((c) => c.to === "dana@example.com")).toBe(true);
  });

  it("requires consent and a phone number", async () => {
    await expect(call(quoteRequests.create, { ...valid, consent: false }, { context: { headers: new Headers() } })).rejects.toMatchObject({ code: "BAD_REQUEST" });
    await expect(call(quoteRequests.create, { ...valid, phone: "" }, { context: { headers: new Headers() } })).rejects.toThrow();
  });

  it("silently drops honeypot submissions", async () => {
    const before = (await db.select().from(schema.quoteRequests)).length;
    await call(quoteRequests.create, { ...valid, email: "bot@example.com", website: "http://spam" }, { context: { headers: new Headers() } });
    expect((await db.select().from(schema.quoteRequests)).length).toBe(before);
    expect(sendEmail).not.toHaveBeenCalled();
  });

  it("rejects file keys outside the quote-files prefix", async () => {
    await expect(
      call(quoteRequests.create, { ...valid, email: "k@example.com", fileKeys: ["design-files/1/secret.pdf"] }, { context: { headers: new Headers() } }),
    ).rejects.toMatchObject({ code: "BAD_REQUEST" });
  });

  it("rate-limits repeated submissions from one email", async () => {
    const email = "spam@example.com";
    for (let i = 0; i < 5; i++) await call(quoteRequests.create, { ...valid, email }, { context: { headers: new Headers() } });
    await expect(call(quoteRequests.create, { ...valid, email }, { context: { headers: new Headers() } })).rejects.toMatchObject({ code: "TOO_MANY_REQUESTS" });
  });

  it("links a real product and ignores an unknown product id", async () => {
    const product = await seedProduct(db);
    await call(quoteRequests.create, { ...valid, email: "p1@example.com", productId: product.id }, { context: { headers: new Headers() } });
    await call(quoteRequests.create, { ...valid, email: "p2@example.com", productId: 999999 }, { context: { headers: new Headers() } });
    const rows = await db.select().from(schema.quoteRequests);
    expect(rows.find((r) => r.email === "p1@example.com")?.productId).toBe(product.id);
    expect(rows.find((r) => r.email === "p2@example.com")?.productId).toBeNull();
  });
});

describe("quoteRequests.presignFile", () => {
  it("only allows known types up to 10MB, under the private quote-files prefix", async () => {
    const ctx = { context: { headers: new Headers() } };
    const ok = await call(quoteRequests.presignFile, { filename: "logo final.pdf", contentType: "application/pdf", size: 1000 }, ctx);
    expect(ok.key).toMatch(/^quote-files\/[a-f0-9]{16}\/\d+-logo_final\.pdf$/);
    await expect(call(quoteRequests.presignFile, { filename: "x.exe", contentType: "application/x-msdownload", size: 10 }, ctx)).rejects.toMatchObject({ code: "BAD_REQUEST" });
    await expect(call(quoteRequests.presignFile, { filename: "big.pdf", contentType: "application/pdf", size: 11 * 1024 * 1024 }, ctx)).rejects.toMatchObject({ code: "BAD_REQUEST" });
  });
});

describe("admin quote requests", () => {
  it("is closed to anonymous callers and non-admins", async () => {
    await expect(call(quoteRequestsAdmin.list, {}, { context: { headers: new Headers() } })).rejects.toMatchObject({ code: "UNAUTHORIZED" });
    await expect(
      call(quoteRequestsAdmin.list, {}, { context: { headers: sessionHeaders({ id: "u1", role: "user" }) } }),
    ).rejects.toMatchObject({ code: "FORBIDDEN" });
  });

  it("lists, filters by status, updates status and notes, and exports CSV", async () => {
    const admin = await adminWithRole(db, "sales");
    const headers = sessionHeaders(admin);
    const list = await call(quoteRequestsAdmin.list, {}, { context: { headers } });
    expect(list.rows.length).toBeGreaterThan(0);
    const id = list.rows[0]!.id;
    await call(quoteRequestsAdmin.updateStatus, { id, status: "quote_sent" }, { context: { headers } });
    await call(quoteRequestsAdmin.updateNotes, { id, internalNotes: "call back Sunday" }, { context: { headers } });
    const filtered = await call(quoteRequestsAdmin.list, { status: "quote_sent" }, { context: { headers } });
    expect(filtered.rows.map((r) => r.id)).toContain(id);
    const detail = await call(quoteRequestsAdmin.get, { id }, { context: { headers } });
    expect(detail.internalNotes).toBe("call back Sunday");
    const csv = await call(quoteRequestsAdmin.exportCsv, {}, { context: { headers } });
    expect(csv.csv).toContain("Request number");
    expect(csv.csv).not.toMatch(/supplier/i);
  });

  it("only lets supplier-permitted admins assign a supplier", async () => {
    const [req] = await db.select().from(schema.quoteRequests);
    const sales = await adminWithRole(db, "content_editor");
    await expect(
      call(quoteRequestsAdmin.assignSupplier, { id: req!.id, supplierId: null }, { context: { headers: sessionHeaders(sales) } }),
    ).rejects.toMatchObject({ code: "FORBIDDEN" });
    const boss = await adminWithRole(db, "super_admin");
    const [s] = await db.insert(schema.suppliers).values({ nameEn: "Acme", nameAr: "أكمي" }).returning();
    await call(quoteRequestsAdmin.assignSupplier, { id: req!.id, supplierId: s!.id }, { context: { headers: sessionHeaders(boss) } });
    const asBoss = await call(quoteRequestsAdmin.get, { id: req!.id }, { context: { headers: sessionHeaders(boss) } });
    expect(asBoss.assignedSupplierId).toBe(s!.id);
    const asEditor = await call(quoteRequestsAdmin.get, { id: req!.id }, { context: { headers: sessionHeaders(sales) } });
    expect(asEditor.assignedSupplierId).toBeNull();
  });
});
