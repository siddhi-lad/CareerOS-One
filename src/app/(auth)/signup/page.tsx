import Link from "next/link";
import { SignupForm } from "@/components/auth/auth-forms";

export const metadata = { title: "Create account" };

export default function SignupPage() {
  return (
    <>
      <h1 className="font-headline-md text-headline-md text-primary">Create your account</h1>
      <p className="mb-space-md mt-1 font-body-sm text-body-sm text-on-surface-variant">Start tracking your search in minutes.</p>
      <SignupForm />
      <p className="mt-space-md text-center font-body-sm text-body-sm text-on-surface-variant">
        Already have an account? <Link href="/login" className="font-semibold text-primary hover:underline">Sign in</Link>
      </p>
    </>
  );
}
