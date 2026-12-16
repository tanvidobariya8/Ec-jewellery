import { z } from "zod";

import { apiSend } from "@/lib/api/client";

const signatureSchema = z.object({
  uploadUrl: z.string(),
  apiKey: z.string(),
  allowed_formats: z.string(),
  folder: z.string(),
  timestamp: z.number(),
  signature: z.string(),
  maxMb: z.number(),
});

const cloudinaryResponse = z.object({ secure_url: z.string() });

export type UploadedFile = { url: string; mime: string; name: string };

/**
 * Uploads one file straight to Cloudinary. `signPath` is the BE endpoint that signs the
 * upload for one fixed folder and set of formats (custom requests, review photos…).
 */
export async function uploadSignedFile(signPath: string, file: File): Promise<UploadedFile> {
  const sig = await apiSend(signPath, signatureSchema, { method: "POST" });
  if (file.size > sig.maxMb * 1024 * 1024) {
    throw new Error(`${file.name} is larger than ${sig.maxMb} MB.`);
  }
  const body = new FormData();
  body.append("file", file);
  body.append("api_key", sig.apiKey);
  body.append("allowed_formats", sig.allowed_formats);
  body.append("folder", sig.folder);
  body.append("timestamp", String(sig.timestamp));
  body.append("signature", sig.signature);
  const res = await fetch(sig.uploadUrl, { method: "POST", body });
  if (!res.ok) throw new Error(`${file.name} could not be uploaded. Please try another file.`);
  const data = cloudinaryResponse.parse(await res.json());
  // Some browsers leave HEIC photos without a type.
  const mime = file.type || (file.name.toLowerCase().endsWith(".heic") ? "image/heic" : "");
  return { url: data.secure_url, mime, name: file.name };
}
