import type { FieldValues, Path, UseFormSetError } from "react-hook-form";
import { toast } from "sonner";
import type { ActionResult } from "@/types/action";

/**
 * Shows server-side validation errors on the matching fields (or a toast for general failures).
 * Returns true when the action succeeded.
 */
export function handleResult<T extends FieldValues, D>(
  result: ActionResult<D>, setError?: UseFormSetError<T>, opts: { silent?: boolean } = {},
): result is Extract<ActionResult<D>, { ok: true }> {
  if (result.ok) {
    if (result.message && !opts.silent) toast.success(result.message);
    return true;
  }
  if (result.fieldErrors && setError) {
    for (const [key, message] of Object.entries(result.fieldErrors)) {
      if (key !== "_") setError(key as Path<T>, { message });
    }
  }
  toast.error(result.error);
  return false;
}

/** datetime-local value ("2026-11-06T14:30") → UTC ISO string, using the browser's timezone. */
export function localToIso(local: string | undefined): string {
  if (!local) return "";
  const d = new Date(local);
  return Number.isNaN(d.getTime()) ? "" : d.toISOString();
}

/** UTC ISO string → value for a datetime-local input in the browser's timezone. */
export function isoToLocal(iso: string | null | undefined): string {
  if (!iso) return "";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "";
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}
