import { ResetForm } from "@/components/auth/auth-forms";

export const metadata = { title: "Choose a new password" };

// Reached via the emailed link → /auth/callback creates a session → here. Protected by proxy.ts.
export default function ResetPage() {
  return (
    <>
      <h1 className="font-headline-md text-headline-md text-primary">Choose a new password</h1>
      <p className="mb-space-md mt-1 font-body-sm text-body-sm text-on-surface-variant">You'll be signed in once it's updated.</p>
      <ResetForm />
    </>
  );
}
