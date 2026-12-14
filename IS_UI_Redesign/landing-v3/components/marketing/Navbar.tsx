"use client";

import { useState } from "react";
import Link from "next/link";
import Image from "next/image";

const NAV_ITEMS = [
  { label: "Home", href: "/" },
  { label: "How It Works", href: "/#how-it-works" },
  { label: "Pricing", href: "/#pricing" },
  { label: "FAQ", href: "/#faq" },
] as const;

export function Navbar() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <header
      data-site-header
      className="sticky top-0 z-50 flex min-h-[var(--app-header-h)] flex-col justify-center border-b border-surge-border bg-surge-surface/90 backdrop-blur-md"
    >
      <nav className="mx-auto w-full max-w-[1200px] px-gutter py-3 lg:px-gutter-lg" aria-label="Primary">
        {/* Desktop Nav */}
        <div className="hidden items-center justify-between lg:flex">
          <Link href="/" className="shrink-0">
            <Image
              src="/logo.png"
              alt="InterviewSurge"
              width={856}
              height={146}
              priority
              className="h-11 w-auto"
            />
          </Link>

          <div className="flex items-center gap-1.5">
            {NAV_ITEMS.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className="rounded-lg px-4 py-2 text-sm font-medium text-surge-muted transition-colors hover:bg-surge-containerLow hover:text-surge-fg"
              >
                {item.label}
              </Link>
            ))}
          </div>

          <div className="flex shrink-0 items-center gap-3">
            <Link
              href="/book-a-call"
              className="group relative inline-flex items-center justify-center overflow-hidden rounded-full bg-surge-fg px-5 py-2.5 text-sm font-semibold text-surge-bg shadow-soft transition-all duration-300 hover:-translate-y-0.5 hover:bg-surge-fg/90 hover:shadow-medium active:translate-y-0 active:scale-[0.98]"
            >
              <span
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-white/25 to-transparent transition-transform duration-700 ease-out group-hover:translate-x-full"
              />
              Book a call
            </Link>
            <Link
              href="/login"
              className="inline-flex items-center justify-center rounded-full border border-surge-borderStrong px-4 py-2 text-sm font-semibold text-surge-fg transition-all duration-300 hover:-translate-y-0.5 hover:border-surge-fg/50 hover:bg-surge-containerLow active:translate-y-0 active:scale-[0.98]"
            >
              Sign in
            </Link>
          </div>
        </div>

        {/* Mobile Nav */}
        <div className="lg:hidden">
          <div className="flex items-center justify-between">
            <Link href="/">
              <Image
                src="/logo.png"
                alt="InterviewSurge"
                width={856}
                height={146}
                priority
                className="h-auto w-48 max-w-[62vw]"
              />
            </Link>
            <button
              type="button"
              onClick={() => setMobileMenuOpen((open) => !open)}
              className="rounded-lg p-2 text-surge-muted transition-colors hover:bg-surge-containerLow hover:text-surge-fg"
              aria-label={mobileMenuOpen ? "Close menu" : "Open menu"}
              aria-expanded={mobileMenuOpen}
              aria-controls={mobileMenuOpen ? "mobile-navigation" : undefined}
            >
              {mobileMenuOpen ? (
                <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                </svg>
              ) : (
                <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M3.75 6.75h16.5M3.75 12h16.5m-16.5 5.25h16.5" />
                </svg>
              )}
            </button>
          </div>

          {mobileMenuOpen && (
            <div id="mobile-navigation" className="mt-3 flex flex-col gap-2 pb-3">
              {NAV_ITEMS.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setMobileMenuOpen(false)}
                  className="rounded-lg px-3 py-2 text-sm font-medium text-surge-muted transition-colors hover:bg-surge-containerLow hover:text-surge-fg"
                >
                  {item.label}
                </Link>
              ))}
              <Link
                href="/book-a-call"
                onClick={() => setMobileMenuOpen(false)}
                className="mt-1 inline-flex items-center justify-center rounded-full bg-surge-fg px-5 py-2.5 text-sm font-semibold text-surge-bg shadow-soft"
              >
                Book a call
              </Link>
              <Link
                href="/login"
                onClick={() => setMobileMenuOpen(false)}
                className="inline-flex items-center justify-center rounded-full border border-surge-borderStrong px-5 py-2.5 text-sm font-semibold text-surge-fg"
              >
                Sign in
              </Link>
            </div>
          )}
        </div>
      </nav>
    </header>
  );
}
