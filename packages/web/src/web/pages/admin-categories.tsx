import { useEffect, useState } from "react";
import { Loader2, Pencil, Plus, Trash2 } from "lucide-react";
import { Textarea } from "../components/ui/textarea";
import { client } from "../lib/api";
import { AdminLayout } from "../components/admin/admin-layout";
import { AdminProtectedRoute } from "../components/admin/admin-protected-route";
import { Input } from "../components/ui/input";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "../components/ui/table";
import { useAdminCategories, useCreateCategory, useDeleteCategory, useUpdateCategory } from "../queries/admin-categories";

function slugify(value: string) {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
}

type Cat = NonNullable<ReturnType<typeof useAdminCategories>["data"]>[number];

function CategoryEditor({ c, onDone }: { c: Cat; onDone: () => void }) {
  const update = useUpdateCategory();
  const [descEn, setDescEn] = useState(c.descriptionEn ?? "");
  const [descAr, setDescAr] = useState(c.descriptionAr ?? "");
  const [imageKey, setImageKey] = useState<string | null>(c.imageKey ?? null);
  const [uploading, setUploading] = useState(false);
  const [err, setErr] = useState("");

  async function upload(file: File) {
    setUploading(true);
    setErr("");
    try {
      const { url, key } = await client.uploads.presignProductImage({
        filename: file.name,
        contentType: file.type || "application/octet-stream",
      });
      const res = await fetch(url, { method: "PUT", body: file, headers: { "Content-Type": file.type } });
      if (!res.ok) throw new Error("Upload failed");
      setImageKey(key);
    } catch (e) {
      setErr(e instanceof Error ? e.message : "Upload failed");
    } finally {
      setUploading(false);
    }
  }

  return (
    <div className="grid gap-3 p-3 md:grid-cols-2">
      <label className="block text-xs text-white/60">
        Description (English)
        <Textarea value={descEn} maxLength={400} onChange={(e) => setDescEn(e.target.value)} className="mt-1" />
      </label>
      <label className="block text-xs text-white/60">
        Description (Arabic)
        <Textarea value={descAr} maxLength={400} dir="rtl" onChange={(e) => setDescAr(e.target.value)} className="mt-1" />
      </label>
      <div className="text-xs text-white/60">
        Category image {imageKey ? "(set)" : "(none — first product photo is used)"}
        <div className="mt-1 flex items-center gap-2">
          <input
            type="file"
            accept="image/*"
            disabled={uploading}
            onChange={(e) => e.target.files?.[0] && upload(e.target.files[0])}
            className="text-xs"
          />
          {uploading && <Loader2 size={14} className="animate-spin" />}
          {imageKey && (
            <button type="button" onClick={() => setImageKey(null)} className="text-red-300 hover:underline">
              Remove
            </button>
          )}
        </div>
      </div>
      <div className="flex items-end justify-end gap-2">
        {err && <span className="text-xs text-[#FF8A8A]">{err}</span>}
        <button type="button" onClick={onDone} className="rounded-full border border-white/20 px-4 py-1.5 text-sm text-white/70">
          Cancel
        </button>
        <button
          type="button"
          disabled={update.isPending || uploading}
          onClick={() =>
            update.mutate(
              { id: c.id, descriptionEn: descEn || null, descriptionAr: descAr || null, imageKey },
              { onSuccess: onDone, onError: (e) => setErr(e instanceof Error ? e.message : "Couldn't save") },
            )
          }
          className="rounded-full bg-[#FF6B00] px-4 py-1.5 text-sm font-semibold text-white disabled:opacity-50"
        >
          Save
        </button>
      </div>
    </div>
  );
}

function CategoriesContent() {
  const categories = useAdminCategories();
  const create = useCreateCategory();
  const remove = useDeleteCategory();
  const [nameEn, setNameEn] = useState("");
  const [nameAr, setNameAr] = useState("");
  const [error, setError] = useState("");
  const [editing, setEditing] = useState<number | null>(null);

  return (
    <AdminLayout title="Categories">
      <div className="mb-6 flex flex-wrap items-end gap-2">
        <Input placeholder="Name (English)" value={nameEn} onChange={(e) => setNameEn(e.target.value)} className="w-52" />
        <Input placeholder="Name (Arabic)" value={nameAr} onChange={(e) => setNameAr(e.target.value)} className="w-52" dir="rtl" />
        <button
          type="button"
          disabled={!nameEn || !nameAr || create.isPending}
          onClick={() =>
            create.mutate(
              { nameEn, nameAr, slug: slugify(nameEn) },
              { onSuccess: () => { setNameEn(""); setNameAr(""); } },
            )
          }
          className="flex items-center gap-1 rounded-full bg-[#FF6B00] px-4 py-2 text-sm font-semibold text-white hover:bg-[#FF8A3D] disabled:opacity-50"
        >
          <Plus size={14} /> Add
        </button>
      </div>

      {error && <p className="mb-3 text-sm text-[#FF8A8A]">{error}</p>}

      {categories.isPending ? (
        <Loader2 className="animate-spin text-[#FF6B00]" />
      ) : !categories.data?.length ? (
        <p className="text-sm text-[#B9C2D0]">No categories yet.</p>
      ) : (
        <div className="rounded-2xl border border-white/10 bg-white/[0.04]">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Name (EN)</TableHead>
                <TableHead>Name (AR)</TableHead>
                <TableHead>Slug</TableHead>
                <TableHead />
              </TableRow>
            </TableHeader>
            <TableBody>
              {categories.data.flatMap((c) => [
                <TableRow key={c.id}>
                  <TableCell className="font-medium text-white">{c.nameEn}</TableCell>
                  <TableCell dir="rtl">{c.nameAr}</TableCell>
                  <TableCell className="text-white/50">{c.slug}</TableCell>
                  <TableCell className="whitespace-nowrap">
                    <button
                      type="button"
                      aria-label="Edit"
                      onClick={() => setEditing(editing === c.id ? null : c.id)}
                      className="mr-3 text-white/40 hover:text-white"
                    >
                      <Pencil size={15} />
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        remove.mutate({ id: c.id }, { onError: (e) => setError(e instanceof Error ? e.message : "Couldn't delete") })
                      }
                      className="text-white/40 hover:text-red-300"
                    >
                      <Trash2 size={15} />
                    </button>
                  </TableCell>
                </TableRow>,
                ...(editing === c.id
                  ? [
                      <TableRow key={`${c.id}-edit`}>
                        <TableCell colSpan={4} className="bg-white/[0.03]">
                          <CategoryEditor c={c} onDone={() => setEditing(null)} />
                        </TableCell>
                      </TableRow>,
                    ]
                  : []),
              ])}
            </TableBody>
          </Table>
        </div>
      )}
    </AdminLayout>
  );
}

export default function AdminCategoriesPage() {
  useEffect(() => {
    document.title = "Categories — Admin — Saltus ONE";
  }, []);
  return (
    <AdminProtectedRoute>
      <CategoriesContent />
    </AdminProtectedRoute>
  );
}
