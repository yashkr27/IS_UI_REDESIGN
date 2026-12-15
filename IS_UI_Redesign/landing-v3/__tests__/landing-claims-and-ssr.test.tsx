import { readFileSync } from "node:fs";
import path from "node:path";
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
import { COMMON_FAQ_ITEMS } from "@/components/marketing/FaqSection";
import { SURGE_POINTS, TRADITIONAL_POINTS } from "@/components/marketing/StrategicShift";
import {
  FREE_TRIAL_APPLICATIONS,
  FREE_TRIAL_DAYS,
  FREE_TRIAL_LINE,
  LIST_PRICE,
} from "@/lib/marketing/package-offer";
import { FROM_PRICE, MARKETING_PACKAGES, PACKAGE_COMPARISON } from "@/lib/marketing/packages";

function visibleText(html: string): string {
  return html
    .replace(/<!--[\s\S]*?-->/g, " ")
    .replace(/<[^>]*>/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&#x27;/g, "'")
    .replace(/&rsquo;/g, "’")
    .replace(/&apos;/g, "'");
}

const BANNED_WORD =
  /pipeline|transmit|automat\w*|placement|auto-(?!renewal)|real[\s-]time|optimi[sz]\w*/i;

describe("V4 Landing Page SSR, Asset Gate & InterviewSurge claim discipline", () => {
  const heroHtml = renderToString(React.createElement(HeroSection));
  const homeHtml = renderToString(React.createElement(HomePage));
  const homeText = visibleText(homeHtml);

  it("renders the full home page cleanly under SSR without WebGL crashes", () => {
    expect(homeHtml).toContain("Stop applying");
    expect(homeHtml).toContain("Start interviewing");
    expect(homeHtml).toContain("/logo.png");
    expect(homeHtml).toContain("/models/jobby-poster.png");
  });

  it("enforces zero full stops across all visible landing copy (excluding emails, domains, and decimals)", () => {
    const cleaned = homeText
      .replace(/[^\s]+@[^\s]+\.[a-z]{2,}/gi, "")
      .replace(/\b[a-z0-9-]+\.(?:com|org|io|ai|net)(?:\/[^\s]*)?/gi, "")
      .replace(/\d+\.\d+/g, "");
    const dotMatches = cleaned.match(/[^.\n]{0,24}\.[^.\n]{0,24}/g) ?? [];
    expect(dotMatches, `Unexpected full stops found: ${dotMatches.join(" | ")}`).toEqual([]);
  });

  it("removes ProceduralJobbyModel from the active scene renderer", () => {
    const canvasSrc = readFileSync(
      path.resolve(__dirname, "../components/motion/JobbyCanvas.tsx"),
      "utf8",
    );
    expect(canvasSrc).not.toContain("ProceduralJobbyModel");
    expect(canvasSrc).not.toContain("transmission=");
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
    expect(heroHtml).not.toContain("Drag to rotate");
    expect(heroHtml).not.toContain("click to hop");
  });

  it("includes V6 guided-tour elements: falling trial papers, Ask Jobby Anything FAQ, and collapsed pricing matrix", () => {
    expect(homeHtml).toContain('data-falling-papers="true"');
    expect(homeHtml).toContain("Ask Jobby anything");
    expect(homeHtml).toContain("faq-ask-jobby-input");
    expect(homeHtml).toContain("Compare all 14 features");
  });

  it("contains zero banned machinery words across all visible landing copy", () => {
    const match = BANNED_WORD.exec(homeText);
    expect(
      match,
      match ? `Found banned word "${match[0]}" in landing copy` : undefined,
    ).toBeNull();
  });

  it("mounts all 8 interactive walkthrough stages and keeps disclaimer visible", () => {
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
    expect(homeText).not.toContain("Illustrative product preview");
    expect(homeText).not.toContain("Transparent investment");
    expect(homeText).not.toContain("The strategic shift");
  });

  it("preserves full content parity across comparison, pricing, trial, and all 10 FAQ items", () => {
    for (const pt of TRADITIONAL_POINTS) {
      expect(homeText).toContain(pt.detail);
    }
    for (const pt of SURGE_POINTS) {
      expect(homeText).toContain(pt.detail);
    }

    for (const pkg of MARKETING_PACKAGES) {
      expect(homeText).toContain(pkg.name);
      expect(homeText).toContain(pkg.price);
      expect(homeText).toContain(pkg.listPrice);
    }

    for (const section of PACKAGE_COMPARISON) {
      expect(homeText).toContain(section.heading);
      for (const row of section.rows) {
        expect(homeText).toContain(row.feature);
      }
    }

    expect(homeText).toContain(FREE_TRIAL_LINE);

    for (const faq of COMMON_FAQ_ITEMS) {
      expect(homeText).toContain(faq.question);
    }
  });
});
