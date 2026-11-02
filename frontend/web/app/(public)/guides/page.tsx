import {
  GuideLayout,
  GuideIllustration,
} from "@/components/public/guide-presentation";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowRight,
  BarChart3,
  Clock,
  ListChecks,
  MessageCircleHeart,
  ShieldAlert,
  Tags,
  Wallet,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { GuideCta } from "@/components/public/guide-cta";

const GUIDES = [
  {
    title: "Tags",
    description:
      "Comprendre les envies que vous sélectionnez dans le formulaire et leur rôle dans les recommandations.",
    href: "/guides/tags",
    illustration: "tags" as const,
    icon: Tags,
    available: true,
  },
  {
    title: "Score de match",
    description:
      "Comprendre ce que signifie le score affiché sur une destination.",
    href: "/guides/score-de-match",
    illustration: "score-de-match" as const,
    icon: BarChart3,
    available: true,
  },
  {
    title: "Budget",
    description:
      "Comprendre comment les budgets sont utilisés pour comparer les destinations.",
    href: "/guides/budget",
    illustration: "budget" as const,
    icon: Wallet,
    available: true,
  },
  {
    title: "Période et durée",
    description:
      "Comprendre pourquoi le mois et la durée du séjour peuvent changer les résultats.",
    href: "/guides/periode-et-duree",
    illustration: "periode-et-duree" as const,
    icon: Clock,
    available: true,
  },
  {
    title: "Preuves voyageurs",
    description:
      "Comprendre les signaux issus des avis : ambiance, prix perçu, propreté et retours disponibles.",
    href: "/guides/preuves-voyageurs",
    illustration: "preuves-voyageurs" as const,
    icon: MessageCircleHeart,
    available: true,
  },
  {
    title: "Shortlist et comparateur",
    description:
      "Comprendre comment sauvegarder plusieurs destinations puis les comparer avant de décider.",
    href: "/guides/shortlist-et-comparateur",
    illustration: "shortlist-et-comparateur" as const,
    icon: ListChecks,
    available: true,
  },
  {
    title: "Limites de l’application",
    description:
      "Comprendre ce que CapEnvia fait, ce qu’il ne fait pas et comment bien l’utiliser.",
    href: "/guides/limites",
    illustration: "limites" as const,
    icon: ShieldAlert,
    available: true,
  },
];

export const metadata = {
  title: "Guides",
  description:
    "Des guides simples pour comprendre les principaux éléments de CapEnvia.",
};

export default function GuidesPage() {
  return (
    <GuideLayout>
      <section className="guide-container">
        <div className="mb-8">
          <Button asChild variant="ghost">
            <Link href="/">
              <ArrowLeft className="mr-2 h-4 w-4" />
              Retour à l’accueil
            </Link>
          </Button>
        </div>

        <div className="guide-hero">
          <div className="guide-hero-copy">
            <Badge variant="secondary" className="mb-5">
              Guides CapEnvia
            </Badge>

            <h1 className="font-display text-5xl font-semibold tracking-tight md:text-6xl">
              Comprendre les repères de l’application.
            </h1>

            <p className="mt-5 text-base leading-7 text-muted-foreground">
              Ces guides expliquent simplement les éléments que vous voyez dans
              CapEnvia : les tags, les scores, les budgets, les périodes, les
              avis voyageurs et les outils de comparaison.
            </p>

            <p className="mt-3 text-base leading-7 text-muted-foreground">
              L’objectif n’est pas de vous noyer dans la technique, mais de vous
              aider à mieux lire les recommandations et à faire de meilleurs
              choix.
            </p>
          </div>
          <GuideIllustration topic="index" priority />
        </div>

        <div className="guide-directory">
          {GUIDES.map((guide) => {
            const Icon = guide.icon;

            const content = (
              <article className="guide-directory-card">
                <div className="guide-directory-copy">
                  <div className="guide-directory-label">
                    <Icon aria-hidden="true" />
                    Guide CapEnvia
                  </div>
                  <h2>{guide.title}</h2>
                  <p>{guide.description}</p>
                  <span className="guide-directory-action">
                    {guide.available ? "Lire le guide" : "Bientôt"}
                    <ArrowRight aria-hidden="true" />
                  </span>
                </div>
                <GuideIllustration topic={guide.illustration} compact />
              </article>
            );

            if (!guide.available) {
              return <div key={guide.title}>{content}</div>;
            }

            return (
              <Link key={guide.title} href={guide.href}>
                {content}
              </Link>
            );
          })}
        </div>

        <GuideCta
          eyebrow="Vous voulez tester directement ?"
          title="Faites un matching, puis revenez aux guides si quelque chose n’est pas clair."
          description="CapEnvia reste utilisable sans lire les guides. Ils sont là pour vous aider à mieux comprendre ce qui influence les recommandations."
          href="/trip-intent"
          actionLabel="Trouver ma destination"
        />
      </section>
    </GuideLayout>
  );
}
