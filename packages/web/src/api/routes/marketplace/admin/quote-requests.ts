import { desc, eq, like, or, sql } from "drizzle-orm";
import { z } from "zod";
import { ORPCError } from "@orpc/server";
import { GetObjectCommand } from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";
import { adminOnly, requirePermission } from "../../../middleware/auth";
import { db } from "../../../database";
import * as schema from "../../../database/schema";
import { recordAuditLog } from "../../../services/audit-log";
import { userHasPermission } from "../../../services/permissions";
import { s3 } from "../../../lib/s3";
import { QUOTE_FILE_PREFIX, QUOTE_REQUEST_STATUSES } from "../quote-requests";

const statusEnum = z.enum(QUOTE_REQUEST_STATUSES);

function parseKeys(raw: string): string[] {
  try {
    const v = JSON.parse(raw);
    return Array.isArray(v) ? v.filter((k): k is string => typeof k === "string" && k.startsWith(QUOTE_FILE_PREFIX)) : [];
  } catch {
    return [];
  }
}

function csvCell(value: unknown) {
  const s = value == null ? "" : String(value);
  // Neutralise spreadsheet formula injection from customer-supplied text.
  const safe = /^[=+\-@\t\r]/.test(s) ? `'${s}` : s;
  return `"${safe.replace(/"/g, '""')}"`;
}

/** Admin side of the website quote-request workflow (the storefront form at /marketplace/quote). */
export const quoteRequestsAdmin = {
  list: adminOnly
    .input(z.object({ status: statusEnum.optional(), search: z.string().max(100).optional() }).default({}))
    .handler(async ({ input }) => {
      const conditions = [];
      if (input.status) conditions.push(eq(schema.quoteRequests.status, input.status));
      if (input.search) {
        const q = `%${input.search.trim()}%`;
        conditions.push(
          or(
            like(schema.quoteRequests.requestNumber, q),
            like(schema.quoteRequests.name, q),
            like(schema.quoteRequests.email, q),
            like(schema.quoteRequests.company, q),
            like(schema.quoteRequests.subject, q),
          )!,
        );
      }
      const rows = await db
        .select()
        .from(schema.quoteRequests)
        .where(conditions.length ? sql.join(conditions, sql` and `) : undefined)
        .orderBy(desc(schema.quoteRequests.id));
      const counts = await db
        .select({ status: schema.quoteRequests.status, n: sql<number>`count(*)` })
        .from(schema.quoteRequests)
        .groupBy(schema.quoteRequests.status);
      return {
        rows: rows.map(({ fileKeys, ...r }) => ({ ...r, fileCount: parseKeys(fileKeys).length })),
        counts: Object.fromEntries(counts.map((c) => [c.status, Number(c.n)])) as Record<string, number>,
      };
    }),

  get: adminOnly.input(z.object({ id: z.number() })).handler(async ({ context, input }) => {
    const [row] = await db.select().from(schema.quoteRequests).where(eq(schema.quoteRequests.id, input.id));
    if (!row) throw new ORPCError("NOT_FOUND");
    const canSeeSuppliers = await userHasPermission(context.user.id, "manage_suppliers");
    const files = await Promise.all(
      parseKeys(row.fileKeys).map(async (key) => ({
        key,
        name: key.split("/").pop()?.replace(/^\d+-/, "") ?? key,
        url: await getSignedUrl(s3, new GetObjectCommand({ Bucket: process.env.S3_BUCKET, Key: key }), { expiresIn: 600 }),
      })),
    );
    const [product] = row.productId
      ? await db
          .select({ slug: schema.products.slug, nameEn: schema.products.nameEn, nameAr: schema.products.nameAr })
          .from(schema.products)
          .where(eq(schema.products.id, row.productId))
      : [];
    const { fileKeys: _fk, assignedSupplierId, ...rest } = row;
    return {
      ...rest,
      files,
      product: product ?? null,
      canAssignSupplier: canSeeSuppliers,
      // Supplier identity is only revealed to admins whose role grants supplier access.
      assignedSupplierId: canSeeSuppliers ? assignedSupplierId : null,
    };
  }),

  updateStatus: adminOnly
    .input(z.object({ id: z.number(), status: statusEnum }))
    .handler(async ({ context, input }) => {
      const [row] = await db
        .update(schema.quoteRequests)
        .set({ status: input.status })
        .where(eq(schema.quoteRequests.id, input.id))
        .returning({ id: schema.quoteRequests.id, status: schema.quoteRequests.status });
      if (!row) throw new ORPCError("NOT_FOUND");
      await recordAuditLog({
        actorUserId: context.user.id,
        action: "update",
        entityType: "quote_request",
        entityId: row.id,
        metadata: { status: input.status },
      });
      return row;
    }),

  updateNotes: adminOnly
    .input(z.object({ id: z.number(), internalNotes: z.string().max(5000) }))
    .handler(async ({ context, input }) => {
      const [row] = await db
        .update(schema.quoteRequests)
        .set({ internalNotes: input.internalNotes || null })
        .where(eq(schema.quoteRequests.id, input.id))
        .returning({ id: schema.quoteRequests.id });
      if (!row) throw new ORPCError("NOT_FOUND");
      await recordAuditLog({
        actorUserId: context.user.id,
        action: "update",
        entityType: "quote_request",
        entityId: row.id,
        metadata: { field: "internalNotes" },
      });
      return { ok: true };
    }),

  assignSupplier: requirePermission("manage_suppliers")
    .input(z.object({ id: z.number(), supplierId: z.number().nullable() }))
    .handler(async ({ context, input }) => {
      if (input.supplierId != null) {
        const [s] = await db.select({ id: schema.suppliers.id }).from(schema.suppliers).where(eq(schema.suppliers.id, input.supplierId));
        if (!s) throw new ORPCError("BAD_REQUEST", { message: "Unknown supplier" });
      }
      const [row] = await db
        .update(schema.quoteRequests)
        .set({ assignedSupplierId: input.supplierId })
        .where(eq(schema.quoteRequests.id, input.id))
        .returning({ id: schema.quoteRequests.id });
      if (!row) throw new ORPCError("NOT_FOUND");
      await recordAuditLog({
        actorUserId: context.user.id,
        action: "update",
        entityType: "quote_request",
        entityId: row.id,
        metadata: { supplierId: input.supplierId },
      });
      return { ok: true };
    }),

  /** CSV of every quote request (customer + request fields; no supplier data). */
  exportCsv: adminOnly
    .input(z.object({ status: statusEnum.optional() }).default({}))
    .handler(async ({ context, input }) => {
      const rows = await db
        .select()
        .from(schema.quoteRequests)
        .where(input.status ? eq(schema.quoteRequests.status, input.status) : undefined)
        .orderBy(desc(schema.quoteRequests.id));
      const header = [
        "Request number", "Status", "Created", "Name", "Company", "Email", "Phone", "WhatsApp", "Product / service",
        "Quantity", "Event date", "Delivery location", "Required by", "Customization", "Notes", "Language", "Files",
      ];
      const lines = rows.map((r) =>
        [
          r.requestNumber, r.status, r.createdAt.toISOString(), r.name, r.company, r.email, r.phone, r.whatsapp,
          r.subject, r.quantity, r.eventDate, r.deliveryLocation, r.requiredBy, r.customizationDetails, r.notes,
          r.preferredLang, parseKeys(r.fileKeys).length,
        ]
          .map(csvCell)
          .join(","),
      );
      await recordAuditLog({
        actorUserId: context.user.id,
        action: "view",
        entityType: "quote_request",
        metadata: { op: "export", count: rows.length },
      });
      return { filename: `quote-requests-${new Date().toISOString().slice(0, 10)}.csv`, csv: "\uFEFF" + [header.map(csvCell).join(","), ...lines].join("\r\n") };
    }),
};
