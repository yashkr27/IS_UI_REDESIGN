import Link from "next/link";
import { FREE_TRIAL_DAYS, FREE_TRIAL_LINE } from "@/lib/marketing/package-offer";
import { Icon } from "@/components/marketing/Icon";

export function TrialBanner() {
  return (
    <section className="w-full pb-space-3xl" aria-label="Free trial">
      <div className="flex flex-col items-center justify-between gap-space-lg rounded-2xl bg-surge-fg p-space-xl shadow-xl md:flex-row lg:p-space-2xl">
        <div className="max-w-xl">
          <span className="mb-space-sm inline-block rounded-full bg-white/10 px-3 py-1 text-label-caps font-semibold uppercase tracking-wider text-white/80">
            {FREE_TRIAL_DAYS}-day free evaluation
          </span>
          <h2 className="mb-space-xs font-serif text-headline-lg-mobile font-normal text-surge-bg lg:text-headline-lg">
            Experience the entire workflow before deciding.
          </h2>
          <p className="text-body-md text-surge-bg/75">{FREE_TRIAL_LINE}</p>
        </div>
        <Link
          href="/book-a-call"
          className="group inline-flex shrink-0 items-center gap-2 rounded-full bg-surge-bg px-space-xl py-4 text-label-md font-semibold text-surge-fg shadow-large transition-all duration-300 hover:-translate-y-0.5 hover:bg-white active:translate-y-0 active:scale-[0.98]"
        >
          Book a call
          <Icon
            name="arrow-forward"
            className="h-[18px] w-[18px] transition-transform duration-300 group-hover:translate-x-1"
          />
        </Link>
      </div>
    </section>
  );
}
