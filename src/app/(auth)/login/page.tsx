import Link from "next/link";
import { LoginForm } from "@/components/auth/auth-forms";
import { safeNext } from "@/lib/action-helpers";

export const metadata = { title: "Sign in" };

export default async function LoginPage({ searchParams }: { searchParams: Promise<{ next?: string; error?: string }> }) {
  const { next, error } = await searchParams;
  return (
    <>
      <h1 className="font-headline-md text-headline-md text-primary">Welcome back</h1>
      <p className="mb-space-md mt-1 font-body-sm text-body-sm text-on-surface-variant">Sign in to your CareerOS workspace.</p>
      {error === "link" && (
        <p role="alert" className="mb-space-md rounded-lg border border-status-rose-line bg-status-rose-bg px-space-sm py-2 font-body-sm text-body-sm text-status-rose">
          That link has expired or was already used. Request a new one.
        </p>
      )}
      <LoginForm next={next ? safeNext(next) : undefined} />
      <p className="mt-space-md text-center font-body-sm text-body-sm text-on-surface-variant">
        New here? <Link href="/signup" className="font-semibold text-primary hover:underline">Create an account</Link>
      </p>
    </>
  );
}
