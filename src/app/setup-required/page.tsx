import { Brand } from "@/components/layout/brand";

export const metadata = { title: "Setup required" };

export default function SetupRequired() {
  return (
    <main className="mx-auto flex min-h-dvh max-w-xl flex-col justify-center gap-space-md px-margin-mobile py-space-xl">
      <Brand />
      <h1 className="font-headline-lg text-headline-lg text-primary">Connect Supabase to continue</h1>
      <p className="font-body-md text-body-md text-on-surface-variant">
        CareerOS isn't connected to a database yet. Nothing here is mocked — sign-in and data need a Supabase project.
      </p>
      <ol className="list-decimal space-y-2 pl-5 font-body-md text-body-md text-on-surface">
        <li>Create a project at supabase.com and run the SQL files in <code className="font-mono-meta text-mono-meta">supabase/migrations</code>.</li>
        <li>Copy <code className="font-mono-meta text-mono-meta">.env.example</code> to <code className="font-mono-meta text-mono-meta">.env.local</code>.</li>
        <li>Set <code className="font-mono-meta text-mono-meta">NEXT_PUBLIC_SUPABASE_URL</code> and <code className="font-mono-meta text-mono-meta">NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY</code>.</li>
        <li>Restart the dev server.</li>
      </ol>
      <p className="font-body-sm text-body-sm text-on-surface-variant">Full steps are in the README.</p>
    </main>
  );
}
