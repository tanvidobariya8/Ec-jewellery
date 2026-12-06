import { Loader2 } from "lucide-react";

/** Shown inside the admin frame while the next admin screen loads. */
export default function AdminLoading() {
  return (
    <div className="flex items-center gap-3 py-12 text-sm text-muted" role="status">
      <Loader2 aria-hidden="true" className="size-5 animate-spin" />
      Loading…
    </div>
  );
}
