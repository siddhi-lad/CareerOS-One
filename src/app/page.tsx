
import { Brand } from "@/components/layout/brand";
import Link from "next/link";
import {
  ArrowRight,
  BriefcaseBusiness,
  CalendarDays,
  ChartNoAxesCombined,
  CheckCircle2,
  ClipboardList,
  KanbanSquare,
  Search,
  Target,
} from "lucide-react";

export const metadata = {
  title: "CareerOS One | Your Career Journey, Organized",
  description:
    "Discover opportunities, manage applications, track interviews and organize your career journey with CareerOS One.",
};

const features = [
  {
    icon: Search,
    title: "Opportunity Discovery",
    description:
      "Save and organize job opportunities so promising roles never get lost.",
  },
  {
    icon: ClipboardList,
    title: "Application Management",
    description:
      "Keep application details, deadlines and progress organized in one place.",
  },
  {
    icon: KanbanSquare,
    title: "Visual Application Pipeline",
    description:
      "See where every application stands and track its progress at a glance.",
  },
  {
    icon: CalendarDays,
    title: "Interview & Deadline Calendar",
    description:
      "Keep track of upcoming interviews, reminders and important dates.",
  },
  {
    icon: ChartNoAxesCombined,
    title: "Career Analytics",
    description:
      "Understand your application activity and monitor your job-search progress.",
  },
  {
    icon: Target,
    title: "A Centralized Workspace",
    description:
      "Bring your career opportunities and application workflow together.",
  },
];

const workflow = [
  ["01", "Discover", "Find and save opportunities worth pursuing."],
  ["02", "Apply", "Organize your applications and details."],
  ["03", "Track", "Monitor progress, interviews and deadlines."],
  ["04", "Improve", "Review your activity and career progress."],
];

export default function Home() {
  return (
    <main className="min-h-screen bg-surface text-on-surface">
      {/* Navigation */}
      <header className="sticky top-0 z-50 border-b border-hairline bg-surface/95 backdrop-blur">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-4">
          <Brand href="/" />

          <nav className="hidden items-center gap-7 md:flex">
            <Link
              href="#features"
              className="font-label-md text-label-md text-on-surface-variant transition hover:text-primary"
            >
              Features
            </Link>
            <Link
              href="#how-it-works"
              className="font-label-md text-label-md text-on-surface-variant transition hover:text-primary"
            >
              How it works
            </Link>
            <Link
              href="/contact"
              className="font-label-md text-label-md text-on-surface-variant transition hover:text-primary"
            >
              Contact & Support
            </Link>
          </nav>

          <div className="flex items-center gap-3">
            <Link
              href="/login"
              className="hidden rounded-lg px-4 py-2 font-label-md text-label-md text-primary transition hover:bg-surface-container md:inline-flex"
            >
              Sign in
            </Link>
            <Link
              href="/signup"
              className="inline-flex items-center gap-2 rounded-lg bg-primary px-4 py-2.5 font-label-md text-label-md text-white transition hover:opacity-90"
            >
              Get Started
              <ArrowRight size={16} />
            </Link>
          </div>
        </div>
      </header>

      {/* Hero */}
      <section className="relative overflow-hidden">
        <div className="mx-auto grid max-w-7xl items-center gap-14 px-6 py-20 md:grid-cols-2 md:py-28">
          <div>
            <span className="inline-flex items-center gap-2 rounded-full border border-hairline bg-surface-container px-3 py-1.5 font-label-sm text-label-sm text-primary">
              <CheckCircle2 size={14} />
              YOUR PERSONAL CAREER WORKSPACE
            </span>

            <h1 className="mt-7 max-w-xl font-display-xl text-display-xl leading-tight text-on-surface">
              Your career journey,
              <span className="block text-[#4F8055]">
                all in one place.
              </span>
            </h1>

            <p className="mt-6 max-w-lg font-body-lg text-body-lg text-on-surface-variant">
              From discovering opportunities to tracking applications and
              managing interviews, CareerOS One helps you organize every step
              of your job search.
            </p>

            <div className="mt-9 flex flex-wrap gap-4">
              <Link
                href="/signup"
                className="inline-flex items-center gap-2 rounded-lg bg-primary px-6 py-3.5 font-label-md text-label-md text-white shadow-sm transition hover:opacity-90"
              >
                Start your journey
                <ArrowRight size={17} />
              </Link>

              <Link
                href="/login"
                className="inline-flex items-center rounded-lg border border-hairline bg-surface px-6 py-3.5 font-label-md text-label-md text-on-surface transition hover:bg-surface-container"
              >
                Sign in
              </Link>
            </div>

            <p className="mt-5 font-body-sm text-body-sm text-on-surface-variant">
              One workspace. Every opportunity. Better organization.
            </p>
          </div>

          {/* Dashboard-inspired product preview */}
          <div className="rounded-2xl border border-hairline bg-surface-container-lowest p-4 shadow-xl md:p-6">
            <div className="flex items-center justify-between border-b border-hairline pb-4">
              <div>
                <p className="font-title-md text-title-md">
                  Career Overview
                </p>
                <p className="mt-1 font-body-sm text-body-sm text-on-surface-variant">
                  Your application workspace
                </p>
              </div>

              <span className="rounded-full bg-[#4F8055]/10 px-3 py-1 font-label-sm text-label-sm text-[#4F8055]">
                DASHBOARD
              </span>
            </div>

            <div className="mt-5 grid grid-cols-2 gap-3">
              {[
                { label: "Applications", value: "Track all" },
                { label: "Opportunities", value: "Save roles" },
                { label: "Interviews", value: "Stay prepared" },
                { label: "Progress", value: "See activity" },
              ].map((item) => (
                <div
                  key={item.label}
                  className="rounded-xl border border-hairline bg-surface p-4"
                >
                  <p className="font-body-sm text-body-sm text-on-surface-variant">
                    {item.label}
                  </p>
                  <p className="mt-2 font-title-md text-title-md text-[#4F8055]">
                    {item.value}
                  </p>
                </div>
              ))}
            </div>

            <div className="mt-4 rounded-xl border border-hairline bg-surface p-4">
              <div className="flex items-center justify-between">
                <p className="font-title-md text-title-md">
                  Application pipeline
                </p>
                <KanbanSquare size={18} className="text-[#4F8055]" />
              </div>

              <div className="mt-4 grid grid-cols-3 gap-2">
                {["Applied", "Interview", "Offer"].map((stage, index) => (
                  <div
                    key={stage}
                    className="rounded-lg bg-surface-container p-3"
                  >
                    <div className="mb-3 h-1.5 rounded-full bg-[#4F8055]/20">
                      <div
                        className="h-1.5 rounded-full bg-[#4F8055]"
                        style={{ width: `${90 - index * 25}%` }}
                      />
                    </div>
                    <p className="text-center font-label-sm text-label-sm">
                      {stage}
                    </p>
                  </div>
                ))}
              </div>
            </div>

            <div className="mt-4 flex items-center gap-3 rounded-xl bg-[#4F8055]/5 p-4">
              <BriefcaseBusiness
                size={22}
                className="shrink-0 text-[#4F8055]"
              />
              <div>
                <p className="font-title-md text-title-md">
                  Everything in one workspace
                </p>
                <p className="mt-1 font-body-sm text-body-sm text-on-surface-variant">
                  Keep your job search structured and organized.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Features */}
      <section
        id="features"
        className="border-t border-hairline bg-surface-container-low py-20"
      >
        <div className="mx-auto max-w-7xl px-6">
          <div className="mx-auto max-w-2xl text-center">
            <p className="font-label-sm text-label-sm text-[#4F8055]">
              EVERYTHING YOU NEED
            </p>

            <h2 className="mt-3 font-headline-lg text-headline-lg tracking-tight">
              Your job search, simplified.
            </h2>

            <p className="mt-4 font-body-md text-body-md text-on-surface-variant">
              A structured workspace designed to help you manage your
              opportunities, applications and career progress.
            </p>
          </div>

          <div className="mt-14 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {features.map((feature) => {
              const Icon = feature.icon;

              return (
                <div
                  key={feature.title}
                  className="rounded-2xl border border-hairline bg-surface-container-lowest p-6 transition hover:-translate-y-1 hover:shadow-md"
                >
                  <div className="inline-flex rounded-xl bg-[#4F8055]/10 p-3 text-[#4F8055]">
                    <Icon size={23} />
                  </div>

                  <h3 className="mt-5 font-title-md text-title-md">
                    {feature.title}
                  </h3>

                  <p className="mt-3 font-body-md text-body-md text-on-surface-variant">
                    {feature.description}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* How it works */}
      <section id="how-it-works" className="py-20">
        <div className="mx-auto max-w-7xl px-6">
          <div className="text-center">
            <p className="font-label-sm text-label-sm text-[#4F8055]">
              A SIMPLER WORKFLOW
            </p>

            <h2 className="mt-3 font-headline-lg text-headline-lg tracking-tight">
              From opportunity to outcome.
            </h2>
          </div>

          <div className="mt-14 grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
            {workflow.map(([number, title, description]) => (
              <div key={number} className="text-center">
                <p className="font-headline-lg text-headline-lg text-[#4F8055]/40">
                  {number}
                </p>

                <h3 className="mt-3 font-title-md text-title-md">
                  {title}
                </h3>

                <p className="mt-2 font-body-md text-body-md text-on-surface-variant">
                  {description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Call to action */}
      <section className="px-6 pb-20">
        <div className="mx-auto max-w-7xl rounded-3xl bg-primary px-6 py-16 text-center text-white md:px-16">
          <h2 className="font-headline-lg text-headline-lg tracking-tight text-white">
            Make your next career move count.
          </h2>

          <p className="mx-auto mt-4 max-w-xl font-body-md text-body-md text-white/85">
            Bring structure to your job search and keep every opportunity
            moving forward.
          </p>

          <Link
            href="/signup"
            className="mt-8 inline-flex items-center gap-2 rounded-lg bg-white px-6 py-3.5 font-label-md text-label-md text-primary transition hover:bg-white/90"
          >
            Get Started
            <ArrowRight size={17} />
          </Link>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-hairline bg-surface-container-lowest">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-5 px-6 py-8 text-center md:flex-row md:text-left">
          <div className="flex flex-col items-center gap-2 md:items-start">
            <Brand href="/" />

            <p className="font-body-sm text-body-sm text-on-surface-variant">
              A product of Satpro Technologies
            </p>
          </div>

          <div className="flex flex-wrap justify-center gap-5 font-label-sm text-label-sm text-on-surface-variant">
            <Link href="#features" className="transition hover:text-primary">
              Features
            </Link>
            <Link href="/contact" className="transition hover:text-primary">
              Contact & Support
            </Link>
            <Link href="/login" className="transition hover:text-primary">
              Sign in
            </Link>
          </div>

          <p className="font-body-sm text-body-sm text-on-surface-variant">
            © {new Date().getFullYear()} CareerOS One. All rights reserved.
          </p>
        </div>
      </footer>
    </main>
  );
}
