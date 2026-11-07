"use client";

import { Toaster as Sonner } from "sonner";

export function Toaster() {
  return (
    <Sonner
      position="bottom-right"
      toastOptions={{
        classNames: {
          toast: "!rounded-xl !border !border-hairline !bg-surface-container-lowest !font-body-sm !text-on-surface !shadow-[0_4px_12px_-2px_rgba(17,19,21,0.06)]",
        },
      }}
    />
  );
}
