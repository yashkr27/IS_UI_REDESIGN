import Link from "next/link";
import Image from "next/image";

const productLinks = [
  { href: "/#pricing", label: "Pricing" },
  { href: "/#how-it-works", label: "How it works" },
];

const resourceLinks = [
  { href: "/#faq", label: "FAQ" },
  { href: "/login", label: "Login" },
];

const companyLinks = [
  { href: "/book-a-call", label: "Book a call" },
  { href: "mailto:support@interviewsurge.com", label: "support@interviewsurge.com" },
];

export function Footer() {
  return (
    <footer className="border-t border-surge-border bg-white text-surge-fg">
      <div className="mx-auto max-w-[1200px] px-gutter py-10 lg:px-gutter-lg lg:py-12">
        <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-[2fr_1fr_1fr_minmax(max-content,1.3fr)]">
          <div>
            <Link href="/" className="inline-block">
              <Image
                src="/logo.png"
                alt="InterviewSurge"
                width={856}
                height={146}
                className="h-8 w-auto"
              />
            </Link>
            <p className="mt-3.5 max-w-sm text-sm font-light leading-relaxed text-surge-fg">
              We don&apos;t guarantee — we just make you interview-ready: roles found, CV tailored,
              outreach drafted
            </p>
          </div>

          <FooterColumn title="Product" links={productLinks} />
          <FooterColumn title="Resources" links={resourceLinks} />
          <FooterColumn title="Contact" links={companyLinks} />
        </div>

        <div className="mt-8 flex flex-col gap-4 border-t border-surge-border pt-6 text-xs font-light text-surge-fg sm:flex-row sm:items-center sm:justify-between">
          <span>© {new Date().getFullYear()} InterviewSurge · All rights reserved</span>
          <div className="flex gap-5">
            <Link href="/#faq" className="underline-offset-4 hover:underline">
              Privacy
            </Link>
            <Link href="/#faq" className="underline-offset-4 hover:underline">
              Terms
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}

function FooterColumn({
  title,
  links,
}: {
  title: string;
  links: { href: string; label: string }[];
}) {
  return (
    <div>
      <h3 className="text-xs font-semibold uppercase tracking-[0.18em] text-surge-fg">
        {title}
      </h3>
      <ul className="mt-4 space-y-3 text-sm font-light text-surge-fg">
        {links.map((link) => (
          <li key={link.label}>
            {link.href.startsWith("mailto:") ? (
              <a href={link.href} className="underline-offset-4 hover:underline">
                {link.label}
              </a>
            ) : (
              <Link href={link.href} className="underline-offset-4 hover:underline">
                {link.label}
              </Link>
            )}
          </li>
        ))}
      </ul>
    </div>
  );
}
