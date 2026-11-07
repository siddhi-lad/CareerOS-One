import { Brand } from "@/components/layout/brand";

/** Auth screens sit outside the application shell: no sidebar, no header. */
export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <main className="flex min-h-dvh flex-col items-center justify-center px-margin-mobile py-space-xl">
      <div className="mb-space-lg"><Brand /></div>
      <div className="w-full max-w-sm rounded-xl border border-hairline bg-surface-container-lowest p-space-lg">{children}</div>
    </main>
  );
}
