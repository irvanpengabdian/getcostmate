"use client";

import { ImagePlus, Loader2, Trash2, Upload } from "lucide-react";
import {
  useCallback,
  useEffect,
  useId,
  useRef,
  useState,
  type DragEvent,
} from "react";

const MAX_BYTES = 5 * 1024 * 1024;
const ACCEPT_TYPES = new Set(["image/jpeg", "image/png", "image/webp"]);

type Props = {
  name?: string;
  /** Nilai awal (mis. dari DB) untuk edit resep */
  defaultValue?: string | null;
};

export function RecipeCoverDropzone({
  name = "coverImageUrl",
  defaultValue = null,
}: Props) {
  const inputId = useId();
  const fileRef = useRef<HTMLInputElement>(null);
  const [url, setUrl] = useState(() => (defaultValue?.trim() ? defaultValue.trim() : ""));
  const [preview, setPreview] = useState<string | null>(() =>
    defaultValue?.trim() ? defaultValue.trim() : null,
  );
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [dragOver, setDragOver] = useState(false);

  useEffect(() => {
    return () => {
      if (preview?.startsWith("blob:")) URL.revokeObjectURL(preview);
    };
  }, [preview]);

  const clearPreviewBlob = useCallback(() => {
    setPreview((prev) => {
      if (prev?.startsWith("blob:")) URL.revokeObjectURL(prev);
      return null;
    });
  }, []);

  const applyRemoteUrl = useCallback((next: string) => {
    clearPreviewBlob();
    setUrl(next);
    setPreview(next);
    setError(null);
  }, [clearPreviewBlob]);

  const clearAll = useCallback(() => {
    setUrl("");
    clearPreviewBlob();
    setError(null);
    if (fileRef.current) fileRef.current.value = "";
  }, [clearPreviewBlob]);

  async function uploadFile(file: File) {
    setError(null);
    if (!ACCEPT_TYPES.has(file.type)) {
      setError("Gunakan JPEG, PNG, atau WebP.");
      return;
    }
    if (file.size > MAX_BYTES) {
      setError("Ukuran maksimal 5 MB.");
      return;
    }

    const blobPreview = URL.createObjectURL(file);
    clearPreviewBlob();
    setPreview(blobPreview);

    setBusy(true);
    try {
      const res = await fetch("/api/storage/presign-upload", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ contentType: file.type }),
      });
      const data = (await res.json().catch(() => ({}))) as {
        error?: string;
        message?: string;
        uploadUrl?: string;
        publicUrl?: string;
      };

      if (res.status === 503) {
        setError(
          data.message ??
            "Upload belum tersedia (atur Cloudflare R2 di server).",
        );
        URL.revokeObjectURL(blobPreview);
        setPreview(url || null);
        return;
      }

      if (!res.ok || !data.uploadUrl || !data.publicUrl) {
        setError(data.error ?? "Gagal meminta izin upload.");
        URL.revokeObjectURL(blobPreview);
        setPreview(url || null);
        return;
      }

      const put = await fetch(data.uploadUrl, {
        method: "PUT",
        body: file,
        headers: { "Content-Type": file.type },
      });

      if (!put.ok) {
        setError("Gagal mengunggah file. Periksa CORS bucket R2.");
        URL.revokeObjectURL(blobPreview);
        setPreview(url || null);
        return;
      }

      URL.revokeObjectURL(blobPreview);
      applyRemoteUrl(data.publicUrl);
    } catch {
      setError("Jaringan bermasalah. Coba lagi.");
      URL.revokeObjectURL(blobPreview);
      setPreview(url || null);
    } finally {
      setBusy(false);
    }
  }

  function onFileInput(e: React.ChangeEvent<HTMLInputElement>) {
    const f = e.target.files?.[0];
    if (f) void uploadFile(f);
  }

  function onDrop(e: DragEvent) {
    e.preventDefault();
    setDragOver(false);
    const f = e.dataTransfer.files?.[0];
    if (f) void uploadFile(f);
  }

  function onDragOver(e: DragEvent) {
    e.preventDefault();
    setDragOver(true);
  }

  function onDragLeave() {
    setDragOver(false);
  }

  return (
    <div className="space-y-2">
      <label className="ml-1 text-xs font-bold uppercase tracking-wider text-[#74777f] dark:text-muted-foreground">
        Foto produk (opsional)
      </label>
      <input type="hidden" name={name} value={url} readOnly />

      <div
        role="button"
        tabIndex={0}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            fileRef.current?.click();
          }
        }}
        onDrop={onDrop}
        onDragOver={onDragOver}
        onDragLeave={onDragLeave}
        className={`relative flex min-h-[160px] cursor-pointer flex-col items-center justify-center gap-3 rounded-2xl bg-[#f3f4f5] px-6 py-8 text-center transition-colors dark:bg-muted/50 ${
          dragOver
            ? "ring-2 ring-primary/40 ring-offset-2 ring-offset-background"
            : ""
        }`}
        onClick={() => !busy && fileRef.current?.click()}
      >
        <input
          ref={fileRef}
          id={inputId}
          type="file"
          accept="image/jpeg,image/png,image/webp"
          className="sr-only"
          onChange={onFileInput}
          disabled={busy}
        />

        {busy ? (
          <Loader2 className="h-10 w-10 animate-spin text-primary" aria-hidden />
        ) : preview ? (
          <div className="relative h-32 w-full max-w-xs overflow-hidden rounded-xl shadow-sm">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={preview}
              alt=""
              className="h-full w-full object-cover"
            />
          </div>
        ) : (
          <>
            <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-white shadow-sm dark:bg-card">
              <ImagePlus className="h-7 w-7 text-primary" strokeWidth={1.75} />
            </div>
            <div>
              <p className="text-sm font-semibold text-primary">
                Seret & lepas foto di sini
              </p>
              <p className="mt-1 text-xs text-muted-foreground">
                atau klik untuk memilih · JPEG, PNG, WebP · maks. 5 MB
              </p>
            </div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white px-3 py-1.5 text-xs font-medium text-muted-foreground shadow-sm dark:bg-card">
              <Upload className="h-3.5 w-3.5" aria-hidden />
              Upload
            </span>
          </>
        )}
      </div>

      {preview && !busy ? (
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            clearAll();
          }}
          className="inline-flex items-center gap-2 text-xs font-semibold text-destructive hover:underline"
        >
          <Trash2 className="h-3.5 w-3.5" aria-hidden />
          Hapus foto
        </button>
      ) : null}

      {error ? (
        <p className="text-sm font-medium text-destructive" role="alert">
          {error}
        </p>
      ) : null}
    </div>
  );
}
