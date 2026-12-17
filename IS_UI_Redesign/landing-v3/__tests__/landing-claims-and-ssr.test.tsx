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
import { WelcomeSpread } from "@/components/book/spreads/WelcomeSpread";
import { HowItWorksSpread } from "@/components/book/spreads/HowItWorksSpread";
import { StrategicShiftSpread } from "@/components/book/spreads/StrategicShiftSpread";
import { PricingSpread } from "@/components/book/spreads/PricingSpread";
import { FreeTrialSpread } from "@/components/book/spreads/FreeTrialSpread";
import { AskJobbySpread } from "@/components/book/spreads/AskJobbySpread";
import { COMMON_FAQ_ITEMS } from "@/components/marketing/FaqSection";
import {
  FREE_TRIAL_APPLICATIONS,
  FREE_TRIAL_DAYS,
  FREE_TRIAL_LINE,
  LIST_PRICE,
} from "@/lib/marketing/package-offer";
import { FROM_PRICE, MARKETING_PACKAGES } from "@/lib/marketing/packages";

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

describe("V12 Tear-Away Visual Agentic Book SSR, Asset Gate & Claim Discipline", () => {
  const homeHtml = renderToString(React.createElement(HomePage));
  const welcomeHtml = renderToString(React.createElement(WelcomeSpread));
  const flowHtml = renderToString(React.createElement(HowItWorksSpread));
  const shiftHtml = renderToString(React.createElement(StrategicShiftSpread));
  const pricingHtml = renderToString(React.createElement(PricingSpread));
  const trialHtml = renderToString(React.createElement(FreeTrialSpread));
  const faqHtml = renderToString(React.createElement(AskJobbySpread));

  const allBookHtml = [homeHtml, welcomeHtml, flowHtml, shiftHtml, pricingHtml, trialHtml, faqHtml].join("\n");
  const allBookText = visibleText(allBookHtml);

  it("renders Jobby's explicit self-introduction on the Welcome sheet with no bottom tab bar", () => {
    expect(homeHtml).toContain('data-book-experience="true"');
    expect(homeHtml).toContain('data-paper-hud="true"');
    expect(homeHtml).not.toContain('data-book-dock="true"');
    expect(visibleText(homeHtml)).toContain("Hey, I'm Jobby");
    expect(visibleText(homeHtml)).toContain("end-to-end job search agent");
    expect(homeHtml).toContain("/logo.png");
    expect(homeHtml).toContain("/models/jobby-poster.png");
  });

  it("enforces zero full stops across all 6 paper sheets (excluding emails, domains, and decimals)", () => {
    const cleaned = allBookText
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

  it("preserves Welcome CTAs, trust badges, and drops forbidden claims/prices", () => {
    expect(welcomeHtml).toContain("Book a call");
    expect(welcomeHtml).toContain('href="/book-a-call"');
    expect(welcomeHtml).toContain("Sign in");
    expect(welcomeHtml).toContain('href="/login"');
    expect(welcomeHtml).not.toContain('href="/signup"');

    expect(welcomeHtml).toContain(`${FREE_TRIAL_DAYS}-day free trial`);
    expect(welcomeHtml).toContain(`${FREE_TRIAL_APPLICATIONS} free job packages`);
    expect(welcomeHtml).toContain("No credit card required");
    expect(welcomeHtml).toContain("No auto-renewal");

    expect(welcomeHtml).not.toContain(FROM_PRICE);
    expect(welcomeHtml).not.toContain(LIST_PRICE);
    expect(welcomeHtml).not.toContain("ATS");
    expect(welcomeHtml).not.toContain("Drag to rotate");
    expect(welcomeHtml).not.toContain("click to hop");
  });

  it("includes visual agentic components across all sheets", () => {
    expect(shiftHtml).toContain('data-signal-circuit="true"');
    expect(pricingHtml).toContain("Compare all 14 features");
    expect(trialHtml).toContain('data-falling-papers="true"');
    expect(faqHtml).toContain("faq-ask-jobby-input");
  });

  it("contains zero banned machinery words across all 6 sheets", () => {
    const match = BANNED_WORD.exec(allBookText);
    expect(
      match,
      match ? `Found banned word "${match[0]}" in landing copy` : undefined,
    ).toBeNull();
  });

  it("preserves canonical pricing, trial terms, and all 10 FAQ questions", () => {
    for (const pkg of MARKETING_PACKAGES) {
      expect(visibleText(pricingHtml)).toContain(pkg.name);
      expect(visibleText(pricingHtml)).toContain(pkg.price);
      expect(visibleText(pricingHtml)).toContain(pkg.listPrice);
    }

    expect(visibleText(trialHtml)).toContain(FREE_TRIAL_LINE);

    for (const faq of COMMON_FAQ_ITEMS) {
      expect(visibleText(faqHtml)).toContain(faq.question);
    }
  });
});
