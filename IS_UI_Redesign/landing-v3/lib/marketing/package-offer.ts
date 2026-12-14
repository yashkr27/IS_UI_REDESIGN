import type { PackageKey } from "@/lib/marketing/packages";

export const APPLICATION_ALLOWANCE = 600;
export const LIST_PRICE = "$400";
export const PROMO_PRICE = "$200";
export const PROMO_LABEL = "50% off, limited time";
export const PACKAGE_VALIDITY = "12 months";

export const FREE_TRIAL_DAYS = 14;
export const FREE_TRIAL_APPLICATIONS = 100;

export const FREE_TRIAL_HEADLINE = `${FREE_TRIAL_DAYS} days free`;
export const FREE_TRIAL_ENTRY_LINE = `${FREE_TRIAL_DAYS}-day free trial · ${FREE_TRIAL_APPLICATIONS} job packages · no card, no auto-renewal`;
export const FREE_TRIAL_LINE = FREE_TRIAL_ENTRY_LINE;

export const ALLOWANCE_HEADLINE = `${APPLICATION_ALLOWANCE} job packages`;

const PER_JOB_WITH_CONTACT =
  "A CV written for that exact role, the right person to send it to, and your application in their hands.";
const PER_JOB_WITHOUT_CONTACT =
  "A CV written for that exact role, and your application in the employer's hands.";

export function perJobPromise(plan: PackageKey | "trial" | null): string {
  return plan === null || plan === "starter" ? PER_JOB_WITHOUT_CONTACT : PER_JOB_WITH_CONTACT;
}

export const SUBMISSION_LINE =
  "You unlock the job, then choose: we apply for you, or you apply yourself. Where an employer insists an application comes from your own account, we hand yours over finished — one click and it's gone.";
