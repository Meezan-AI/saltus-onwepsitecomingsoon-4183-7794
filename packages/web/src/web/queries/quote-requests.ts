import { useMutation } from "@tanstack/react-query";
import { client, orpc } from "../lib/api";

export const QUOTE_FILE_MAX_BYTES = 10 * 1024 * 1024;
export const QUOTE_FILE_MAX_COUNT = 5;
export const QUOTE_FILE_ACCEPT = ".pdf,.png,.jpg,.jpeg,.webp,.svg,.zip,.ai,.eps,.doc,.docx,.xls,.xlsx";

/** Uploads one customer file to a private signed slot and returns its storage key. */
export async function uploadQuoteFile(file: File): Promise<string> {
  const { url, key } = await client.quoteRequests.presignFile({
    filename: file.name,
    contentType: file.type,
    size: file.size,
  });
  const res = await fetch(url, { method: "PUT", body: file, headers: { "Content-Type": file.type } });
  if (!res.ok) throw new Error("upload_failed");
  return key;
}

export function useCreateQuoteRequest() {
  return useMutation(orpc.quoteRequests.create.mutationOptions());
}
