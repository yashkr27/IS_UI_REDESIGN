export const STAGES: ReadonlyArray<{ n: number; shortLabel: string; label: string }> = [
  { n: 1, shortLabel: "Preferences", label: "1. Preferences" },
  { n: 2, shortLabel: "Matched Jobs", label: "2. Matched Jobs" },
  { n: 3, shortLabel: "CV Analyzer", label: "3. CV Analyzer" },
  { n: 4, shortLabel: "Tailored CV", label: "4. Tailored CV" },
  { n: 5, shortLabel: "App Prep", label: "5. App Prep" },
  { n: 6, shortLabel: "Submission", label: "6. Submission" },
  { n: 7, shortLabel: "Dashboard", label: "7. Dashboard" },
  { n: 8, shortLabel: "Live Tracking", label: "8. Live Tracking" },
];

export const STAGE_COPY: Record<number, { kicker: string; title: string }> = {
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

export const SENIORITY_OPTIONS = [
  "Principal / Staff / Lead",
  "Senior Engineer (5–8y)",
  "Director / VP Engineering",
] as const;

export const MATCHED_JOBS = [
  {
    id: "vercel",
    badge: "▲",
    company: "Vercel",
    title: "Frontend Engineer, Core Platform",
    tag: "Series D",
    meta: "Vercel · Remote US · $180k – $220k · Staff Level",
    score: "96%",
    scoreNum: 96,
    primary: true,
    contactInitials: "ER",
    contactName: "Elena R.",
    contactRole: "VP Engineering · Vercel",
    contactLinkedin: "linkedin.com/in/elena-r•••",
    contactEmail: "e••••@vercel.com",
    outreachDraft:
      "“Hi Elena — I noticed Vercel is scaling its Core Platform team. I’ve led frontend platform work that cut TTFB by 41%. I’d welcome a quick conversation about how that experience could help your team.”",
  },
  {
    id: "anthropic",
    badge: "A",
    company: "Anthropic",
    tag: "Public AI",
    title: "Machine Learning Systems Engineer",
    meta: "Anthropic · San Francisco / Hybrid · $210k – $260k",
    score: "91%",
    scoreNum: 91,
    primary: false,
    contactInitials: "DK",
    contactName: "David K.",
    contactRole: "Talent Partner · Anthropic",
    contactLinkedin: "linkedin.com/in/david-k•••",
    contactEmail: "d••••@anthropic.com",
    outreachDraft:
      "“Hi David — following up on the ML Systems Engineer opening. I’ve led high-throughput inference tooling and platform reliability initiatives and would welcome a brief intro.”",
  },
  {
    id: "stripe",
    badge: "S",
    company: "Stripe",
    tag: "Fintech Tier 1",
    meta: "Stripe · Remote Global · $195k – $240k",
    title: "Senior Infrastructure Architect",
    score: "89%",
    scoreNum: 89,
    primary: false,
    contactInitials: "MC",
    contactName: "Marc C.",
    contactRole: "Engineering Recruiting · Stripe",
    contactLinkedin: "linkedin.com/in/marc-c•••",
    contactEmail: "m••••@stripe.com",
    outreachDraft:
      "“Hi Marc — I noticed Stripe is hiring for Senior Infrastructure Architect. My work scaling multi-region payment surfaces aligns closely with the role.”",
  },
] as const;

export const ALIGNMENT_BARS = [
  { label: "Direct technical stack fit", pct: 96 },
  { label: "System design & scale evidence", pct: 92 },
  { label: "Executive narrative resonance", pct: 95 },
] as const;

export const PREP_ITEMS: ReadonlyArray<{ label: string; meta: string; comingSoon?: boolean }> = [
  { label: "Role-specific 2-page executive CV attached", meta: "PDF · 412 KB" },
  { label: "Cover letter, when the application asks for one", meta: "Word · 280 words" },
  { label: "Screening answers drafted from your profile", meta: "4 responses" },
  { label: "Hiring manager & recruiter identified", meta: "VP Eng + lead recruiter" },
];

export type DashFilterKey = "all" | "applied" | "interview" | "offer";

export interface DashRow {
  company: string;
  role: string;
  comp: string;
  score: string;
  status: string;
  statusTone: "good" | "solid" | "neutral";
  contact: string;
  category: Exclude<DashFilterKey, "all">;
}

export const DASH_ROWS: readonly DashRow[] = [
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

export const DASH_FILTERS: ReadonlyArray<{ key: DashFilterKey; label: string }> = [
  { key: "all", label: "All" },
  { key: "applied", label: "Applied" },
  { key: "interview", label: "Interviewing" },
  { key: "offer", label: "Offer" },
];

export const TRACK_COLUMNS: ReadonlyArray<{
  title: string;
  dot: string;
  cards: ReadonlyArray<{
    company: string;
    role: string;
    note: string;
    noteTone?: string;
    ring?: boolean;
  }>;
}> = [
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
