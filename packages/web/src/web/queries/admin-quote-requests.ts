import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { client, orpc } from "../lib/api";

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
export type QuoteRequestStatus = (typeof QUOTE_REQUEST_STATUSES)[number];

export function useAdminQuoteRequests(input: { status?: QuoteRequestStatus; search?: string }) {
  return useQuery(orpc.admin.quoteRequests.list.queryOptions({ input }));
}

export function useAdminQuoteRequest(id: number | undefined) {
  return useQuery(orpc.admin.quoteRequests.get.queryOptions({ input: { id: id ?? 0 }, enabled: Boolean(id) }));
}

export function useUpdateQuoteRequestStatus() {
  const qc = useQueryClient();
  return useMutation(
    orpc.admin.quoteRequests.updateStatus.mutationOptions({
      onSuccess: () => qc.invalidateQueries({ queryKey: orpc.admin.quoteRequests.key() }),
    }),
  );
}

export function useUpdateQuoteRequestNotes() {
  const qc = useQueryClient();
  return useMutation(
    orpc.admin.quoteRequests.updateNotes.mutationOptions({
      onSuccess: () => qc.invalidateQueries({ queryKey: orpc.admin.quoteRequests.key() }),
    }),
  );
}

export function useAssignQuoteRequestSupplier() {
  const qc = useQueryClient();
  return useMutation(
    orpc.admin.quoteRequests.assignSupplier.mutationOptions({
      onSuccess: () => qc.invalidateQueries({ queryKey: orpc.admin.quoteRequests.key() }),
    }),
  );
}

/** Downloads the CSV export in the browser. */
export async function downloadQuoteRequestsCsv(status?: QuoteRequestStatus) {
  const { filename, csv } = await client.admin.quoteRequests.exportCsv({ status });
  const url = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8" }));
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}
