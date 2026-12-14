import Link from "next/link";
import { StruckPrice } from "@/components/marketing/StruckPrice";
import { PackageComparison } from "@/components/marketing/PackageComparison";
import {
  MARKETING_PACKAGES,
  PACKAGE_COMPARISON,
  PACKAGES_AXIS_LINE,
  type PackageKey,
} from "@/lib/marketing/packages";
import { PACKAGE_VALIDITY } from "@/lib/marketing/package-offer";
import { Icon } from "@/components/marketing/Icon";

function upgradeRows(key: Exclude<PackageKey, "starter">): string[] {
  const tierBelow: PackageKey = key === "end_to_end" ? "professional" : "starter";
  const labels: string[] = [];
  for (const section of PACKAGE_COMPARISON) {
    for (const row of section.rows) {
      const cell = row.cells[key];
      const below = row.cells[tierBelow];
      if (cell.kind === "no" || below.kind !== "no") continue;
      const note = cell.kind === "value" ? ` (${cell.display})` : "";
      labels.push(`${row.feature}${note}`);
    }
  }
  return labels;
}

function starterBullets(): string[] {
  const labels: string[] = [];
  for (const section of PACKAGE_COMPARISON) {
    for (const row of section.rows) {
      const cell = row.cells.starter;
      if (cell.kind === "no") continue;
      const note = cell.kind === "value" ? ` (${cell.display})` : "";
      labels.push(`${row.feature}${note}`);
    }
  }
  return labels;
}

const LEAD_INS: Record<Exclude<PackageKey, "starter">, string> = {
  professional: "Everything in Starter, plus:",
  end_to_end: "Everything in Professional, plus:",
};

export function PricingTeaser() {
  return (
    <section id="pricing" className="w-full scroll-mt-24 pb-space-3xl">
      <div className="mx-auto mb-space-2xl max-w-2xl text-center">
        <div className="mb-space-xs text-label-caps font-semibold uppercase tracking-widest text-surge-muted">
          Transparent investment
        </div>
        <h2 className="font-serif text-headline-lg-mobile font-normal tracking-tight text-surge-fg lg:text-headline-lg">
          One payment. <em className="italic text-surge-muted">No subscription.</em>
        </h2>
        <p className="mt-space-sm text-body-md text-surge-muted">{PACKAGES_AXIS_LINE}</p>
      </div>

      {/* Mobile & Tablet cards */}
      <div className="grid grid-cols-1 gap-space-lg md:grid-cols-3 lg:hidden">
        {MARKETING_PACKAGES.map((pkg) => {
          const bullets = pkg.key === "starter" ? starterBullets() : upgradeRows(pkg.key);
          const leadIn = pkg.key === "starter" ? null : LEAD_INS[pkg.key];
          return (
            <div
              key={pkg.key}
              className={`flex flex-col justify-between rounded-2xl bg-surge-surface p-space-xl ${
                pkg.mostPopular ? "shadow-xl ring-2 ring-surge-fg" : "border border-surge-border shadow-soft"
              }`}
            >
              <div>
                <div className="mb-space-sm flex items-center justify-between">
                  <h3 className="text-headline-sm font-semibold text-surge-fg">{pkg.name}</h3>
                  {pkg.mostPopular ? (
                    <span className="rounded-full bg-surge-fg px-3 py-1 text-label-caps font-semibold uppercase tracking-wider text-surge-bg">
                      Most popular
                    </span>
                  ) : null}
                </div>
                <p className="mb-space-lg text-body-sm text-surge-muted">{pkg.identity}</p>
                <div className="mb-space-lg">
                  <StruckPrice
                    listPrice={pkg.listPrice}
                    price={pkg.price}
                    priceClassName="text-4xl font-semibold tracking-tight text-surge-fg"
                  />
                  <div className="mt-1 text-body-sm text-surge-muted">{pkg.payment}</div>
                </div>
                <ul className="mb-space-xl space-y-3 text-body-sm">
                  {leadIn ? (
                    <li className="flex items-start gap-2 font-medium text-surge-fg">
                      <Icon name="check" className="mt-0.5 h-[18px] w-[18px] shrink-0 text-emerald-600" />
                      <span>{leadIn}</span>
                    </li>
                  ) : null}
                  {bullets.map((label) => (
                    <li key={pkg.key + label} className="flex items-start gap-2 text-surge-fg">
                      <Icon name="check" className="mt-0.5 h-[18px] w-[18px] shrink-0 text-emerald-600" />
                      <span>{label}</span>
                    </li>
                  ))}
                </ul>
              </div>
              <Link
                href="/book-a-call"
                className={`mt-2 inline-flex w-full items-center justify-center rounded-full px-space-md py-3 text-label-md font-medium transition-all duration-200 hover:-translate-y-0.5 active:scale-[0.98] ${
                  pkg.mostPopular
                    ? "bg-surge-fg text-surge-bg shadow-medium hover:opacity-90"
                    : "bg-surge-containerHigh text-surge-fg hover:bg-surge-borderStrong"
                }`}
              >
                Book a call
                <span className="sr-only"> — {pkg.name}</span>
              </Link>
            </div>
          );
        })}
      </div>

      {/* Desktop full matrix */}
      <PackageComparison />

      <div className="mt-space-xl text-center">
        <p className="mx-auto mt-space-md max-w-xl text-body-sm text-surge-muted">
          Yours for {PACKAGE_VALIDITY}, bought once — never a subscription.
        </p>
      </div>
    </section>
  );
}
