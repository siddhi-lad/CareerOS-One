import type { Metadata, Viewport } from "next";
import { Toaster } from "@/components/ui/sonner";
import "./globals.css";

export const metadata: Metadata = {
  title: { default: "CareerOS", template: "%s · CareerOS" },
  description: "Track opportunities, applications and interviews in one place.",
};
export const viewport: Viewport = { width: "device-width", initialScale: 1, themeColor: "#faf9f7" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="min-h-dvh bg-surface font-body-md text-body-md text-on-surface">
        {children}
        <Toaster />
      </body>
    </html>
  );
}
