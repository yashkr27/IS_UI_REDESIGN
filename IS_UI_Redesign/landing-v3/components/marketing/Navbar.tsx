"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { motion } from "framer-motion";
import { useLandingMotion, type NavSectionId } from "@/components/motion/LandingMotionProvider";

const NAV_ITEMS: ReadonlyArray<{ id: NavSectionId; label: string; href: string }> = [
  { id: "home", label: "Home", href: "/" },
  { id: "how-it-works", label: "How It Works", href: "/#how-it-works" },
  { id: "pricing", label: "Pricing", href: "/#pricing" },
  { id: "faq", label: "FAQ", href: "/#faq" },
];

export function Navbar() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const { activeSection, reduceMotion } = useLandingMotion();
  const menuButtonRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!mobileMenuOpen) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setMobileMenuOpen(false);
        menuButtonRef.current?.focus();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [mobileMenuOpen]);

  return (
    <header
      data-site-header
      className="sticky top-0 z-50 flex min-h-[var(--app-header-h)] flex-col justify-center border-b border-surge-border bg-surge-surface/95 backdrop-blur-sm"
    >
      <nav
        className="mx-auto w-full max-w-[1200px] px-gutter py-3 lg:px-gutter-lg"
        aria-label="Primary"
      >
        {/* Desktop Nav */}
        <div className="hidden items-center justify-between lg:flex">
          <Link href="/" className="shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-surge-fg focus-visible:ring-offset-2 rounded-md">
            <Image
              src="/logo.png"
              alt="InterviewSurge"
              width={856}
              height={146}
              priority
              className="h-11 w-auto"
            />
          </Link>

          <div className="flex items-center gap-1">
            {NAV_ITEMS.map((item) => {
              const active = activeSection === item.id;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  aria-current={active ? "page" : undefined}
                  className={`relative rounded-lg px-4 py-2 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-surge-fg ${
                    active ? "text-surge-fg" : "text-surge-muted hover:text-surge-fg"
                  }`}
                >
                  {item.label}
                  {active ? (
                    <motion.span
                      layoutId={reduceMotion ? undefined : "navbar-active-underline"}
                      transition={{ type: "spring", stiffness: 360, damping: 32 }}
                      aria-hidden="true"
                      className="absolute inset-x-3 bottom-0.5 h-[2px] rounded-full bg-surge-fg"
                    />
                  ) : null}
                </Link>
              );
            })}
          </div>

          <div className="flex shrink-0 items-center gap-3">
            <Link
              href="/book-a-call"
              className="group relative inline-flex items-center justify-center overflow-hidden rounded-full bg-surge-fg px-5 py-2.5 text-sm font-semibold text-surge-bg shadow-soft transition-all duration-300 hover:-translate-y-0.5 hover:bg-surge-fg/90 hover:shadow-medium active:translate-y-0 active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-surge-fg focus-visible:ring-offset-2"
            >
              <span
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-white/25 to-transparent transition-transform duration-700 ease-out group-hover:translate-x-full"
              />
              Book a call
            </Link>
            <Link
              href="/login"
              className="inline-flex items-center justify-center rounded-full border border-surge-borderStrong px-4 py-2 text-sm font-semibold text-surge-fg transition-all duration-300 hover:-translate-y-0.5 hover:border-surge-fg/50 hover:bg-surge-containerLow active:translate-y-0 active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-surge-fg focus-visible:ring-offset-2"
            >
              Sign in
            </Link>
          </div>
        </div>

        {/* Mobile Nav */}
        <div className="lg:hidden">
          <div className="flex items-center justify-between">
            <Link href="/" className="rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-surge-fg">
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
              ref={menuButtonRef}
              type="button"
              onClick={() => setMobileMenuOpen((open) => !open)}
              className="rounded-lg p-2 text-surge-muted transition-colors hover:bg-surge-containerLow hover:text-surge-fg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-surge-fg"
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
              {NAV_ITEMS.map((item) => {
                const active = activeSection === item.id;
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    aria-current={active ? "page" : undefined}
                    onClick={() => setMobileMenuOpen(false)}
                    className={`rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
                      active
                        ? "bg-surge-containerLow text-surge-fg"
                        : "text-surge-muted hover:bg-surge-containerLow hover:text-surge-fg"
                    }`}
                  >
                    {item.label}
                  </Link>
                );
              })}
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
