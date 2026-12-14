import { describe, expect, it, vi } from "vitest";
import * as React from "react";
import { renderToString } from "react-dom/server";

vi.mock("next/link", async () => {
  const ReactImpl = await import("react");
  return {
    __esModule: true,
    default: ({
      href,
      children,
      ...rest
    }: {
      href: string;
      children: React.ReactNode;
    } & Record<string, unknown>) => ReactImpl.createElement("a", { href, ...rest }, children),
  };
});

vi.mock("next/image", async () => {
  const ReactImpl = await import("react");
  return {
    __esModule: true,
    default: (props: { src: string; alt: string; priority?: boolean } & Record<string, unknown>) => {
      const rest = { ...props };
      delete rest.priority;
      return ReactImpl.createElement("img", rest);
    },
  };
});

import HomePage from "@/app/page";
import { HeroSection } from "@/components/marketing/HeroSection";
import { FREE_TRIAL_APPLICATIONS, FREE_TRIAL_DAYS, LIST_PRICE } from "@/lib/marketing/package-offer";
import { FROM_PRICE } from "@/lib/marketing/packages";

function visibleText(html: string): string {
  return html
    .replace(/<!--[\s\S]*?-->/g, " ")
    .replace(/<[^>]*>/g, " ")
    .replace(/&amp;/g, "&");
}

const BANNED_WORD =
  /pipeline|transmit|automat\w*|placement|auto-(?!renewal)|real[\s-]time|optimi[sz]\w*/i;

describe("V3 Landing Page SSR & InterviewSurge claim discipline", () => {
  const heroHtml = renderToString(React.createElement(HeroSection));
  const homeHtml = renderToString(React.createElement(HomePage));
  const homeText = visibleText(homeHtml);

  it("renders the full home page cleanly under SSR without WebGL crashes", () => {
    expect(homeHtml).toContain("Stop applying.");
    expect(homeHtml).toContain("Start interviewing.");
    expect(homeHtml).toContain("/logo.png");
  });

  it("preserves hero CTAs, trust badges, and drops forbidden claims/prices", () => {
    expect(heroHtml).toContain("Book a call");
    expect(heroHtml).toContain('href="/book-a-call"');
    expect(heroHtml).toContain("Sign in");
    expect(heroHtml).toContain('href="/login"');
    expect(heroHtml).not.toContain('href="/signup"');

    expect(heroHtml).toContain(`${FREE_TRIAL_DAYS}-day free trial`);
    expect(heroHtml).toContain(`${FREE_TRIAL_APPLICATIONS} free job packages`);
    expect(heroHtml).toContain("No credit card required");
    expect(heroHtml).toContain("No auto-renewal");

    expect(heroHtml).not.toContain(FROM_PRICE);
    expect(heroHtml).not.toContain(LIST_PRICE);
    expect(heroHtml).not.toContain("ATS");
    expect(heroHtml).not.toContain("Start free");
    expect(heroHtml).not.toContain(">live<");
  });

  it("contains zero banned machinery words across all visible landing copy", () => {
    const match = BANNED_WORD.exec(homeText);
    expect(
      match,
      match ? `Found banned word "${match[0]}" in landing copy` : undefined,
    ).toBeNull();
  });

  it("mounts all 8 interactive walkthrough stages", () => {
    const probes = [
      "Define your dream career parameters",
      "Verified matches + recruiter contacts",
      "Strong match for this role",
      "Side-by-side narrative alignment",
      "Application ready for your review",
      "Application submitted",
      "Know where every application stands",
      "Where every application stands",
    ];
    for (const probe of probes) {
      expect(homeHtml).toContain(probe);
    }
  });
});
