import { and, eq, gt, sql } from "drizzle-orm";
import { z } from "zod";
import { ORPCError } from "@orpc/server";
import { PutObjectCommand } from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";
import { base } from "../../__core/app";
import { db } from "../../database";
import * as schema from "../../database/schema";
import { sendEmail } from "../../services/email";
import { deskRouting } from "../../services/email-routing";
import { renderBrandedEmail, SITE_URL, SUPPORT_EMAIL } from "../../services/email-template";
import { s3 } from "../../lib/s3";

/** Statuses of the quote-request workflow, in pipeline order. */
export const QUOTE_REQUEST_STATUSES = [
  "new",
  "under_review",
  "supplier_coordination",
  "quote_preparation",
  "quote_sent",
  "customer_approved",
  "in_production",
  "ready_for_delivery",
  "completed",
  "cancelled",
] as const;

export const QUOTE_FILE_PREFIX = "quote-files/";
export const MAX_QUOTE_FILES = 5;
export const MAX_QUOTE_FILE_BYTES = 10 * 1024 * 1024;

const ALLOWED_FILE_TYPES = new Set([
  "application/pdf",
  "image/png",
  "image/jpeg",
  "image/webp",
  "image/svg+xml",
  "application/zip",
  "application/postscript",
  "application/illustrator",
  "application/msword",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  "application/vnd.ms-excel",
  "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
]);

/** Max submissions from one email address per hour — blunts form spam without a CAPTCHA. */
const MAX_PER_EMAIL_PER_HOUR = 5;

function sanitize(filename: string) {
  return filename.replace(/[^a-zA-Z0-9.\-_]/g, "_").slice(-120);
}

export function formatRequestNumber(id: number) {
  return `QR-${String(id).padStart(5, "0")}`;
}

const optionalText = (max: number) =>
  z
    .string()
    .trim()
    .max(max)
    .optional()
    .transform((v) => (v ? v : undefined));

const dateText = z
  .string()
  .regex(/^\d{4}-\d{2}-\d{2}$/)
  .optional()
  .or(z.literal("").transform(() => undefined));

export const quoteRequestInput = z.object({
  name: z.string().trim().min(2).max(120),
  company: optionalText(160),
  email: z.string().trim().email().max(160),
  phone: z.string().trim().min(5).max(40),
  whatsapp: optionalText(40),
  productId: z.number().int().positive().optional(),
  subject: z.string().trim().min(2).max(300),
  quantity: optionalText(80),
  eventDate: dateText,
  deliveryLocation: optionalText(300),
  requiredBy: dateText,
  customizationDetails: optionalText(4000),
  notes: optionalText(4000),
  fileKeys: z.array(z.string().max(300)).max(MAX_QUOTE_FILES).default([]),
  preferredLang: z.enum(["en", "ar"]).default("en"),
  consent: z.boolean(),
  /** Honeypot — humans never see or fill this. */
  website: z.string().max(200).optional(),
});

export const quoteRequests = {
  /** Guest — a private upload slot for one customer file (artwork, brief, logo). */
  presignFile: base
    .input(
      z.object({
        filename: z.string().min(1).max(200),
        contentType: z.string().max(120),
        size: z.number().int().positive(),
      }),
    )
    .handler(async ({ input }) => {
      if (!ALLOWED_FILE_TYPES.has(input.contentType)) {
        throw new ORPCError("BAD_REQUEST", { message: "File type not allowed" });
      }
      if (input.size > MAX_QUOTE_FILE_BYTES) {
        throw new ORPCError("BAD_REQUEST", { message: "File is larger than 10 MB" });
      }
      const random = crypto.randomUUID().replace(/-/g, "").slice(0, 16);
      const key = `${QUOTE_FILE_PREFIX}${random}/${Date.now()}-${sanitize(input.filename)}`;
      const url = await getSignedUrl(
        s3,
        new PutObjectCommand({
          Bucket: process.env.S3_BUCKET,
          Key: key,
          ContentType: input.contentType,
          ContentLength: input.size,
        }),
        { expiresIn: 600 },
      );
      return { url, key };
    }),

  /** Guest — submit a quote request. Returns only the public request number. */
  create: base.input(quoteRequestInput).handler(async ({ input }) => {
    // Honeypot: pretend success so bots learn nothing, store nothing.
    if (input.website) return { ok: true as const, requestNumber: "QR-00000" };

    if (!input.consent) throw new ORPCError("BAD_REQUEST", { message: "Consent is required" });
    if (input.fileKeys.some((k) => !k.startsWith(QUOTE_FILE_PREFIX) || k.includes(".."))) {
      throw new ORPCError("BAD_REQUEST", { message: "Invalid file reference" });
    }

    const email = input.email.toLowerCase();
    const [{ recent }] = await db
      .select({ recent: sql<number>`count(*)` })
      .from(schema.quoteRequests)
      .where(
        and(
          eq(schema.quoteRequests.email, email),
          gt(schema.quoteRequests.createdAt, new Date(Date.now() - 60 * 60 * 1000)),
        ),
      );
    if (Number(recent) >= MAX_PER_EMAIL_PER_HOUR) {
      throw new ORPCError("TOO_MANY_REQUESTS", { message: "Too many requests, please try again later" });
    }

    // Only link a product that exists; the subject text is what the customer typed/saw.
    let productId: number | null = null;
    let productSlug: string | null = null;
    if (input.productId) {
      const [p] = await db
        .select({ id: schema.products.id, slug: schema.products.slug })
        .from(schema.products)
        .where(eq(schema.products.id, input.productId));
      productId = p?.id ?? null;
      productSlug = p?.slug ?? null;
    }

    const [inserted] = await db
      .insert(schema.quoteRequests)
      .values({
        requestNumber: `TMP-${crypto.randomUUID()}`,
        name: input.name,
        company: input.company ?? null,
        email,
        phone: input.phone,
        whatsapp: input.whatsapp ?? null,
        productId,
        subject: input.subject,
        quantity: input.quantity ?? null,
        eventDate: input.eventDate ?? null,
        deliveryLocation: input.deliveryLocation ?? null,
        requiredBy: input.requiredBy ?? null,
        customizationDetails: input.customizationDetails ?? null,
        notes: input.notes ?? null,
        fileKeys: JSON.stringify(input.fileKeys),
        preferredLang: input.preferredLang,
        consent: true,
      })
      .returning({ id: schema.quoteRequests.id });
    if (!inserted) throw new ORPCError("INTERNAL_SERVER_ERROR");

    const requestNumber = formatRequestNumber(inserted.id);
    await db
      .update(schema.quoteRequests)
      .set({ requestNumber })
      .where(eq(schema.quoteRequests.id, inserted.id));

    const rows: Array<[string, string | undefined]> = [
      ["Request number", requestNumber],
      ["Name", input.name],
      ["Company", input.company],
      ["Email", email],
      ["Phone", input.phone],
      ["WhatsApp", input.whatsapp],
      ["Product / service", input.subject],
      ["Product page", productSlug ? `${SITE_URL}/marketplace/${productSlug}` : undefined],
      ["Quantity", input.quantity],
      ["Event date", input.eventDate],
      ["Delivery location", input.deliveryLocation],
      ["Required by", input.requiredBy],
      ["Customization", input.customizationDetails],
      ["Notes", input.notes],
      ["Attached files", input.fileKeys.length ? `${input.fileKeys.length} (open in the admin dashboard)` : undefined],
      ["Preferred language", input.preferredLang],
    ];

    // Internal notification — the request is already stored, so a mail failure never fails the submit.
    const routing = deskRouting("contact");
    try {
      const { html, text } = renderBrandedEmail({
        lang: "en",
        preheader: `New quote request ${requestNumber} from ${input.name}`,
        heading: "New quote request",
        subheading: requestNumber,
        details: { title: "Request", rows: rows.map(([label, value]) => ({ label, value })) },
        cta: { label: "Open in admin dashboard", url: `${SITE_URL}/admin/quote-requests` },
      });
      const delivery = await sendEmail({
        from: routing.from,
        to: routing.to,
        subject: `New quote request ${requestNumber} — ${input.name}`,
        html,
        text,
        replyTo: email,
      });
      if (!delivery.sent) {
        console.error(`[quote-requests] ${requestNumber} stored but NOT emailed — ${delivery.reason ?? "unknown"}`);
      }
    } catch (err) {
      console.error(`[quote-requests] ${requestNumber} notification threw: ${err instanceof Error ? err.message : err}`);
    }

    // Customer confirmation, best-effort, in their language. No response-time promise.
    try {
      const ar = input.preferredLang === "ar";
      const { html, text } = renderBrandedEmail({
        lang: input.preferredLang,
        preheader: ar ? `استلمنا طلب عرض السعر ${requestNumber}` : `We received your quote request ${requestNumber}`,
        heading: ar ? "استلمنا طلب عرض السعر" : "We received your quote request",
        paragraphs: ar
          ? [
              `مرحباً ${input.name}،`,
              "شكراً لتواصلك مع Saltus ONE. سيراجع فريقنا طلبك ويتواصل معك بخصوص عرض السعر.",
            ]
          : [
              `Hello ${input.name},`,
              "Thank you for contacting Saltus ONE. Our team will review your request and contact you about your quotation.",
            ],
        highlight: {
          label: ar ? "رقم الطلب" : "Request number",
          value: requestNumber,
          note: ar ? "يرجى ذكر هذا الرقم عند أي متابعة." : "Please quote this number in any follow-up.",
        },
        details: {
          title: ar ? "ملخص الطلب" : "Request summary",
          rows: [
            { label: ar ? "المنتج / الخدمة" : "Product / service", value: input.subject },
            { label: ar ? "الكمية" : "Quantity", value: input.quantity },
            { label: ar ? "تاريخ الفعالية" : "Event date", value: input.eventDate },
            { label: ar ? "موقع التسليم" : "Delivery location", value: input.deliveryLocation },
          ],
        },
        outro: [
          ar
            ? `لأي تعديل على الطلب، يمكنك الرد على هذه الرسالة أو مراسلتنا على ${SUPPORT_EMAIL}.`
            : `To change anything in your request, reply to this email or write to ${SUPPORT_EMAIL}.`,
        ],
        signature: ["Saltus ONE", SITE_URL],
      });
      await sendEmail({
        from: routing.from,
        to: email,
        subject: ar ? `استلمنا طلبك ${requestNumber} – Saltus ONE` : `Quote request ${requestNumber} received – Saltus ONE`,
        html,
        text,
        replyTo: SUPPORT_EMAIL,
      });
    } catch (err) {
      console.error(`[quote-requests] ${requestNumber} confirmation threw: ${err instanceof Error ? err.message : err}`);
    }

    return { ok: true as const, requestNumber };
  }),
};
