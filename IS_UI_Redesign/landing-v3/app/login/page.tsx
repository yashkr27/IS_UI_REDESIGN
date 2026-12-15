import Link from "next/link";
import { Navbar } from "@/components/marketing/Navbar";
import { Footer } from "@/components/marketing/Footer";

export default function LoginPreviewPage() {
  return (
    <div className="flex min-h-screen flex-col bg-surge-bg font-display text-surge-fg antialiased">
      <Navbar />
      <main className="mx-auto flex w-full max-w-md flex-1 flex-col items-center justify-center px-gutter py-12 text-center lg:py-16">
        <span className="mb-4 inline-flex items-center rounded-full border border-surge-border bg-surge-surface px-3.5 py-1 text-label-caps font-semibold uppercase tracking-widest text-surge-fg">
          V3 Redesign Prototype Route
        </span>
        <h1 className="font-serif text-headline-lg-mobile font-normal tracking-tight text-surge-fg">
          Candidate portal <em className="font-light italic text-surge-fg">sign in</em>
        </h1>
        <p className="mt-4 text-body-md font-light text-surge-fg">
          In production, existing clients sign in here to review matched roles, tailored CVs, and
          application status
        </p>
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
