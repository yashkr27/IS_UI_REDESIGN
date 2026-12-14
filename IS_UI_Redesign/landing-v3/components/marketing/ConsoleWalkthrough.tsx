"use client";

import { useEffect, useRef, useState } from "react";
import { Icon } from "@/components/marketing/Icon";

const STAGES: { n: number; label: string }[] = [
  { n: 1, label: "1. Preferences" },
  { n: 2, label: "2. Matched Jobs" },
  { n: 3, label: "3. CV Analyzer" },
  { n: 4, label: "4. Tailored CV" },
  { n: 5, label: "5. App Prep" },
  { n: 6, label: "6. Submission" },
  { n: 7, label: "7. Dashboard" },
  { n: 8, label: "8. Live Tracking" },
];

const STAGE_COPY: Record<number, { kicker: string; title: string }> = {
  1: { kicker: "Interactive Platform Walkthrough", title: "See InterviewSurge in action" },
  2: {
    kicker: "Matched Jobs + Recruiter Intelligence",
    title: "Find the right role — and the right person to contact",
  },
  3: { kicker: "CV Alignment Engine", title: "Turn your experience into a stronger match" },
  4: { kicker: "Role-Tailored Dossier", title: "Present your story for the opportunity" },
  5: { kicker: "Human-Checked Application", title: "Review a complete application package" },
  6: { kicker: "Applied for you", title: "Approve once. We handle the submission." },
  7: { kicker: "Your dashboard", title: "Know where every application stands" },
  8: { kicker: "Your interviews", title: "Track every opportunity in one place" },
};

function ComingSoonPill() {
  return (
    <span className="inline-flex shrink-0 items-center rounded-full border border-surge-border px-2 py-0.5 text-label-caps font-medium uppercase tracking-wider text-surge-muted">
      Coming soon
    </span>
  );
}

function PanelHeader({
  kicker,
  title,
  trailing,
}: {
  kicker: string;
  title: string;
  trailing?: React.ReactNode;
}) {
  return (
    <div className="mb-space-md flex items-start justify-between gap-3">
      <div>
        <span className="text-label-caps font-semibold uppercase tracking-widest text-surge-muted">
          {kicker}
        </span>
        <h3 className="mt-1 font-serif text-xl font-semibold tracking-tight text-surge-fg sm:text-2xl">
          {title}
        </h3>
      </div>
      {trailing ? <div className="shrink-0">{trailing}</div> : null}
    </div>
  );
}

function Pill({
  children,
  tone = "neutral",
}: {
  children: React.ReactNode;
  tone?: "neutral" | "good" | "solid";
}) {
  const tones = {
    neutral: "bg-surge-containerHigh text-surge-fg",
    solid: "bg-emerald-600 text-white",
    good: "bg-emerald-100 text-emerald-800",
  } as const;
  return (
    <span
      className={`inline-flex items-center rounded-full px-2.5 py-1 text-label-caps font-semibold uppercase tracking-wider ${tones[tone]}`}
    >
      {children}
    </span>
  );
}

function Field({
  label,
  defaultValue,
  select,
  options,
}: {
  label: string;
  defaultValue?: string;
  select?: boolean;
  options?: string[];
}) {
  const id = `walkthrough-field-${label.toLowerCase().replace(/[^a-z]+/g, "-")}`;
  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={id} className="text-label-md font-medium text-surge-fg">
        {label}
      </label>
      {select ? (
        <select
          id={id}
          aria-readonly
          defaultValue={options?.[0]}
          className="w-full rounded-lg bg-surge-surface px-3.5 py-2.5 text-body-md text-surge-fg shadow-soft outline-none focus:ring-1 focus:ring-surge-fg"
        >
          {options?.map((option) => (
            <option key={option}>{option}</option>
          ))}
        </select>
      ) : (
        <input
          id={id}
          type="text"
          readOnly
          defaultValue={defaultValue}
          className="w-full rounded-lg bg-surge-surface px-3.5 py-2.5 text-body-md text-surge-fg shadow-soft outline-none focus:ring-1 focus:ring-surge-fg"
        />
      )}
    </div>
  );
}

function PreferencesPanel({ onNext }: { onNext: () => void }) {
  return (
    <div className="flex w-full max-w-2xl flex-col lg:max-w-4xl">
      <PanelHeader
        kicker="Stage 01 / Target Profile"
        title="Define your dream career parameters"
        trailing={<span className="text-body-sm text-surge-muted">Step 1 of 8</span>}
      />
      <div className="grid grid-cols-1 gap-space-md rounded-xl bg-surge-containerLow p-space-lg sm:grid-cols-2">
        <Field label="Target Job Titles" defaultValue="Staff / Lead Frontend Engineer" />
        <Field
          label="Seniority Depth"
          select
          options={["Principal / Staff / Lead", "Senior Engineer (5–8y)", "Director / VP Engineering"]}
        />
        <Field label="Work Modality" defaultValue="Remote (US / Global Anywhere)" />
        <Field label="Minimum Compensation" defaultValue="$185,000 + Equity Base" />
        <div className="sm:col-span-2">
          <Field
            label="Exclude Organizations / Workplaces"
            defaultValue="Amazon, Meta, Legacy Defense, Contract Agency"
          />
        </div>
      </div>
      <div className="mt-space-md flex flex-col items-start justify-between gap-3 sm:flex-row sm:items-center">
        <span className="inline-flex items-center gap-1.5 text-body-sm text-surge-muted">
          <Icon name="shield-check" className="h-[18px] w-[18px] text-emerald-700" />
          Encrypted strictly for you — never sold, never shared
        </span>
        <button
          type="button"
          onClick={onNext}
          className="inline-flex items-center gap-2 rounded-full bg-surge-fg px-space-lg py-2.5 text-label-md font-medium text-white transition-opacity hover:opacity-90"
        >
          Save &amp; Match Jobs
          <Icon name="arrow-forward" className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
}

const MATCHED_JOBS = [
  {
    badge: "▲",
    title: "Frontend Engineer, Core Platform",
    tag: "Series D",
    meta: "Vercel · Remote US · $180k – $220k · Staff Level",
    score: "96%",
    primary: true,
  },
  {
    badge: "A",
    tag: "Public AI",
    title: "Machine Learning Systems Engineer",
    meta: "Anthropic · San Francisco / Hybrid · $210k – $260k",
    score: "91%",
    primary: false,
  },
  {
    badge: "S",
    tag: "Fintech Tier 1",
    meta: "Stripe · Remote Global · $195k – $240k",
    title: "Senior Infrastructure Architect",
    score: "89%",
    primary: false,
  },
] as const;

function MatchedJobsPanel({ onNext }: { onNext: () => void }) {
  return (
    <div className="flex w-full max-w-3xl flex-col lg:max-w-4xl">
      <PanelHeader
        kicker="Stage 02 / Matched roles"
        title="Verified matches + recruiter contacts"
        trailing={<Pill>Updated 8m ago</Pill>}
      />
      <div className="space-y-3">
        {MATCHED_JOBS.map((job) => (
          <div
            key={job.title}
            className="flex flex-col gap-3 rounded-xl bg-surge-containerLow p-space-md shadow-soft transition-colors hover:bg-surge-surface sm:flex-row sm:items-center sm:justify-between"
          >
            <div className="flex items-center gap-space-md">
              <div
                className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full font-serif font-semibold ${
                  job.primary ? "bg-surge-fg text-white" : "bg-surge-containerHigh text-surge-fg"
                }`}
                aria-hidden="true"
              >
                {job.badge}
              </div>
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-headline-sm font-semibold text-surge-fg">{job.title}</span>
                  <span className="rounded-full bg-surge-surface px-2 py-0.5 text-label-caps font-semibold uppercase text-surge-muted ring-1 ring-surge-border">
                    {job.tag}
                  </span>
                </div>
                <div className="mt-0.5 text-body-sm text-surge-muted">{job.meta}</div>
              </div>
            </div>
            <div className="flex shrink-0 items-center justify-between gap-4 sm:justify-end">
              <div className="text-right">
                <div className="text-headline-sm font-bold text-surge-fg">{job.score}</div>
                <div className="text-label-caps uppercase text-surge-muted">Match score</div>
              </div>
              <button
                type="button"
                onClick={onNext}
                className={`rounded-full px-space-md py-2 text-label-md font-medium transition-opacity ${
                  job.primary
                    ? "bg-surge-fg text-white hover:opacity-90"
                    : "bg-surge-containerHigh text-surge-fg hover:opacity-80"
                }`}
              >
                Analyze
              </button>
            </div>
          </div>
        ))}
      </div>
      <div className="mt-space-md grid grid-cols-1 gap-space-md md:grid-cols-2">
        <div className="rounded-xl bg-surge-containerLow p-space-md shadow-soft">
          <div className="mb-3 flex items-center justify-between">
            <div>
              <span className="text-label-caps font-semibold uppercase tracking-widest text-surge-muted">
                Recruiter intelligence
              </span>
              <h4 className="mt-0.5 text-headline-sm font-semibold text-surge-fg">
                Warm outreach contacts found
              </h4>
            </div>
            <Icon name="contacts" className="h-5 w-5 text-emerald-700" />
          </div>
          <div className="mb-3 flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-surge-containerHigh font-semibold text-surge-fg">
              ER
            </div>
            <div>
              <div className="text-body-sm font-semibold text-surge-fg">Elena R.</div>
              <div className="text-body-sm text-surge-muted">VP Engineering · Vercel</div>
            </div>
          </div>
          <div className="space-y-1.5 text-body-sm">
            <div className="flex items-center gap-2 text-surge-muted">
              <Icon name="link" className="h-4 w-4 shrink-0" />
              <span className="text-surge-fg">linkedin.com/in/elena-r•••</span>
            </div>
            <div className="flex items-center gap-2 text-surge-muted">
              <Icon name="mail" className="h-4 w-4 shrink-0" />
              <span className="text-surge-fg">e••••@vercel.com</span>
            </div>
          </div>
        </div>
        <div className="rounded-xl bg-surge-containerLow p-space-md shadow-soft">
          <div className="mb-3 flex items-center justify-between">
            <div>
              <span className="text-label-caps font-semibold uppercase tracking-widest text-surge-muted">
                Personalized outreach
              </span>
              <h4 className="mt-0.5 text-headline-sm font-semibold text-surge-fg">
                Cold email ready to review
              </h4>
            </div>
            <Icon name="edit-note" className="h-5 w-5 text-surge-fg" />
          </div>
          <p className="mb-3 text-body-sm leading-relaxed text-surge-muted">
            “Hi Elena — I noticed Vercel is scaling its Core Platform team. I’ve led frontend
            platform work that cut TTFB by 41%. I’d welcome a quick conversation about how that
            experience could help your team.”
          </p>
          <div className="flex items-center justify-between gap-2">
            <span className="text-label-caps font-semibold uppercase tracking-widest text-emerald-700">
              Human-reviewed draft
            </span>
            <button
              type="button"
              onClick={onNext}
              className="rounded-full bg-surge-fg px-space-md py-2 text-label-md font-medium text-white transition-opacity hover:opacity-90"
            >
              Review &amp; Tailor
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

const ALIGNMENT_BARS = [
  { label: "Direct technical stack fit", pct: 96 },
  { label: "System design & scale evidence", pct: 92 },
  { label: "Executive narrative resonance", pct: 95 },
] as const;

function CvAnalyzerPanel({ onNext }: { onNext: () => void }) {
  return (
    <div className="flex w-full max-w-2xl flex-col lg:max-w-4xl">
      <PanelHeader
        kicker="Stage 03 / Deep Alignment"
        title="ATS & competency alignment score"
        trailing={<span className="text-body-sm text-surge-muted">Target: Vercel Core Platform</span>}
      />
      <div className="grid grid-cols-1 items-center gap-space-lg rounded-xl bg-surge-containerLow p-space-xl md:grid-cols-12">
        <div className="flex flex-col items-center justify-center text-center md:col-span-5">
          <div className="relative flex h-36 w-36 items-center justify-center">
            <svg viewBox="0 0 100 100" className="h-full w-full -rotate-90">
              <circle cx="50" cy="50" r="42" strokeWidth="8" className="fill-none stroke-surge-containerHigh" />
              <circle
                cx="50"
                cy="50"
                r="42"
                strokeWidth="8"
                strokeDasharray="264"
                strokeDashoffset="15"
                strokeLinecap="round"
                className="fill-none stroke-surge-fg"
              />
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center">
              <span className="text-3xl font-bold text-surge-fg">94%</span>
              <span className="text-label-caps uppercase text-surge-muted">Total match</span>
            </div>
          </div>
          <p className="mt-3 text-body-sm text-surge-muted">Strong match for this role</p>
        </div>
        <div className="space-y-3.5 md:col-span-7">
          {ALIGNMENT_BARS.map((bar) => (
            <div key={bar.label}>
              <div className="mb-1 flex justify-between text-body-sm text-surge-fg">
                <span className="font-medium">{bar.label}</span>
                <span className="font-semibold">{bar.pct}%</span>
              </div>
              <div className="h-2 w-full overflow-hidden rounded-full bg-surge-containerHigh">
                <div className="h-full rounded-full bg-surge-fg" style={{ width: `${bar.pct}%` }} />
              </div>
            </div>
          ))}
          <div className="pt-2">
            <button
              type="button"
              onClick={onNext}
              className="w-full rounded-full bg-surge-fg py-2.5 text-center text-label-md font-medium text-white shadow-soft transition-opacity hover:opacity-90"
            >
              Review role-tailored CV version →
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

function TailoredCvPanel({ onNext }: { onNext: () => void }) {
  return (
    <div className="flex w-full max-w-4xl flex-col">
      <PanelHeader
        kicker="Stage 04 / CV Tailoring"
        title="Side-by-side narrative alignment"
        trailing={<Pill>Tailored for this role</Pill>}
      />
      <div className="grid grid-cols-1 gap-space-md md:grid-cols-2">
        <div className="flex flex-col justify-between rounded-xl border border-dashed border-surge-borderStrong bg-surge-containerLow p-space-lg">
          <div>
            <div className="mb-2 text-label-caps font-semibold uppercase tracking-widest text-surge-muted">
              Original baseline CV
            </div>
            <h4 className="mb-3 text-headline-sm font-medium text-surge-fg">Senior Frontend Engineer</h4>
            <p className="mb-4 text-body-sm leading-relaxed text-surge-muted">
              “Built React components and web apps; worked with backend teams on REST APIs. Improved
              site speed (TTFB down ~40%, ~12M daily users). Helped close a ~$1.4M enterprise deal.”
            </p>
          </div>
          <div className="flex items-center gap-2 rounded-lg bg-surge-surface p-2.5 text-body-sm text-surge-muted">
            <Icon name="info" className="h-4 w-4 shrink-0" />
            Impact buried, not aimed at this role.
          </div>
        </div>
        <div className="flex flex-col justify-between rounded-xl bg-surge-surface p-space-lg shadow-medium ring-2 ring-surge-fg">
          <div>
            <div className="mb-2 flex items-center justify-between">
              <div className="text-label-caps font-bold uppercase tracking-widest text-surge-fg">
                For: Staff Platform Architect, Vercel
              </div>
              <Icon name="verified" className="h-[18px] w-[18px] text-emerald-700" />
            </div>
            <p className="mb-4 text-body-sm leading-relaxed text-surge-fg">
              “Built React components and web apps; worked with backend teams on REST APIs. Improved
              site speed across 12M DAU, cutting TTFB by 41%. Helped close a ~$1.4M enterprise deal.”
            </p>
          </div>
          <div className="flex flex-col gap-2 rounded-lg bg-surge-containerLow p-2.5 text-body-sm text-surge-fg sm:flex-row sm:items-center sm:justify-between">
            <span className="font-semibold text-emerald-700">
              ✓ Keywords matched: React, REST APIs, TTFB
            </span>
            <button
              type="button"
              onClick={onNext}
              className="shrink-0 self-start rounded-full bg-surge-fg px-3 py-1 text-label-caps uppercase text-white sm:self-auto"
            >
              Select
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

const PREP_ITEMS: { label: string; meta: string; comingSoon?: boolean }[] = [
  { label: "Role-specific 2-page executive CV attached", meta: "PDF · 412 KB" },
  { label: "Cover letter, when the application asks for one", meta: "Word · 280 words" },
  { label: "Screening answers drafted from your profile", meta: "4 responses" },
  { label: "Hiring manager & recruiter identified", meta: "VP Eng + lead recruiter" },
];

function AppPrepPanel({ onEdit, onNext }: { onEdit: () => void; onNext: () => void }) {
  return (
    <div className="flex w-full max-w-2xl flex-col lg:max-w-4xl">
      <PanelHeader
        kicker="Stage 05 / Assembly"
        title="Application ready for your review"
        trailing={<Pill tone="good">Human quality checked</Pill>}
      />
      <div className="space-y-3 rounded-xl bg-surge-containerLow p-space-xl">
        {PREP_ITEMS.map((item) => (
          <div
            key={item.label}
            className="flex flex-col gap-1 rounded-lg bg-surge-surface p-3 sm:flex-row sm:items-center sm:justify-between"
          >
            <span className="inline-flex items-center gap-3 text-body-sm font-medium text-surge-fg">
              <Icon name="check-circle" className="h-5 w-5 shrink-0 text-emerald-600" />
              {item.label}
              {item.comingSoon ? <ComingSoonPill /> : null}
            </span>
            <span className="font-mono text-body-sm text-surge-muted sm:pl-8">{item.meta}</span>
          </div>
        ))}
        <div className="flex flex-col items-stretch justify-end gap-3 pt-4 sm:flex-row sm:items-center">
          <button
            type="button"
            onClick={onEdit}
            className="rounded-full bg-surge-containerHigh px-space-md py-2.5 text-label-md font-medium text-surge-fg transition-colors hover:opacity-90"
          >
            Edit dossier
          </button>
          <button
            type="button"
            onClick={onNext}
            className="rounded-full bg-surge-fg px-space-xl py-2.5 text-label-md font-medium text-white shadow-soft transition-opacity hover:opacity-90"
          >
            Approve — we apply for you →
          </button>
        </div>
      </div>
    </div>
  );
}

function SubmissionPanel({ onNext }: { onNext: () => void }) {
  return (
    <div className="flex w-full max-w-xl flex-col items-center text-center lg:max-w-4xl">
      <div className="mb-space-md flex h-16 w-16 items-center justify-center rounded-full bg-surge-containerHigh text-surge-fg">
        <Icon name="task-alt" className="h-8 w-8" />
      </div>
      <span className="mb-1 text-label-caps font-semibold uppercase tracking-widest text-surge-muted">
        Stage 06 / Applied for you
      </span>
      <h3 className="mb-2 font-serif text-headline-md text-surge-fg">Application submitted</h3>
      <p className="mb-space-lg max-w-md text-body-md text-surge-muted">
        Our team submitted your application on the company’s own site. Your note to the recruiter is
        ready: send it yourself, or on the $1,999 plan we send it for you, with your OK.
      </p>
      <div className="mb-space-lg w-full space-y-2 rounded-xl bg-surge-containerLow p-space-md text-left shadow-soft">
        <div className="flex items-center justify-between gap-3 text-body-sm">
          <span className="text-surge-muted">Submission timestamp</span>
          <span className="font-mono text-surge-fg">Today, 09:42</span>
        </div>
        <div className="flex items-center justify-between gap-3 text-body-sm">
          <span className="text-surge-muted">Recruiter outreach status</span>
          <span className="font-medium text-emerald-700">
            Recruiter note ready: send it, or we send it for you
          </span>
        </div>
        <div className="flex items-center justify-between gap-3 text-body-sm">
          <span className="text-surge-muted">Follow-up reminder</span>
          <span className="font-medium text-surge-fg">
            In 3 days <ComingSoonPill />
          </span>
        </div>
      </div>
      <button
        type="button"
        onClick={onNext}
        className="inline-flex items-center gap-2 rounded-full bg-surge-fg px-space-xl py-3 text-label-md font-medium text-white shadow-soft transition-opacity hover:opacity-90"
      >
        View Application In Dashboard
        <Icon name="arrow-forward" className="h-4 w-4" />
      </button>
    </div>
  );
}

type DashRow = {
  company: string;
  role: string;
  comp: string;
  score: string;
  status: string;
  statusTone: "good" | "solid" | "neutral";
  contact: string;
  category: "applied" | "interview" | "offer";
};

const DASH_ROWS: DashRow[] = [
  {
    company: "Vercel",
    role: "Lead Core Frontend Engineer",
    comp: "$180k – $220k",
    score: "96%",
    status: "Applied — CV attached",
    statusTone: "neutral",
    contact: "Elena R. (VP Eng)",
    category: "applied",
  },
  {
    company: "Anthropic",
    role: "Machine Learning Systems Architect",
    comp: "$210k – $260k",
    score: "91%",
    status: "Applied — screening answers sent",
    statusTone: "neutral",
    contact: "David K. (Talent Partner)",
    category: "applied",
  },
  {
    company: "Design-tools leader",
    role: "Staff Design Systems Engineer",
    comp: "$235,000 base",
    score: "98%",
    status: "Offer $235,000 + equity",
    statusTone: "solid",
    contact: "Sarah L. (VP Design)",
    category: "offer",
  },
  {
    company: "Top AI lab",
    role: "Staff Platform Architect",
    comp: "$195k – $240k",
    score: "89%",
    status: "Recruiter replied",
    statusTone: "good",
    contact: "Marc C. (Lead Recruiter)",
    category: "interview",
  },
  {
    company: "Datadog",
    role: "Principal Observability Specialist",
    comp: "$220k – $250k",
    score: "92%",
    status: "Applied — recruiter note ready",
    statusTone: "neutral",
    contact: "Team Application Portal",
    category: "applied",
  },
];

const DASH_FILTERS = [
  { key: "all", label: "All" },
  { key: "applied", label: "Applied" },
  { key: "interview", label: "Interviewing" },
  { key: "offer", label: "Offer" },
] as const;

function DashboardPanel() {
  const [filter, setFilter] = useState<(typeof DASH_FILTERS)[number]["key"]>("all");
  const rows = DASH_ROWS.filter((row) => filter === "all" || row.category === filter);
  const countFor = (key: (typeof DASH_FILTERS)[number]["key"]) =>
    key === "all" ? DASH_ROWS.length : DASH_ROWS.filter((row) => row.category === key).length;

  return (
    <div className="flex w-full max-w-4xl flex-col">
      <PanelHeader
        kicker="Stage 07 / Your dashboard"
        title="Know where every application stands"
        trailing={<span className="text-body-sm text-surge-muted">Illustration</span>}
      />
      <div className="no-scrollbar mb-4 flex max-w-full items-center gap-1 self-start overflow-x-auto rounded-full bg-surge-containerLow p-1.5">
        {DASH_FILTERS.map((tab) => {
          const active = filter === tab.key;
          return (
            <button
              key={tab.key}
              type="button"
              onClick={() => setFilter(tab.key)}
              aria-pressed={active}
              className={`whitespace-nowrap rounded-full px-3.5 py-1.5 text-label-md transition-colors ${
                active
                  ? "bg-surge-surface text-surge-fg shadow-soft"
                  : "text-surge-muted hover:text-surge-fg"
              }`}
            >
              {tab.label} ({countFor(tab.key)})
            </button>
          );
        })}
      </div>

      <div className="space-y-3 sm:hidden">
        {rows.map((row) => (
          <div key={row.company} className="rounded-xl bg-surge-surface p-space-md shadow-soft">
            <div className="flex items-start justify-between gap-3">
              <div>
                <div className="font-semibold text-surge-fg">{row.company}</div>
                <div className="mt-0.5 text-body-sm text-surge-muted">{row.role}</div>
              </div>
              <Pill tone={row.statusTone}>{row.status}</Pill>
            </div>
            <div className="mt-3 grid grid-cols-2 gap-x-4 gap-y-2 text-body-sm">
              <div>
                <div className="text-label-caps uppercase tracking-widest text-surge-muted">Target comp</div>
                <div className="mt-0.5 font-mono text-surge-fg">{row.comp}</div>
              </div>
              <div>
                <div className="text-label-caps uppercase tracking-widest text-surge-muted">CV match</div>
                <div className="mt-0.5 inline-flex items-center gap-1 font-semibold text-emerald-800">
                  <Icon name="check-circle" className="h-4 w-4" />
                  {row.score}
                </div>
              </div>
              <div className="col-span-2">
                <div className="text-label-caps uppercase tracking-widest text-surge-muted">Hiring contact</div>
                <div className="mt-0.5 text-surge-fg">{row.contact}</div>
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className="hidden w-full overflow-hidden rounded-xl bg-surge-surface shadow-medium sm:block">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[640px] text-left text-body-sm">
            <thead className="bg-surge-containerLow text-label-caps uppercase tracking-widest text-surge-muted">
              <tr>
                <th scope="col" className="px-space-lg py-3.5 font-semibold">Company &amp; role</th>
                <th scope="col" className="px-space-md py-3.5 font-semibold">Target comp</th>
                <th scope="col" className="px-space-md py-3.5 font-semibold">CV match</th>
                <th scope="col" className="px-space-md py-3.5 font-semibold">Status</th>
                <th scope="col" className="px-space-lg py-3.5 font-semibold">Hiring contact</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-surge-border text-surge-fg">
              {rows.map((row) => (
                <tr key={row.company} className="transition-colors hover:bg-surge-containerLow/50">
                  <td className="px-space-lg py-4">
                    <div className="font-semibold text-surge-fg">{row.company}</div>
                    <div className="mt-0.5 text-body-sm text-surge-muted">{row.role}</div>
                  </td>
                  <td className="px-space-md py-4 font-mono">{row.comp}</td>
                  <td className="px-space-md py-4">
                    <span className="inline-flex items-center gap-1 font-semibold text-emerald-800">
                      <Icon name="check-circle" className="h-4 w-4" />
                      {row.score}
                    </span>
                  </td>
                  <td className="px-space-md py-4">
                    <Pill tone={row.statusTone}>{row.status}</Pill>
                  </td>
                  <td className="px-space-lg py-4 text-surge-muted">{row.contact}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

const TRACK_COLUMNS: {
  title: string;
  dot: string;
  cards: { company: string; role: string; note: string; noteTone?: string; ring?: boolean }[];
}[] = [
  {
    title: "1. Applied (18)",
    dot: "bg-surge-borderStrong",
    cards: [
      { company: "Ramp", role: "Staff Platform", note: "Submitted 1d ago" },
      { company: "Datadog", role: "Systems Engineer", note: "Submitted 2d ago" },
    ],
  },
  {
    title: "2. Outreach (9)",
    dot: "bg-surge-fg",
    cards: [
      {
        company: "Cloud-platform leader",
        role: "Lead Core FE",
        note: "Recruiter replied",
        noteTone: "text-emerald-700 font-medium",
        ring: true,
      },
    ],
  },
  {
    title: "3. Interview (4)",
    dot: "bg-emerald-600",
    cards: [
      {
        company: "Top AI lab",
        role: "AI Platform Dev",
        note: "Final round Thu 2 PM",
        noteTone: "text-emerald-700 font-medium",
      },
      { company: "Payments leader", role: "Infra Specialist", note: "Tech screen passed" },
    ],
  },
  {
    title: "4. Offer (1)",
    dot: "bg-emerald-600",
    cards: [
      {
        company: "Design-tools leader",
        role: "Staff Engineer",
        note: "Offer $235,000 + equity",
        noteTone: "text-emerald-800 font-semibold",
        ring: true,
      },
    ],
  },
];

function LiveTrackingPanel({ onRestart }: { onRestart: () => void }) {
  return (
    <div className="flex w-full max-w-4xl flex-col">
      <PanelHeader
        kicker="Stage 08 / Live Oversight"
        title="Where every application stands"
        trailing={
          <button
            type="button"
            onClick={onRestart}
            className="inline-flex items-center gap-1 text-label-md text-surge-muted transition-colors hover:text-surge-fg"
          >
            <Icon name="refresh" className="h-4 w-4" />
            Restart demo
          </button>
        }
      />
      <div className="grid grid-cols-1 gap-space-sm sm:grid-cols-2 lg:grid-cols-4">
        {TRACK_COLUMNS.map((column) => (
          <div key={column.title} className="rounded-xl bg-surge-containerLow p-space-md shadow-soft">
            <div className="mb-3 flex items-center justify-between">
              <span className="text-label-caps font-semibold uppercase tracking-widest text-surge-fg">
                {column.title}
              </span>
              <span aria-hidden="true" className={`h-2 w-2 rounded-full ${column.dot}`} />
            </div>
            <div className="space-y-2">
              {column.cards.map((card) => (
                <div
                  key={card.company}
                  className={`rounded-lg bg-surge-surface p-3 shadow-soft ${
                    card.ring ? "ring-1 ring-surge-fg/20" : ""
                  }`}
                >
                  <div className="font-semibold text-surge-fg">{card.company}</div>
                  <div className="text-body-sm text-surge-muted">{card.role}</div>
                  <div className={`mt-2 font-mono text-[11px] ${card.noteTone ?? "text-surge-muted"}`}>
                    {card.note}
                  </div>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

const AUTOPLAY_MS = 4500;
const PROGRESS_TICK_MS = 50;

export function ConsoleWalkthrough() {
  const [stage, setStageState] = useState(1);
  const [userPaused, setUserPaused] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);
  const hoveringRef = useRef(false);
  const focusingRef = useRef(false);
  const clickedRef = useRef(false);
  const visibleRef = useRef(false);
  const progressRef = useRef<HTMLDivElement>(null);
  const elapsedRef = useRef(0);
  const sectionRef = useRef<HTMLElement>(null);
  const tabRefs = useRef<Record<number, HTMLButtonElement | null>>({});

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setReducedMotion(mq.matches);
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, []);

  useEffect(() => {
    const section = sectionRef.current;
    if (!section || !("IntersectionObserver" in window)) {
      visibleRef.current = true;
      return;
    }
    const observer = new IntersectionObserver(
      ([entry]) => {
        visibleRef.current = entry.isIntersecting;
      },
      { threshold: 0.35 },
    );
    observer.observe(section);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (reducedMotion) return;
    elapsedRef.current = 0;
    const timer = setInterval(() => {
      const blocked =
        !visibleRef.current ||
        hoveringRef.current ||
        focusingRef.current ||
        clickedRef.current ||
        userPaused;
      if (blocked) {
        elapsedRef.current = 0;
        if (progressRef.current) progressRef.current.style.width = "0%";
        return;
      }
      elapsedRef.current += PROGRESS_TICK_MS;
      if (elapsedRef.current >= AUTOPLAY_MS) {
        elapsedRef.current = 0;
        setStageState((current) => (current % 8) + 1);
      }
      if (progressRef.current) {
        progressRef.current.style.width = `${(elapsedRef.current / AUTOPLAY_MS) * 100}%`;
      }
    }, PROGRESS_TICK_MS);
    return () => clearInterval(timer);
  }, [reducedMotion, userPaused, stage]);

  useEffect(() => {
    if (typeof window === "undefined") return;
    if (!window.matchMedia("(max-width: 1023px)").matches) return;
    tabRefs.current[stage]?.scrollIntoView({
      behavior: "smooth",
      block: "nearest",
      inline: "center",
    });
  }, [stage]);

  const onShellClick = () => {
    clickedRef.current = true;
    setUserPaused(true);
  };

  const setStage = (next: number) => {
    setStageState(next);
  };

  const { kicker, title } = STAGE_COPY[stage] ?? STAGE_COPY[1];

  const renderPanel = (n: number) => {
    switch (n) {
      case 1:
        return <PreferencesPanel onNext={() => setStage(2)} />;
      case 2:
        return <MatchedJobsPanel onNext={() => setStage(3)} />;
      case 3:
        return <CvAnalyzerPanel onNext={() => setStage(4)} />;
      case 4:
        return <TailoredCvPanel onNext={() => setStage(5)} />;
      case 5:
        return <AppPrepPanel onEdit={() => setStage(4)} onNext={() => setStage(6)} />;
      case 6:
        return <SubmissionPanel onNext={() => setStage(7)} />;
      case 7:
        return <DashboardPanel />;
      case 8:
        return <LiveTrackingPanel onRestart={() => setStage(1)} />;
      default:
        return null;
    }
  };

  return (
    <section
      ref={sectionRef}
      id="how-it-works"
      className="w-full scroll-mt-24 pb-space-3xl"
      aria-label="Interactive platform walkthrough"
    >
      <div className="mb-space-md">
        <p
          className="mb-1 text-label-caps font-semibold uppercase tracking-widest text-surge-muted"
          aria-live="polite"
        >
          {kicker}
        </p>
        <h2 className="font-serif text-2xl tracking-tight text-surge-fg sm:text-headline-md">
          {title}
        </h2>
      </div>

      <div
        onClick={onShellClick}
        onMouseEnter={() => (hoveringRef.current = true)}
        onMouseLeave={() => (hoveringRef.current = false)}
        onFocusCapture={() => (focusingRef.current = true)}
        onBlurCapture={() => (focusingRef.current = false)}
        className="flex w-full flex-col overflow-hidden rounded-2xl border border-surge-border bg-surge-surface shadow-xl"
      >
        <div className="flex items-center justify-between bg-surge-containerLow px-space-lg py-3.5">
          <div className="flex min-w-0 items-center gap-2">
            <span aria-hidden="true" className="h-3 w-3 rounded-full bg-surge-borderStrong" />
            <span aria-hidden="true" className="h-3 w-3 rounded-full bg-surge-borderStrong" />
            <span aria-hidden="true" className="h-3 w-3 rounded-full bg-surge-borderStrong" />
            <span className="ml-2 hidden truncate font-mono text-body-sm text-surge-muted sm:inline">
              interviewsurge.com/dashboard
            </span>
          </div>
        </div>

        <div className="flex items-center border-b border-surge-border">
          <div
            role="tablist"
            aria-label="Walkthrough stages"
            className="no-scrollbar flex min-w-0 flex-1 items-center gap-1 overflow-x-auto bg-surge-surface p-1.5"
          >
            {STAGES.map((item) => {
              const active = item.n === stage;
              return (
                <button
                  key={item.n}
                  type="button"
                  ref={(el) => {
                    tabRefs.current[item.n] = el;
                  }}
                  role="tab"
                  aria-selected={active}
                  aria-controls={`walkthrough-stage-panel-${item.n}`}
                  id={`walkthrough-stage-tab-${item.n}`}
                  onClick={() => setStage(item.n)}
                  className={`relative shrink-0 whitespace-nowrap rounded-full px-4 py-2 text-label-md transition-colors ${
                    active
                      ? "bg-surge-containerLowest text-surge-fg shadow-soft ring-1 ring-surge-border"
                      : "text-surge-muted hover:text-surge-fg"
                  }`}
                >
                  {item.label}
                  {active && !reducedMotion ? (
                    <span
                      aria-hidden="true"
                      className="absolute inset-x-3 bottom-0.5 h-0.5 overflow-hidden rounded-full bg-surge-containerHigh"
                    >
                      <span ref={progressRef} className="block h-full w-0 rounded-full bg-surge-fg" />
                    </span>
                  ) : null}
                </button>
              );
            })}
          </div>
          {!reducedMotion ? (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                setUserPaused((paused) => {
                  const next = !paused;
                  clickedRef.current = !next ? false : clickedRef.current;
                  return next;
                });
              }}
              aria-label={userPaused ? "Play walkthrough" : "Pause walkthrough"}
              aria-pressed={userPaused}
              className="mr-2 shrink-0 rounded-full p-2 text-surge-muted transition-colors hover:text-surge-fg"
            >
              <Icon name={userPaused ? "play-arrow" : "pause"} className="h-4 w-4" />
            </button>
          ) : null}
        </div>

        <div className="relative flex min-h-[440px] items-center justify-center bg-surge-surface p-space-lg sm:p-space-xl">
          <div className="grid w-full justify-items-center">
            {STAGES.map(({ n }) => {
              const active = n === stage;
              return (
                <div
                  key={active ? `stage-${n}-on` : `stage-${n}-off`}
                  role="tabpanel"
                  id={`walkthrough-stage-panel-${n}`}
                  aria-labelledby={`walkthrough-stage-tab-${n}`}
                  aria-hidden={!active}
                  className={`col-start-1 row-start-1 flex w-full flex-col items-center ${
                    active ? "animate-fade-in" : "hidden lg:invisible lg:flex"
                  }`}
                >
                  {renderPanel(n)}
                </div>
              );
            })}
          </div>
        </div>
      </div>

      <p className="mt-space-md text-center text-body-sm text-surge-muted">
        Illustrative product preview — the people, companies and numbers above are an example, not a
        live feed.
      </p>
    </section>
  );
}
