import { useEffect, useState } from "react";
import { useParams } from "wouter";
import { Loader2, Mail, MessageCircle, Paperclip, Phone } from "lucide-react";
import { AdminLayout } from "../components/admin/admin-layout";
import { AdminProtectedRoute } from "../components/admin/admin-protected-route";
import { Badge } from "../components/ui/badge";
import { Button } from "../components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "../components/ui/card";
import { Select } from "../components/ui/select";
import { Textarea } from "../components/ui/textarea";
import {
  QUOTE_REQUEST_STATUSES,
  useAdminQuoteRequest,
  useAssignQuoteRequestSupplier,
  useUpdateQuoteRequestNotes,
  useUpdateQuoteRequestStatus,
  type QuoteRequestStatus,
} from "../queries/admin-quote-requests";
import { useAdminSuppliers } from "../queries/admin-suppliers";
import { formatDate, formatDateTime, statusVariant, titleCase } from "../lib/admin-format";

function Row({ label, value }: { label: string; value?: string | null }) {
  if (!value) return null;
  return (
    <div className="grid grid-cols-[10rem_1fr] gap-3 border-b border-white/5 py-2 text-sm last:border-0">
      <dt className="text-white/50">{label}</dt>
      <dd className="whitespace-pre-wrap break-words text-white">{value}</dd>
    </div>
  );
}

function SupplierAssign({ id, current }: { id: number; current: number | null }) {
  const suppliers = useAdminSuppliers();
  const assign = useAssignQuoteRequestSupplier();
  return (
    <Card>
      <CardHeader>
        <CardTitle>Supplier (internal)</CardTitle>
      </CardHeader>
      <CardContent className="space-y-2">
        <Select
          value={current ?? ""}
          disabled={assign.isPending || suppliers.isPending}
          onChange={(e) => assign.mutate({ id, supplierId: e.target.value ? Number(e.target.value) : null })}
        >
          <option value="">Not assigned</option>
          {(suppliers.data ?? []).map((s) => (
            <option key={s.id} value={s.id}>
              {s.nameEn}
            </option>
          ))}
        </Select>
        <p className="text-xs text-white/40">Never shown to the customer. Saltus ONE is the only visible seller.</p>
      </CardContent>
    </Card>
  );
}

function DetailContent({ id }: { id: number }) {
  const q = useAdminQuoteRequest(id);
  const setStatus = useUpdateQuoteRequestStatus();
  const saveNotes = useUpdateQuoteRequestNotes();
  const [notes, setNotes] = useState<string | null>(null);

  if (q.isPending) {
    return (
      <AdminLayout title="Quote Request">
        <Loader2 className="animate-spin text-[#FF6B00]" />
      </AdminLayout>
    );
  }
  if (q.isError || !q.data) {
    return (
      <AdminLayout title="Quote Request">
        <p className="text-sm text-red-400">Quote request not found.</p>
      </AdminLayout>
    );
  }
  const r = q.data;
  const noteValue = notes ?? r.internalNotes ?? "";
  const waNumber = (r.whatsapp || r.phone).replace(/[^\d]/g, "");

  return (
    <AdminLayout title={r.requestNumber}>
      <div className="grid gap-6 lg:grid-cols-[1fr_22rem]">
        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Request</CardTitle>
            </CardHeader>
            <CardContent>
              <dl>
                <Row label="Product / service" value={r.subject} />
                <Row label="Marketplace product" value={r.product ? `${r.product.nameEn} (${r.product.slug})` : null} />
                <Row label="Quantity" value={r.quantity} />
                <Row label="Event date" value={r.eventDate ? formatDate(r.eventDate) : null} />
                <Row label="Delivery location" value={r.deliveryLocation} />
                <Row label="Required by" value={r.requiredBy ? formatDate(r.requiredBy) : null} />
                <Row label="Customization" value={r.customizationDetails} />
                <Row label="Notes" value={r.notes} />
                <Row label="Preferred language" value={r.preferredLang === "ar" ? "Arabic" : "English"} />
                <Row label="Consent" value={r.consent ? "Given" : "Not given"} />
                <Row label="Received" value={formatDateTime(r.createdAt)} />
              </dl>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Attached files</CardTitle>
            </CardHeader>
            <CardContent>
              {r.files.length === 0 ? (
                <p className="text-sm text-white/50">No files attached.</p>
              ) : (
                <ul className="space-y-2">
                  {r.files.map((f) => (
                    <li key={f.key}>
                      <a
                        href={f.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-2 text-sm text-[#FF8A3D] hover:underline"
                      >
                        <Paperclip size={14} /> {f.name}
                      </a>
                    </li>
                  ))}
                </ul>
              )}
              <p className="mt-3 text-xs text-white/40">Links are private and expire after 10 minutes.</p>
            </CardContent>
          </Card>
        </div>

        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Customer</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2 text-sm">
              <p className="font-semibold text-white">{r.name}</p>
              {r.company && <p className="text-white/60">{r.company}</p>}
              <a href={`mailto:${r.email}`} className="flex items-center gap-2 text-[#FF8A3D]" dir="ltr">
                <Mail size={14} /> {r.email}
              </a>
              <a href={`tel:${r.phone}`} className="flex items-center gap-2 text-[#FF8A3D]" dir="ltr">
                <Phone size={14} /> {r.phone}
              </a>
              <a
                href={`https://wa.me/${waNumber}`}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-2 text-[#FF8A3D]"
                dir="ltr"
              >
                <MessageCircle size={14} /> WhatsApp {r.whatsapp || r.phone}
              </a>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center justify-between">
                Status <Badge variant={statusVariant(r.status)}>{titleCase(r.status)}</Badge>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <Select
                value={r.status}
                disabled={setStatus.isPending}
                onChange={(e) => setStatus.mutate({ id, status: e.target.value as QuoteRequestStatus })}
              >
                {QUOTE_REQUEST_STATUSES.map((s) => (
                  <option key={s} value={s}>
                    {titleCase(s)}
                  </option>
                ))}
              </Select>
            </CardContent>
          </Card>

          {r.canAssignSupplier && <SupplierAssign id={id} current={r.assignedSupplierId} />}

          <Card>
            <CardHeader>
              <CardTitle>Internal notes</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              <Textarea value={noteValue} onChange={(e) => setNotes(e.target.value)} rows={5} maxLength={5000} />
              <Button
                size="sm"
                className="rounded-full bg-[#FF6B00] text-white hover:bg-[#FF8A3D]"
                disabled={saveNotes.isPending || notes === null}
                onClick={() => saveNotes.mutate({ id, internalNotes: noteValue }, { onSuccess: () => setNotes(null) })}
              >
                {saveNotes.isPending ? <Loader2 className="animate-spin" /> : null} Save notes
              </Button>
              <p className="text-xs text-white/40">Internal only — never shown to the customer.</p>
            </CardContent>
          </Card>
        </div>
      </div>
    </AdminLayout>
  );
}

export default function AdminQuoteRequestDetailPage() {
  const { id } = useParams<{ id: string }>();
  useEffect(() => {
    document.title = "Quote Request — Admin — Saltus ONE";
  }, []);
  return (
    <AdminProtectedRoute>
      <DetailContent id={Number(id)} />
    </AdminProtectedRoute>
  );
}
