import { ALLOWANCE_HEADLINE } from "@/lib/marketing/package-offer";

export type PackageKey = "starter" | "professional" | "end_to_end";

export interface MarketingPackage {
  readonly key: PackageKey;
  readonly name: string;
  readonly listPrice: string;
  readonly price: string;
  readonly payment: string;
  readonly identity: string;
  readonly mostPopular?: true;
}

export const MARKETING_PACKAGES: readonly MarketingPackage[] = [
  {
    key: "starter",
    name: "Starter",
    listPrice: "$399",
    price: "$199",
    payment: "One-time",
    identity:
      "Curated jobs, a CV tailored to each one, and a personal assistant who fills in and submits your applications.",
  },
  {
    key: "professional",
    name: "Professional",
    listPrice: "$799",
    price: "$499",
    payment: "One-time",
    identity:
      "Everything in Starter, plus a CV and LinkedIn makeover, hiring contacts with personalised outreach drafts, and Instant CV with an application for any LinkedIn post or job description you bring.",
    mostPopular: true,
  },
  {
    key: "end_to_end",
    name: "End-to-end",
    listPrice: "$2,200",
    price: "$1,999",
    payment: "One-time",
    identity: "Everything in Professional, plus interview preparation.",
  },
];

export const FROM_PRICE = MARKETING_PACKAGES[0].price;

export const PACKAGES_AXIS_LINE = `Same ${ALLOWANCE_HEADLINE} in all three. What changes is how much of the rest a person does for you.`;

export type ComparisonCell =
  | { readonly kind: "yes" }
  | { readonly kind: "no" }
  | {
      readonly kind: "value";
      readonly display: string;
      readonly announced: string;
    };

export interface ComparisonRow {
  readonly feature: string;
  readonly cells: Readonly<Record<PackageKey, ComparisonCell>>;
}

export interface ComparisonSection {
  readonly heading: string;
  readonly rows: readonly ComparisonRow[];
}

const yes: ComparisonCell = { kind: "yes" };
const no: ComparisonCell = { kind: "no" };

const jobs = (n: "600" | "100"): ComparisonCell => ({
  kind: "value",
  display: n,
  announced: n === "600" ? "600 jobs" : "100 included",
});

const value = (display: string, announced: string): ComparisonCell => ({
  kind: "value",
  display,
  announced,
});

const row = (
  feature: string,
  starter: ComparisonCell,
  professional: ComparisonCell,
  endToEnd: ComparisonCell,
): ComparisonRow => ({
  feature,
  cells: { starter, professional, end_to_end: endToEnd },
});

export const PACKAGE_COMPARISON: readonly ComparisonSection[] = [
  {
    heading: "Pre-application",
    rows: [
      row("Curated jobs matched to your profile & criteria", jobs("600"), jobs("600"), jobs("600")),
      row("Customized high-ATS-score CVs", jobs("600"), jobs("600"), jobs("600")),
      row("Hiring contact + personalized outreach draft (where available)", no, yes, yes),
      row("CV review / makeover", no, yes, yes),
      row("LinkedIn makeover", no, yes, yes),
    ],
  },
  {
    heading: "Application",
    rows: [
      row("Personal assistant manually fills your applications", jobs("600"), jobs("600"), jobs("600")),
      row(
        "Advocacy & outreach through our recruiter network",
        no,
        no,
        value("Top 100", "Top 100 jobs"),
      ),
      row(
        "Instant CV + application from a LinkedIn post or JD you bring",
        no,
        jobs("100"),
        jobs("100"),
      ),
      row(
        "Custom cover letters",
        value("Ad-hoc", "Ad-hoc inclusion"),
        value("Ad-hoc", "Ad-hoc inclusion"),
        value("Ad-hoc", "Ad-hoc inclusion"),
      ),
    ],
  },
  {
    heading: "Pre-interview",
    rows: [row("Mock interview with an industry expert", no, no, yes)],
  },
  {
    heading: "During interview",
    rows: [
      row("Extensive company dossier per interview", no, no, yes),
      row("Presentation deck per interview", no, no, yes),
      row("Personal mock-interview AI agent (tuned to your persona)", no, no, yes),
    ],
  },
  {
    heading: "Offer stage",
    rows: [row("Personal salary-negotiation AI agent", no, no, yes)],
  },
];
