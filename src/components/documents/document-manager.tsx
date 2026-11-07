"use client";

import * as React from "react";
import { Download, FileText, Trash2, Upload } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { EmptyState } from "@/components/ui/empty-state";
import { Select } from "@/components/ui/input";
import { deleteDocumentAction, getDocumentUrlAction, recordDocumentAction } from "@/app/actions/documents";
import { ALLOWED_DOCUMENT_TYPES, DOCUMENT_KINDS, MAX_DOCUMENT_BYTES } from "@/lib/constants";
import { createClient } from "@/lib/supabase/client";
import { formatBytes, formatDate } from "@/lib/utils";
import type { DocumentKind, DocumentRecord } from "@/types/database";

/**
 * Upload + list for resumes and application documents.
 * Files go straight from the browser to the private Storage bucket under `{userId}/…`
 * (Storage RLS enforces ownership); the server action then stores the metadata row.
 */
export function DocumentManager({
  userId, documents, applicationId, defaultKind = "other",
}: { userId: string; documents: DocumentRecord[]; applicationId?: string; defaultKind?: DocumentKind }) {
  const inputRef = React.useRef<HTMLInputElement>(null);
  const [kind, setKind] = React.useState<DocumentKind>(defaultKind);
  const [uploading, setUploading] = React.useState(false);
  const [deleting, setDeleting] = React.useState<DocumentRecord | undefined>();

  async function onFile(file: File) {
    if (!ALLOWED_DOCUMENT_TYPES.includes(file.type)) return toast.error("Upload a PDF, Word, text or image file.");
    if (file.size > MAX_DOCUMENT_BYTES) return toast.error("Files must be 10 MB or smaller.");

    setUploading(true);
    const safeName = file.name.replace(/[^\w.\- ]+/g, "_").slice(-120);
    const path = `${userId}/${crypto.randomUUID()}-${safeName}`;
    try {
      const supabase = createClient();
      const { error } = await supabase.storage.from("documents").upload(path, file, { contentType: file.type, upsert: false });
      if (error) throw new Error("Upload failed. Please try again.");
      const result = await recordDocumentAction({
        storage_path: path, file_name: file.name, mime_type: file.type, size_bytes: file.size, kind,
        application_id: applicationId ?? null,
      });
      if (result.ok) toast.success(result.message);
      else toast.error(result.error);
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Upload failed.");
    } finally {
      setUploading(false);
      if (inputRef.current) inputRef.current.value = "";
    }
  }

  async function open(doc: DocumentRecord) {
    const r = await getDocumentUrlAction(doc.id);
    if (r.ok && r.data) window.location.assign(r.data.url);
    else if (!r.ok) toast.error(r.error);
  }

  return (
    <div className="flex flex-col gap-space-md">
      <div className="flex flex-wrap items-center gap-space-sm">
        <Select aria-label="Document type" value={kind} onChange={(e) => setKind(e.target.value as DocumentKind)} className="w-auto min-w-36">
          {DOCUMENT_KINDS.map((k) => <option key={k.value} value={k.value}>{k.label}</option>)}
        </Select>
        <input
          ref={inputRef}
          type="file"
          className="sr-only"
          aria-label="Choose a file to upload"
          accept={ALLOWED_DOCUMENT_TYPES.join(",")}
          onChange={(e) => e.target.files?.[0] && onFile(e.target.files[0])}
        />
        <Button onClick={() => inputRef.current?.click()} loading={uploading}>
          <Upload className="size-4" aria-hidden /> Upload file
        </Button>
        <span className="font-body-sm text-body-sm text-on-surface-variant">PDF, Word, text or image · up to 10 MB</span>
      </div>

      {documents.length === 0 ? (
        <EmptyState icon={<FileText />} title="No documents yet" description="Upload a resume or any file related to this search." className="rounded-xl border border-dashed border-hairline-strong" />
      ) : (
        <ul className="divide-y divide-hairline rounded-xl border border-hairline">
          {documents.map((d) => (
            <li key={d.id} className="flex items-center gap-space-md px-space-md py-3">
              <FileText className="size-5 shrink-0 text-outline" aria-hidden />
              <div className="min-w-0 flex-1">
                <p className="truncate font-label-md text-label-md text-on-surface">{d.file_name}</p>
                <p className="font-body-sm text-body-sm text-on-surface-variant">
                  {DOCUMENT_KINDS.find((k) => k.value === d.kind)?.label} · {formatBytes(d.size_bytes)} · {formatDate(d.created_at)}
                </p>
              </div>
              <Button variant="ghost" size="sm" aria-label={`Download ${d.file_name}`} onClick={() => open(d)}><Download className="size-4" /></Button>
              <Button variant="ghost" size="sm" aria-label={`Delete ${d.file_name}`} onClick={() => setDeleting(d)}><Trash2 className="size-4" /></Button>
            </li>
          ))}
        </ul>
      )}

      <ConfirmDialog
        open={Boolean(deleting)}
        onOpenChange={(o) => !o && setDeleting(undefined)}
        title="Delete document?"
        description={`"${deleting?.file_name ?? ""}" will be permanently removed.`}
        onConfirm={async () => {
          if (!deleting) return;
          const r = await deleteDocumentAction(deleting.id);
          if (r.ok) { toast.success(r.message); setDeleting(undefined); } else toast.error(r.error);
        }}
      />
    </div>
  );
}
