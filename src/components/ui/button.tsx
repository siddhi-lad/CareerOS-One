import * as React from "react";
import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";
import { Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";

const buttonVariants = cva(
  "inline-flex shrink-0 items-center justify-center gap-space-xs whitespace-nowrap rounded-lg border font-label-md text-label-md transition-colors duration-150 disabled:pointer-events-none disabled:opacity-50",
  {
    variants: {
      variant: {
        primary: "border-primary bg-primary text-on-primary hover:bg-primary-container",
        secondary: "border-hairline bg-surface-container-lowest text-primary hover:border-hairline-strong hover:bg-surface-container-low",
        accent: "border-status-indigo bg-status-indigo text-on-primary hover:bg-on-secondary-fixed-variant",
        ghost: "border-transparent bg-transparent text-on-surface-variant hover:bg-surface-container hover:text-on-surface",
        danger: "border-hairline bg-surface-container-lowest text-status-rose hover:border-status-rose-line hover:bg-status-rose-bg",
      },
      size: {
        sm: "h-8 px-space-sm",
        md: "h-[38px] px-space-md",
        icon: "h-[38px] w-[38px]",
      },
    },
    defaultVariants: { variant: "secondary", size: "md" },
  },
);

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement>, VariantProps<typeof buttonVariants> {
  asChild?: boolean;
  loading?: boolean;
}

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, asChild, loading, disabled, children, type = "button", ...props }, ref) => {
    if (asChild) {
      return (
        <Slot ref={ref} className={cn(buttonVariants({ variant, size }), className)} {...props}>
          {children}
        </Slot>
      );
    }
    return (
      <button ref={ref} type={type} disabled={disabled || loading} className={cn(buttonVariants({ variant, size }), className)} {...props}>
        {loading && <Loader2 className="size-4 animate-spin" aria-hidden />}
        {children}
      </button>
    );
  },
);
Button.displayName = "Button";

export { buttonVariants };
