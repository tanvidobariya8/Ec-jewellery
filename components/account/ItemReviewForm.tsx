"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useState } from "react";
import { Controller, useForm } from "react-hook-form";
import { toast } from "sonner";

import { RatingInput } from "@/components/account/RatingInput";
import { FileUploadField } from "@/components/forms/FileUploadField";
import { Button } from "@/components/ui/Button";
import { FormField, Input, Textarea } from "@/components/ui/FormField";
import { createReview, uploadReviewPhoto } from "@/lib/api/account";
import { userMessage } from "@/lib/api/client";
import type { UploadedFile } from "@/lib/api/uploads";
import { REVIEWS } from "@/lib/constants";
import { reviewSchema, type ReviewValues } from "@/lib/validations/review";

type ItemReviewFormProps = {
  orderNumber: string;
  itemId: string;
  onDone: () => void;
  onCancel: () => void;
};

/** Star rating, text and up to 5 photos for one delivered piece. */
export function ItemReviewForm({ orderNumber, itemId, onDone, onCancel }: ItemReviewFormProps) {
  const [photos, setPhotos] = useState<UploadedFile[]>([]);
  const [uploading, setUploading] = useState(false);
  const {
    register,
    control,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<ReviewValues>({
    resolver: zodResolver(reviewSchema),
    defaultValues: { rating: 0, title: "", body: "" },
  });
  const id = (name: string) => `review-${itemId}-${name}`;

  const onSubmit = async (values: ReviewValues) => {
    try {
      await createReview(orderNumber, {
        orderItemId: itemId,
        rating: values.rating,
        title: values.title || undefined,
        body: values.body,
        photos: photos.map((p) => p.url),
      });
      toast.success("Thank you! Your review will appear once we have checked it.");
      onDone();
    } catch (error) {
      toast.error(userMessage(error, "We couldn't send your review. Please try again."));
    }
  };

  return (
    <form
      noValidate
      onSubmit={handleSubmit(onSubmit)}
      className="mt-4 space-y-5 border border-border bg-surface/40 p-5"
    >
      <FormField id={id("rating")} label="Your rating" error={errors.rating?.message}>
        <Controller
          control={control}
          name="rating"
          render={({ field }) => (
            <RatingInput
              id={id("rating")}
              value={field.value}
              onChange={field.onChange}
              invalid={!!errors.rating}
            />
          )}
        />
      </FormField>
      <FormField id={id("title")} label="Title" optional error={errors.title?.message}>
        <Input id={id("title")} aria-invalid={!!errors.title} {...register("title")} />
      </FormField>
      <FormField id={id("body")} label="Your review" error={errors.body?.message}>
        <Textarea
          id={id("body")}
          aria-invalid={!!errors.body}
          placeholder="How do you like your piece? How was the quality, fit and delivery?"
          {...register("body")}
        />
      </FormField>
      <div className="space-y-2">
        <p className="text-xs tracking-label uppercase">
          Photos <span className="text-muted normal-case">(optional)</span>
        </p>
        <FileUploadField
          files={photos}
          onChange={setPhotos}
          onUploadingChange={setUploading}
          upload={uploadReviewPhoto}
          maxFiles={REVIEWS.maxPhotos}
          accept={REVIEWS.photoTypes}
          label="Add photos of your jewellery"
          hint={`Up to ${REVIEWS.maxPhotos} photos · JPG, PNG, WEBP or HEIC · max 10 MB each`}
          typeError="Please use JPG, PNG, WEBP or HEIC photos."
        />
      </div>
      <div className="flex flex-wrap gap-3">
        <Button type="submit" size="sm" disabled={uploading} aria-busy={isSubmitting}>
          {isSubmitting ? "Sending…" : uploading ? "Uploading photos…" : "Submit review"}
        </Button>
        <Button type="button" variant="outline" size="sm" onClick={onCancel}>
          Cancel
        </Button>
      </div>
    </form>
  );
}
