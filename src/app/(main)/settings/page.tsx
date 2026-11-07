import { signOutAction } from "@/app/actions/auth";
import { DocumentManager } from "@/components/documents/document-manager";
import { PageContainer, PageHeader } from "@/components/layout/page-header";
import { PasswordForm, PreferencesForm, ProfileForm } from "@/components/settings/profile-forms";
import { Button } from "@/components/ui/button";
import { Card, CardHeader } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { pageContext } from "@/lib/page-context";
import { listDocuments } from "@/services/documents";

export const metadata = { title: "Settings" };

export default async function SettingsPage() {
  const { supabase, user, profile, prefs, tz } = await pageContext();
  const documents = (await listDocuments(supabase)).filter((d) => d.application_id === null);

  return (
    <PageContainer>
      <PageHeader title="Settings" description="Your profile, preferences and account." />
      <Tabs defaultValue="profile">
        <TabsList aria-label="Settings sections">
          <TabsTrigger value="profile">Profile</TabsTrigger>
          <TabsTrigger value="preferences">Preferences</TabsTrigger>
          <TabsTrigger value="documents">Documents</TabsTrigger>
          <TabsTrigger value="account">Account</TabsTrigger>
        </TabsList>

        <TabsContent value="profile">
          <Card className="max-w-3xl p-space-lg">
            <CardHeader title="Profile" description="How you appear in CareerOS." className="mb-space-md" />
            <ProfileForm
              email={user.email}
              initial={{
                full_name: profile?.full_name ?? "", headline: profile?.headline ?? "", location: profile?.location ?? "",
                bio: profile?.bio ?? "", timezone: tz,
              }}
            />
          </Card>
        </TabsContent>

        <TabsContent value="preferences">
          <Card className="max-w-3xl p-space-lg">
            <CardHeader title="Preferences" className="mb-space-md" />
            <PreferencesForm initial={prefs} />
          </Card>
        </TabsContent>

        <TabsContent value="documents">
          <Card className="max-w-3xl p-space-lg">
            <CardHeader title="Resume & documents" description="Files not tied to a single application. Attach files to a specific application from its page." className="mb-space-md" />
            <DocumentManager userId={user.id} documents={documents} defaultKind="resume" />
          </Card>
        </TabsContent>

        <TabsContent value="account">
          <div className="flex max-w-3xl flex-col gap-gutter">
            <Card className="p-space-lg">
              <CardHeader title="Password" className="mb-space-md" />
              <PasswordForm />
            </Card>
            <Card className="p-space-lg">
              <CardHeader title="Sign out" description={`Signed in as ${user.email}`} className="mb-space-md" />
              <form action={signOutAction}><Button type="submit">Sign out</Button></form>
            </Card>
          </div>
        </TabsContent>
      </Tabs>
    </PageContainer>
  );
}
