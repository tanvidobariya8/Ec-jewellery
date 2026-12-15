import { z } from "zod";

import { apiFetch, apiSend } from "@/lib/api/client";
import { NOT_SURE } from "@/lib/constants";
import type { CustomInquiryValues } from "@/lib/validations/custom-inquiry";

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

export type InquiryFile = { url: string; mime: string; name: string };

/** Uploads one reference file straight to Cloudinary (signed by the BE). */
export async function uploadInquiryFile(file: File): Promise<InquiryFile> {
  const sig = await apiSend("/custom-inquiries/uploads/sign", signatureSchema, {
    method: "POST",
  });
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

const orUndefined = (value: string | undefined) =>
  value && value !== NOT_SURE ? value : undefined;

/** BE: POST /api/v1/custom-inquiries */
export function submitCustomInquiry(values: CustomInquiryValues, files: InquiryFile[]) {
  return apiFetch<void>("/custom-inquiries", {
    method: "POST",
    body: JSON.stringify({
      name: values.name,
      email: values.email,
      phone: orUndefined(values.phone),
      jewelleryType: orUndefined(values.jewelleryType),
      metal: orUndefined(values.metal),
      stone: orUndefined(values.stone),
      budget: orUndefined(values.budget),
      notes: values.notes,
      files: files.map(({ url, mime }) => ({ url, mime })),
    }),
  });
}
