import { useEffect, useState } from "react";
import { Link } from "wouter";
import { Download, Loader2, Paperclip } from "lucide-react";
import { AdminLayout } from "../components/admin/admin-layout";
import { AdminProtectedRoute } from "../components/admin/admin-protected-route";
import { Badge } from "../components/ui/badge";
import { Button } from "../components/ui/button";
import { Input } from "../components/ui/input";
import { Select } from "../components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "../components/ui/table";
import {
  QUOTE_REQUEST_STATUSES,
  downloadQuoteRequestsCsv,
  useAdminQuoteRequests,
  type QuoteRequestStatus,
} from "../queries/admin-quote-requests";
import { formatDateTime, statusVariant, titleCase } from "../lib/admin-format";

function QuoteRequestsContent() {
  const [status, setStatus] = useState<QuoteRequestStatus | "">("");
  const [search, setSearch] = useState("");
  const [exporting, setExporting] = useState(false);
  const list = useAdminQuoteRequests({ status: status || undefined, search: search.trim() || undefined });
  const counts = list.data?.counts ?? {};
  const total = Object.values(counts).reduce((a, b) => a + b, 0);

  async function exportCsv() {
    setExporting(true);
    try {
      await downloadQuoteRequestsCsv(status || undefined);
    } finally {
      setExporting(false);
    }
  }

  return (
    <AdminLayout title="Quote Requests">
      <div className="mb-4 flex flex-wrap items-center gap-3">
        <Select value={status} onChange={(e) => setStatus(e.target.value as QuoteRequestStatus | "")} className="w-64">
          <option value="">All statuses ({total})</option>
          {QUOTE_REQUEST_STATUSES.map((s) => (
            <option key={s} value={s}>
              {titleCase(s)} ({counts[s] ?? 0})
            </option>
          ))}
        </Select>
        <Input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search number, name, email, company…"
          className="w-72"
        />
        <Button onClick={exportCsv} disabled={exporting} className="ms-auto rounded-full bg-[#FF6B00] text-white hover:bg-[#FF8A3D]">
          {exporting ? <Loader2 className="animate-spin" /> : <Download />} Export CSV
        </Button>
      </div>

      {list.isPending ? (
        <Loader2 className="animate-spin text-[#FF6B00]" />
      ) : list.isError ? (
        <p className="text-sm text-red-400">Could not load quote requests.</p>
      ) : !list.data.rows.length ? (
        <p className="text-sm text-[#B9C2D0]">No quote requests yet.</p>
      ) : (
        <div className="overflow-x-auto rounded-2xl border border-white/10 bg-white/[0.04]">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Number</TableHead>
                <TableHead>Customer</TableHead>
                <TableHead>Product / service</TableHead>
                <TableHead>Qty</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Received</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {list.data.rows.map((r) => (
                <TableRow key={r.id}>
                  <TableCell>
                    <Link href={`/admin/quote-requests/${r.id}`} className="font-semibold text-white hover:text-[#FF8A3D]">
                      {r.requestNumber}
                    </Link>
                    {r.fileCount > 0 && <Paperclip size={12} className="ml-2 inline text-white/50" />}
                  </TableCell>
                  <TableCell className="text-xs">
                    <div className="font-medium text-white">{r.name}</div>
                    <div className="text-white/50" dir="ltr">{r.email}</div>
                  </TableCell>
                  <TableCell className="max-w-xs truncate text-xs">{r.subject}</TableCell>
                  <TableCell className="text-xs">{r.quantity ?? "—"}</TableCell>
                  <TableCell>
                    <Badge variant={statusVariant(r.status)}>{titleCase(r.status)}</Badge>
                  </TableCell>
                  <TableCell className="text-xs">{formatDateTime(r.createdAt)}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      )}
    </AdminLayout>
  );
}

export default function AdminQuoteRequestsPage() {
  useEffect(() => {
    document.title = "Quote Requests — Admin — Saltus ONE";
  }, []);
  return (
    <AdminProtectedRoute>
      <QuoteRequestsContent />
    </AdminProtectedRoute>
  );
}
