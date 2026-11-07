import * as React from "react";
import { cn } from "@/lib/utils";

export const fieldClass =
  "w-full rounded-lg border border-[#e2e8f0] bg-surface-container-lowest font-body-md text-body-md text-on-surface placeholder:text-outline transition-colors duration-150 hover:border-hairline-strong focus-visible:border-primary focus-visible:outline focus-visible:outline-[1.5px] focus-visible:outline-offset-0 focus-visible:outline-primary disabled:cursor-not-allowed disabled:opacity-60 aria-[invalid=true]:border-status-rose";

export const Input = React.forwardRef<HTMLInputElement, React.InputHTMLAttributes<HTMLInputElement>>(
  ({ className, type = "text", ...props }, ref) => (
    <input ref={ref} type={type} className={cn(fieldClass, "h-[38px] px-3", className)} {...props} />
  ),
);
Input.displayName = "Input";

export const Textarea = React.forwardRef<HTMLTextAreaElement, React.TextareaHTMLAttributes<HTMLTextAreaElement>>(
  ({ className, ...props }, ref) => (
    <textarea ref={ref} className={cn(fieldClass, "min-h-[88px] resize-y px-3 py-2", className)} {...props} />
  ),
);
Textarea.displayName = "Textarea";

/** Native <select> keeps the control fully accessible and light; styled to match inputs. */
export const Select = React.forwardRef<HTMLSelectElement, React.SelectHTMLAttributes<HTMLSelectElement>>(
  ({ className, children, ...props }, ref) => (
    <select ref={ref} className={cn(fieldClass, "h-[38px] cursor-pointer px-3", className)} {...props}>
      {children}
    </select>
  ),
);
Select.displayName = "Select";
