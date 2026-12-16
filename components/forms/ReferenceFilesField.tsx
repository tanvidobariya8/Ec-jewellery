"use client";

import { FileUploadField } from "@/components/forms/FileUploadField";
import { type InquiryFile, uploadInquiryFile } from "@/lib/api/custom-inquiry";
import { CUSTOM_JEWELLERY } from "@/lib/constants";

type ReferenceFilesFieldProps = {
  files: InquiryFile[];
  onChange: (files: InquiryFile[]) => void;
  onUploadingChange: (uploading: boolean) => void;
};

/** Sketches / reference photos / PDFs for a custom request: dropped files upload straight away. */
export function ReferenceFilesField(props: ReferenceFilesFieldProps) {
  return (
    <FileUploadField
      {...props}
      upload={uploadInquiryFile}
      maxFiles={CUSTOM_JEWELLERY.maxFiles}
      accept={CUSTOM_JEWELLERY.fileTypes}
      label="Add sketches or reference photos"
      hint={`Up to ${CUSTOM_JEWELLERY.maxFiles} files · JPG, PNG, WEBP, HEIC or PDF · max 10 MB each`}
      typeError="Please use JPG, PNG, WEBP, HEIC or PDF files."
    />
  );
}
