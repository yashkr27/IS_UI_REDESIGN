import type { SVGProps } from "react";

const ICONS: Record<string, { paths: string[]; fill?: boolean }> = {
  "arrow-forward": { paths: ["M5 12h14", "m13 6 6 6-6 6"] },
  "arrow-down": { paths: ["M12 5v14", "m6 13 6 6 6-6"] },
  "play-circle": {
    paths: ["M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18Z", "m10 9 5 3-5 3V9Z"],
  },
  "check-circle": {
    paths: ["M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18Z", "m8.5 12.5 2.5 2.5 4.5-5.5"],
  },
  check: { paths: ["m5 13 4 4L19 7"] },
  close: { paths: ["M6 6l12 12", "M18 6 6 18"] },
  "shield-check": {
    paths: [
      "M12 3l7 3v5c0 4.6-3 7.6-7 9-4-1.4-7-4.4-7-9V6l7-3Z",
      "m9 12 2 2 4-4.5",
    ],
  },
  contacts: {
    paths: [
      "M16 21v-2a4 4 0 0 0-4-4H7a4 4 0 0 0-4 4v2",
      "M9.5 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8Z",
      "M20 8h.01M20 12h.01M20 16h.01",
    ],
  },
  link: {
    paths: [
      "M10 13a5 5 0 0 0 7.54.54l2.92-2.92a5 5 0 0 0-7.07-7.07L11.75 5.26",
      "M14 11a5 5 0 0 0-7.54-.54L3.54 13.4a5 5 0 0 0 7.07 7.07l1.71-1.71",
    ],
  },
  mail: { paths: ["M3 5h18v14H3z", "m3 7 9 6 9-6"] },
  "edit-note": {
    paths: ["M12 20h9", "M16.5 3.5a2.12 2.12 0 0 1 3 3L8 18l-4 1 1-4 11.5-11.5Z"],
  },
  verified: {
    paths: [
      "M3.85 8.62a4 4 0 0 1 4.78-4.77 4 4 0 0 1 6.74 0 4 4 0 0 1 4.78 4.78 4 4 0 0 1 0 6.74 4 4 0 0 1-4.77 4.78 4 4 0 0 1-6.75 0 4 4 0 0 1-4.78-4.77 4 4 0 0 1 0-6.76Z",
      "m9 12 2 2 4-4",
    ],
  },
  info: {
    paths: ["M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18Z", "M12 8h.01", "M11 12h1v4h1"],
  },
  "task-alt": {
    paths: ["M21.8 10A10 10 0 1 1 17 3.34", "m9 11 3 3L22 4"],
  },
  refresh: { paths: ["M21 12a9 9 0 1 1-2.64-6.36L21 8", "M21 3v5h-5"] },
  "expand-more": { paths: ["m6 9 6 6 6-6"] },
  menu: { paths: ["M4 6h16", "M4 12h16", "M4 18h16"] },
  pause: { paths: ["M8 5v14", "M16 5v14"] },
  "play-arrow": { paths: ["m8 5 11 7-11 7V5Z"], fill: true },
};

export type IconName = keyof typeof ICONS;

export function Icon({
  name,
  className = "h-4 w-4",
  ...rest
}: {
  name: IconName;
  className?: string;
} & Omit<SVGProps<SVGSVGElement>, "name">) {
  const icon = ICONS[name];
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      className={className}
      fill={icon.fill ? "currentColor" : "none"}
      stroke={icon.fill ? "none" : "currentColor"}
      strokeWidth={icon.fill ? undefined : 2}
      strokeLinecap="round"
      strokeLinejoin="round"
      {...rest}
    >
      {icon.paths.map((d) => (
        <path key={d} d={d} />
      ))}
    </svg>
  );
}
