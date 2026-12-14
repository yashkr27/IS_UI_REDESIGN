import { Fragment } from "react";
import Link from "next/link";
import { StruckPrice } from "@/components/marketing/StruckPrice";
import {
  MARKETING_PACKAGES,
  PACKAGE_COMPARISON,
  type ComparisonCell,
  type MarketingPackage,
  type PackageKey,
} from "@/lib/marketing/packages";

function Price({ pkg }: { pkg: MarketingPackage }) {
  return (
    <span className="mt-1.5 block">
      <StruckPrice listPrice={pkg.listPrice} price={pkg.price} />
    </span>
  );
}

function Cell({ cell }: { cell: ComparisonCell }) {
  if (cell.kind === "yes") {
    return (
      <>
        <span aria-hidden="true" className="text-base font-bold text-surge-fg">
          ✓
        </span>
        <span className="sr-only">Included</span>
      </>
    );
  }
  if (cell.kind === "no") {
    return (
      <>
        <span aria-hidden="true" className="text-base text-surge-muted">
          ✕
        </span>
        <span className="sr-only">Not included</span>
      </>
    );
  }
  return (
    <>
      <span aria-hidden="true" className="text-sm font-semibold text-surge-fg">
        {cell.display}
      </span>
      <span className="sr-only">{cell.announced}</span>
    </>
  );
}

function CallToAction({ pkg }: { pkg: MarketingPackage }) {
  return (
    <Link
      href="/book-a-call"
      className="inline-flex w-full items-center justify-center rounded-full bg-surge-fg px-4 py-2.5 text-sm font-semibold text-surge-bg transition-all duration-200 hover:-translate-y-0.5 hover:opacity-90 active:translate-y-0 active:scale-[0.98]"
    >
      Book a call
      <span className="sr-only"> about {pkg.name}</span>
    </Link>
  );
}

const popularCol = "bg-surge-fg/[0.04]";

/**
 * Full 5-section / 14-row semantic comparison matrix accessible on ALL devices:
 * - Desktop (lg+): crisp sticky-header comparison table (clears 73px header).
 * - Mobile / Tablet (< lg): horizontally scrollable labeled comparison table so all
 *   14 rows and quantities remain directly comparable on every viewport.
 */
export function PackageComparison({
  highlightedKey = "professional",
}: {
  highlightedKey?: PackageKey;
}) {
  return (
    <div className="relative w-full max-w-full overflow-hidden rounded-2xl border border-surge-border bg-surge-surface shadow-soft lg:overflow-clip">
      {/* Desktop: What it is header row aligned to 40/20/20/20 */}
      <div
        data-testid="package-identities"
        className="hidden grid-cols-[40%_20%_20%_20%] border-b border-surge-border/60 lg:grid"
      >
        <p className="px-5 py-2.5 text-sm font-medium text-surge-fg">What it is</p>
        {MARKETING_PACKAGES.map((pkg) => (
          <p
            key={pkg.key}
            className={
              "px-3 py-2.5 text-[0.8125rem] leading-snug text-surge-muted " +
              (pkg.key === highlightedKey ? `border-x-2 border-x-surge-fg ${popularCol}` : "")
            }
          >
            <span className="sr-only">{pkg.name}: </span>
            {pkg.identity}
          </p>
        ))}
      </div>

      {/* Scrollable wrapper on < lg; overflow-visible on lg so sticky thead binds to viewport */}
      <div
        className="relative w-full max-w-full overflow-x-auto lg:overflow-visible"
        role="region"
        aria-label="Full package feature comparison"
      >
        <table className="w-full min-w-[660px] table-fixed border-collapse text-left lg:min-w-0">
          <caption className="sr-only">
            What each package includes. Compare Starter, Professional and End-to-end across
            pre-application, application, pre-interview, during interview and offer stage.
          </caption>
          <colgroup>
            <col className="w-[40%]" />
            <col className="w-[20%]" />
            <col className="w-[20%]" />
            <col className="w-[20%]" />
          </colgroup>

          <thead>
            <tr>
              <th
                scope="col"
                className="border-b border-surge-border bg-surge-surface/95 px-4 py-2.5 align-bottom text-xs font-semibold uppercase tracking-[0.18em] text-surge-mutedStrong backdrop-blur lg:sticky lg:top-[var(--app-header-h)] lg:z-10 lg:px-5"
              >
                What&rsquo;s included
              </th>
              {MARKETING_PACKAGES.map((pkg) => (
                <th
                  key={pkg.key}
                  scope="col"
                  className={
                    "border-b border-surge-border bg-surge-surface/95 px-3 py-2.5 text-center align-bottom backdrop-blur lg:sticky lg:top-[var(--app-header-h)] lg:z-10 " +
                    (pkg.key === highlightedKey ? `border-x-2 border-x-surge-fg ${popularCol}` : "")
                  }
                >
                  <span className="block text-sm font-semibold uppercase tracking-[0.14em] text-surge-fg">
                    {pkg.name}
                  </span>
                  {pkg.mostPopular ? (
                    <span className="mt-1 block text-[0.65rem] font-semibold uppercase tracking-[0.16em] text-surge-fg">
                      ★ Most popular
                    </span>
                  ) : null}
                  <Price pkg={pkg} />
                  <span className="mt-1 block text-xs font-normal text-surge-muted">
                    {pkg.payment}
                  </span>
                </th>
              ))}
            </tr>
          </thead>

          <tbody>
            {PACKAGE_COMPARISON.map((section) => (
              <Fragment key={section.heading}>
                <tr>
                  <th
                    scope="colgroup"
                    colSpan={1 + MARKETING_PACKAGES.length}
                    className="bg-black/[0.03] px-4 py-1.5 text-left text-xs font-semibold uppercase tracking-[0.18em] text-surge-mutedStrong lg:px-5"
                  >
                    {section.heading}
                  </th>
                </tr>
                {section.rows.map((r) => (
                  <tr key={r.feature} className="border-b border-surge-border/60 last:border-b-0">
                    <th
                      scope="row"
                      className="px-4 py-2 text-left text-sm font-normal leading-snug text-surge-fg lg:px-5"
                    >
                      {r.feature}
                    </th>
                    {MARKETING_PACKAGES.map((pkg) => (
                      <td
                        key={pkg.key}
                        className={
                          "px-3 py-2 text-center " +
                          (pkg.key === highlightedKey
                            ? `border-x-2 border-x-surge-fg ${popularCol}`
                            : "")
                        }
                      >
                        <Cell cell={r.cells[pkg.key]} />
                      </td>
                    ))}
                  </tr>
                ))}
              </Fragment>
            ))}
          </tbody>

          <tfoot>
            <tr className="border-t border-surge-border">
              <td className="px-4 py-2.5 lg:px-5" />
              {MARKETING_PACKAGES.map((pkg) => (
                <td
                  key={pkg.key}
                  className={
                    "px-3 py-2.5 " +
                    (pkg.key === highlightedKey
                      ? `border-x-2 border-b-2 border-x-surge-fg border-b-surge-fg ${popularCol}`
                      : "")
                  }
                >
                  <CallToAction pkg={pkg} />
                </td>
              ))}
            </tr>
          </tfoot>
        </table>
      </div>
    </div>
  );
}
