import Link from "next/link";
import { ArrowRight } from "lucide-react";

type GuideCtaProps = {
  eyebrow: string;
  title: string;
  description: string;
  href: string;
  actionLabel: string;
};

export function GuideCta({
  eyebrow,
  title,
  description,
  href,
  actionLabel,
}: GuideCtaProps) {
  return (
    <section className="guide-cta">
      <div>
        <p className="guide-cta-eyebrow">{eyebrow}</p>
        <h2>{title}</h2>
        <p>{description}</p>
      </div>
      <Link href={href}>
        {actionLabel}
        <ArrowRight aria-hidden="true" />
      </Link>
    </section>
  );
}
