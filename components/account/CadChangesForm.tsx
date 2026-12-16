"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { toast } from "sonner";

import { Button } from "@/components/ui/Button";
import { FormField, Textarea } from "@/components/ui/FormField";
import { requestCadChanges } from "@/lib/api/account";
import { userMessage } from "@/lib/api/client";
import { cadChangesSchema, type CadChangesValues } from "@/lib/validations/review";

type CadChangesFormProps = {
  orderNumber: string;
  cadId: string;
  onDone: () => void;
  onCancel: () => void;
};

/** "Request changes": tells the designers what to change; they send a new version. */
export function CadChangesForm({ orderNumber, cadId, onDone, onCancel }: CadChangesFormProps) {
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<CadChangesValues>({
    resolver: zodResolver(cadChangesSchema),
    defaultValues: { comment: "" },
  });
  const id = `cad-changes-${cadId}`;

  const onSubmit = async ({ comment }: CadChangesValues) => {
    try {
      await requestCadChanges(orderNumber, cadId, comment);
      toast.success("Thank you! Our designers will send you an updated design.");
      onDone();
    } catch (error) {
      toast.error(userMessage(error, "We couldn't send your request. Please try again."));
    }
  };

  return (
    <form noValidate onSubmit={handleSubmit(onSubmit)} className="mt-4 space-y-4">
      <FormField id={id} label="What should we change?" error={errors.comment?.message}>
        <Textarea
          id={id}
          aria-invalid={!!errors.comment}
          placeholder="e.g. a thinner band, a bigger centre stone, a different prong style…"
          {...register("comment")}
        />
      </FormField>
      <div className="flex flex-wrap gap-3">
        <Button type="submit" size="sm" aria-busy={isSubmitting}>
          {isSubmitting ? "Sending…" : "Send change request"}
        </Button>
        <Button type="button" variant="outline" size="sm" onClick={onCancel}>
          Cancel
        </Button>
      </div>
    </form>
  );
}
