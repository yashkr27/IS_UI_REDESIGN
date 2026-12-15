import type { Metadata } from "next";
import localFont from "next/font/local";
import "./globals.css";

const plusJakartaSans = localFont({
  src: "./fonts/plus-jakarta-sans-latin-wght.woff2",
  weight: "300 800",
  variable: "--font-plus-jakarta",
  display: "swap",
});

const inter = localFont({
  src: "./fonts/inter-latin-wght.woff2",
  weight: "300 800",
  variable: "--font-inter",
  display: "swap",
});

const sourceSerif = localFont({
  src: [
    { path: "./fonts/source-serif-4-latin-wght.woff2", weight: "300 700", style: "normal" },
    { path: "./fonts/source-serif-4-latin-wght-italic.woff2", weight: "300 700", style: "italic" },
  ],
  variable: "--font-serif",
  display: "swap",
});

export const metadata: Metadata = {
  title: "InterviewSurge — Stop Applying, Start Interviewing",
  description:
    "AI + Human job search concierge — tell us the roles, locations, and salary you want and InterviewSurge curates roles, tailors your CV, prepares applications, and drafts outreach",
  icons: {
    icon: "/interview_surge_fav.png",
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body
        className={`${plusJakartaSans.variable} ${inter.variable} ${sourceSerif.variable} bg-surge-bg font-display text-surge-fg antialiased`}
      >
        {children}
      </body>
    </html>
  );
}
