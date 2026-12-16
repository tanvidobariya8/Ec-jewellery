import { apiFetch } from "@/lib/api/client";
import { type UploadedFile, uploadSignedFile } from "@/lib/api/uploads";
import { NOT_SURE } from "@/lib/constants";
import type { CustomInquiryValues } from "@/lib/validations/custom-inquiry";

export type InquiryFile = UploadedFile;

/** Uploads one reference file straight to Cloudinary (signed by the BE). */
export const uploadInquiryFile = (file: File) =>
  uploadSignedFile("/custom-inquiries/uploads/sign", file);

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
