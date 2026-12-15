"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { CheckCircle2 } from "lucide-react";
import { useState } from "react";
import { Controller, useForm } from "react-hook-form";
import { toast } from "sonner";

import { ReferenceFilesField } from "@/components/forms/ReferenceFilesField";
import { Button } from "@/components/ui/Button";
import { FormField, Input, Textarea } from "@/components/ui/FormField";
import { SelectField } from "@/components/ui/SelectField";
import { userMessage } from "@/lib/api/client";
import { type InquiryFile, submitCustomInquiry } from "@/lib/api/custom-inquiry";
import { CONTACT, CUSTOM_JEWELLERY, METALS, NOT_SURE } from "@/lib/constants";
import { customInquirySchema, type CustomInquiryValues } from "@/lib/validations/custom-inquiry";

const options = (values: readonly string[]) =>
  [NOT_SURE, ...values].map((value) => ({ value, label: value }));
const TYPE_OPTIONS = options(CUSTOM_JEWELLERY.types);
const METAL_OPTIONS = options(METALS.map((m) => m.name));

const DEFAULTS: CustomInquiryValues = {
  name: "",
  email: "",
  phone: "",
  jewelleryType: NOT_SURE,
  metal: NOT_SURE,
  stone: "",
  budget: "",
  notes: "",
};

/** Custom jewellery request: the idea, preferences and up to 5 reference files. */
export function CustomInquiryForm() {
  const [files, setFiles] = useState<InquiryFile[]>([]);
  const [uploading, setUploading] = useState(false);
  const [sent, setSent] = useState(false);
  const {
    register,
    control,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<CustomInquiryValues>({
    resolver: zodResolver(customInquirySchema),
    defaultValues: DEFAULTS,
  });

  const onSubmit = async (values: CustomInquiryValues) => {
    try {
      await submitCustomInquiry(values, files);
      reset(DEFAULTS);
      setFiles([]);
      setSent(true);
    } catch (error) {
      toast.error(
        userMessage(error, `We couldn't send your request. Please email us at ${CONTACT.email}.`),
      );
    }
  };

  if (sent) {
    return (
      <div role="status" className="border border-border bg-surface p-8 text-center">
        <CheckCircle2
          aria-hidden="true"
          className="mx-auto size-10 text-primary"
          strokeWidth={1.2}
        />
        <h3 className="mt-4 text-2xl">Thank you, we have your request</h3>
        <p className="mt-3 text-sm text-muted">
          Our designers will reply by email within 1–2 business days with questions, a price
          estimate and the next steps for your free CAD design.
        </p>
        <Button variant="outline" className="mt-6" onClick={() => setSent(false)}>
          Send another request
        </Button>
      </div>
    );
  }

  const field = (name: keyof CustomInquiryValues) => ({
    id: `ci-${name}`,
    "aria-invalid": Boolean(errors[name]),
    "aria-describedby": errors[name] ? `ci-${name}-error` : undefined,
    ...register(name),
  });

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-6">
      <div className="grid gap-6 sm:grid-cols-2">
        <FormField id="ci-name" label="Name" error={errors.name?.message}>
          <Input autoComplete="name" {...field("name")} />
        </FormField>
        <FormField id="ci-email" label="Email" error={errors.email?.message}>
          <Input type="email" autoComplete="email" {...field("email")} />
        </FormField>
        <FormField id="ci-phone" label="Phone / WhatsApp" optional error={errors.phone?.message}>
          <Input type="tel" autoComplete="tel" {...field("phone")} />
        </FormField>
        <FormField id="ci-jewelleryType" label="Type of jewellery">
          <Controller
            control={control}
            name="jewelleryType"
            render={({ field: f }) => (
              <SelectField
                id="ci-jewelleryType"
                value={f.value}
                onChange={f.onChange}
                options={TYPE_OPTIONS}
              />
            )}
          />
        </FormField>
        <FormField id="ci-metal" label="Metal">
          <Controller
            control={control}
            name="metal"
            render={({ field: f }) => (
              <SelectField
                id="ci-metal"
                value={f.value}
                onChange={f.onChange}
                options={METAL_OPTIONS}
              />
            )}
          />
        </FormField>
        <FormField id="ci-stone" label="Stone" optional error={errors.stone?.message}>
          <Input placeholder="e.g. 1.5 ct oval lab-grown diamond" {...field("stone")} />
        </FormField>
      </div>
      <FormField id="ci-budget" label="Budget" optional error={errors.budget?.message}>
        <Input placeholder="e.g. €2,000 – €3,000" {...field("budget")} />
      </FormField>
      <FormField id="ci-notes" label="Describe your idea" error={errors.notes?.message}>
        <Textarea
          placeholder="Style, setting, ring size, engraving, the occasion… anything that helps us."
          {...field("notes")}
        />
      </FormField>
      <FormField id="ci-files" label="Sketches or reference photos" optional>
        <ReferenceFilesField files={files} onChange={setFiles} onUploadingChange={setUploading} />
      </FormField>
      <Button type="submit" loading={isSubmitting} disabled={uploading}>
        {uploading ? "Uploading files…" : isSubmitting ? "Sending…" : "Send my request"}
      </Button>
    </form>
  );
}
