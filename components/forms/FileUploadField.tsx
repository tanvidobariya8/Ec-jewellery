"use client";

import { FileText, ImagePlus, Loader2, X } from "lucide-react";
import Image from "next/image";
import { useState } from "react";
import { type Accept, useDropzone } from "react-dropzone";
import { toast } from "sonner";

import { userMessage } from "@/lib/api/client";
import type { UploadedFile } from "@/lib/api/uploads";
import { cn } from "@/lib/utils";

type FileUploadFieldProps = {
  files: UploadedFile[];
  onChange: (files: UploadedFile[]) => void;
  onUploadingChange: (uploading: boolean) => void;
  upload: (file: File) => Promise<UploadedFile>;
  maxFiles: number;
  accept: Accept;
  /** Accessible name of the file input. */
  label: string;
  /** Shown under the drop zone, e.g. "Up to 5 photos · JPG or PNG · max 10 MB each". */
  hint: string;
  /** Toast when a file of the wrong type is dropped. */
  typeError: string;
};

/** Drop zone whose files upload straight away (signed Cloudinary uploads), with previews. */
export function FileUploadField({
  files,
  onChange,
  onUploadingChange,
  upload,
  maxFiles,
  accept,
  label,
  hint,
  typeError,
}: FileUploadFieldProps) {
  const [uploading, setUploading] = useState(0);
  const room = maxFiles - files.length - uploading;

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    accept,
    disabled: room <= 0,
    onDrop: async (accepted, rejected) => {
      if (rejected.length) toast.error(typeError);
      const batch = accepted.slice(0, Math.max(room, 0));
      if (accepted.length > batch.length) toast.error(`You can attach up to ${maxFiles} files.`);
      if (!batch.length) return;
      setUploading((n) => n + batch.length);
      onUploadingChange(true);
      const results = await Promise.allSettled(batch.map(upload));
      const done = results.flatMap((r) => (r.status === "fulfilled" ? [r.value] : []));
      results.forEach((r) => {
        if (r.status === "rejected") {
          toast.error(
            userMessage(r.reason, r.reason instanceof Error ? r.reason.message : "Upload failed."),
          );
        }
      });
      onChange([...files, ...done]);
      setUploading((n) => {
        const next = n - batch.length;
        onUploadingChange(next > 0);
        return next;
      });
    },
  });

  return (
    <div className="space-y-3">
      <div
        {...getRootProps({
          className: cn(
            "flex cursor-pointer flex-col items-center justify-center gap-2 border border-dashed border-border bg-white/60 px-4 py-8 text-center text-sm transition-colors duration-300 hover:border-primary focus-visible:border-primary focus-visible:outline-none",
            isDragActive && "border-primary bg-surface",
            room <= 0 && "cursor-not-allowed opacity-50",
          ),
        })}
      >
        <input {...getInputProps({ "aria-label": label })} />
        {uploading > 0 ? (
          <Loader2 aria-hidden="true" className="size-6 animate-spin text-primary" />
        ) : (
          <ImagePlus aria-hidden="true" className="size-6 text-primary" />
        )}
        <p>{uploading > 0 ? "Uploading…" : "Drop files here or click to choose"}</p>
        <p className="text-xs text-muted">{hint}</p>
      </div>
      {files.length > 0 && (
        <ul className="flex flex-wrap gap-3">
          {files.map((file) => (
            <li key={file.url} className="relative size-20 border border-border bg-surface">
              {file.mime.startsWith("image/") && file.mime !== "image/heic" ? (
                <Image
                  src={file.url}
                  alt={file.name}
                  fill
                  unoptimized
                  sizes="80px"
                  className="object-cover"
                />
              ) : (
                <span className="flex size-full flex-col items-center justify-center gap-1 p-1 text-center text-[10px] break-all text-muted">
                  <FileText aria-hidden="true" className="size-5" />
                  <span className="line-clamp-2">{file.name}</span>
                </span>
              )}
              <button
                type="button"
                aria-label={`Remove ${file.name}`}
                onClick={() => onChange(files.filter((f) => f.url !== file.url))}
                className="absolute -top-2 -right-2 inline-flex size-6 items-center justify-center rounded-full bg-foreground text-background"
              >
                <X aria-hidden="true" className="size-3" />
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
