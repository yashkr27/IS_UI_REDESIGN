import Link from "next/link";
import { Navbar } from "@/components/marketing/Navbar";
import { Footer } from "@/components/marketing/Footer";
import { FREE_TRIAL_LINE } from "@/lib/marketing/package-offer";

export default function BookACallPreviewPage() {
  return (
    <div className="flex min-h-screen flex-col bg-surge-bg font-display text-surge-fg antialiased">
      <Navbar />
      <main className="mx-auto flex w-full max-w-2xl flex-1 flex-col items-center justify-center px-gutter py-12 text-center lg:py-16">
        <span className="mb-4 inline-flex items-center rounded-full border border-surge-border bg-surge-surface px-3.5 py-1 text-label-caps font-semibold uppercase tracking-widest text-surge-fg">
          V3 Redesign Prototype Route
        </span>
        <h1 className="font-serif text-headline-lg-mobile font-normal tracking-tight text-surge-fg sm:text-headline-lg">
          Book an admissions <em className="font-light italic text-surge-fg">call</em>
        </h1>
        <p className="mt-4 max-w-lg text-body-md font-light text-surge-fg">
          In the production InterviewSurge app, this route opens the search-criteria intake form and
          TidyCal scheduling embed
        </p>
        <p className="mt-3 text-body-sm font-medium text-surge-fg">{FREE_TRIAL_LINE}</p>
        <Link
          href="/"
          className="mt-8 inline-flex items-center justify-center rounded-full bg-surge-fg px-6 py-3 text-label-md font-semibold text-surge-bg shadow-medium transition-opacity hover:opacity-90"
        >
          ← Back to V3 Landing Page
        </Link>
      </main>
      <Footer />
    </div>
  );
}
