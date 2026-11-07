import { Mail, Building2, MessageCircle } from "lucide-react";
import { PageContainer, PageHeader } from "@/components/layout/page-header";

export const metadata = {
  title: "Contact & Support",
};

export default function ContactPage() {
  return (
    <PageContainer>
      <PageHeader
        title="Contact & Support"
        description="We're here to help you get the most out of CareerOS One."
      />

      <div className="grid max-w-3xl gap-space-md">

        {/* Introduction */}
        <section className="rounded-xl border border-hairline bg-surface-container-lowest p-space-lg">
          <div className="flex items-start gap-space-md">
            <div className="rounded-lg bg-surface-container p-3">
              <MessageCircle className="size-5 text-on-surface" />
            </div>

            <div>
              <h2 className="font-headline-md text-headline-md text-on-surface">
                How can we help?
              </h2>

              <p className="mt-2 font-body-md text-body-md text-on-surface-variant">
                Have a question, facing an issue, or want to share feedback?
                Get in touch with our support team.
              </p>
            </div>
          </div>
        </section>

        {/* Email Support */}
        <section className="rounded-xl border border-hairline bg-surface-container-lowest p-space-lg">
          <div className="flex items-center gap-space-md">
            <Mail className="size-5 text-on-surface-variant" />

            <div>
              <h2 className="font-label-lg text-label-lg text-on-surface">
                Email Support
              </h2>

            <a
              href="mailto:your-support-email@gmail.com"
              className="mt-1 inline-block font-body-md text-body-md text-primary hover:underline"
            >
              satpro.in@gmail.com
            </a>
            </div>
          </div>
        </section>

        {/* Developer Information */}
        <section className="rounded-xl border border-hairline bg-surface-container-lowest p-space-lg">
          <div className="flex items-center gap-space-md">
            <Building2 className="size-5 text-on-surface-variant" />

            <div>
              <h2 className="font-label-lg text-label-lg text-on-surface">
                Developed by
              </h2>

              <p className="mt-1 font-body-md text-body-md text-on-surface-variant">
                Satpro Technologies
              </p>
            </div>
          </div>
        </section>

        <p className="text-center font-body-sm text-body-sm text-on-surface-variant">
          Thank you for using CareerOS One.
        </p>
      </div>
    </PageContainer>
  );
}