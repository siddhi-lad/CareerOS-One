import Link from "next/link";
import { ForgotForm } from "@/components/auth/auth-forms";

export const metadata = { title: "Reset password" };

export default function ForgotPage() {
  return (
    <>
      <h1 className="font-headline-md text-headline-md text-primary">Reset your password</h1>
      <p className="mb-space-md mt-1 font-body-sm text-body-sm text-on-surface-variant">We'll email you a link to choose a new one.</p>
      <ForgotForm />
      <p className="mt-space-md text-center font-body-sm text-body-sm">
        <Link href="/login" className="font-semibold text-primary hover:underline">Back to sign in</Link>
      </p>
    </>
  );
}
