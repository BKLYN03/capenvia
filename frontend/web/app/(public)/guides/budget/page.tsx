import {
  GuideLayout,
  GuideIllustration,
} from "@/components/public/guide-presentation";
import Link from "next/link";
import {
  ArrowLeft,
  BadgeCheck,
  Banknote,
  CreditCard,
  Gem,
  Info,
  Plane,
  Wallet,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { GuideCta } from "@/components/public/guide-cta";

const BUDGET_LEVELS = [
  {
    title: "Budget doux",
    subtitle: "Optimiser sans se priver",
    icon: Banknote,
    description:
      "Pour chercher des destinations accessibles, limiter les dépenses quotidiennes et garder une bonne marge sur place.",
    examples: ["hébergement simple", "repas raisonnables", "transports locaux"],
  },
  {
    title: "Budget modéré",
    subtitle: "Bon équilibre confort / prix",
    icon: Wallet,
    description:
      "Pour garder un voyage confortable sans viser le très haut de gamme.",
    examples: ["bonnes adresses", "activités choisies", "confort raisonnable"],
  },
  {
    title: "Budget confort",
    subtitle: "Plus de marge et de fluidité",
    icon: CreditCard,
    description:
      "Pour privilégier plus de confort, moins de contraintes et davantage d’options sur place.",
    examples: [
      "meilleur emplacement",
      "plus d’activités",
      "plus de flexibilité",
    ],
  },
  {
    title: "Budget premium",
    subtitle: "Expérience sans trop compter",
    icon: Gem,
    description:
      "Pour viser une expérience plus haut de gamme, avec davantage de confort et de services.",
    examples: ["hôtels premium", "restaurants", "expériences spéciales"],
  },
];

const INCLUDED_SIGNALS = [
  {
    title: "Coût quotidien sur place",
    description:
      "CapEnvia affiche un ordre de grandeur par jour pour comparer le coût estimé sur place entre les destinations.",
  },
  {
    title: "Niveau de budget choisi",
    description:
      "Votre choix — doux, modéré, confort ou premium — aide à classer les destinations les plus cohérentes avec votre intention.",
  },
  {
    title: "Profils de budget",
    description:
      "Certaines destinations peuvent avoir plusieurs profils : une version économique, modérée ou premium selon le style de voyage.",
  },
];

const NOT_INCLUDED = [
  "Le transport aller-retour, comme les vols ou les trains",
  "Les transferts longue distance jusqu’à la destination",
  "Les imprévus personnels",
  "Les variations exactes selon les dates",
  "Les promotions ou hausses ponctuelles",
  "Les frais administratifs ou visas",
];

export const metadata = {
  title: "[Guide] Le budget",
  description:
    "Comprendre comment CapEnvia utilise le budget sur place dans ses recommandations de voyage, hors transport aller-retour.",
};

export default function BudgetGuidePage() {
  return (
    <GuideLayout>
      <section className="guide-container">
        <div className="mb-8 flex flex-wrap gap-3">
          <Button asChild variant="ghost">
            <Link href="/guides">
              <ArrowLeft className="mr-2 h-4 w-4" />
              Tous les guides
            </Link>
          </Button>

          <Button asChild variant="ghost">
            <Link href="/">Retour à l’accueil</Link>
          </Button>
        </div>

        <div className="guide-hero">
          <div className="guide-hero-copy">
            <Badge variant="secondary" className="mb-5 w-fit">
              Guide du budget
            </Badge>

            <h1 className="font-display text-5xl font-semibold tracking-tight md:text-6xl">
              Comprendre les budgets dans CapEnvia.
            </h1>

            <p className="mt-5 text-base leading-7 text-muted-foreground">
              Le budget aide CapEnvia à proposer des destinations plus réalistes
              pour votre voyage. Il ne sert pas à donner un prix exact, mais à
              comparer des ordres de grandeur sur place.
            </p>

            <p className="mt-3 text-base leading-7 text-muted-foreground">
              Les montants affichés n’incluent pas encore le transport
              aller-retour. Une destination lointaine peut donc sembler
              abordable sur place, mais demander un budget de trajet plus élevé.
            </p>

            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <Button asChild className="rounded-xl">
                <Link href="/trip-intent">
                  Tester mon budget
                  <Wallet className="ml-2 h-4 w-4" />
                </Link>
              </Button>

              <Button
                asChild
                variant="outline"
                className="rounded-xl bg-white/70"
              >
                <Link href="/guides/score-de-match">Comprendre le score</Link>
              </Button>
            </div>
          </div>
          <GuideIllustration topic="budget" priority />
        </div>
        <aside className="guide-key-point">
          <div className="guide-key-point-icon">
            <Wallet className="h-5 w-5" />
          </div>
          <div className="guide-key-point-body">
            <h2 className="mt-5 font-display text-3xl font-semibold">
              Un repère sur place, pas une facture complète.
            </h2>
            <p className="mt-3 text-sm leading-6 text-muted-foreground">
              Les montants affichés donnent une idée du coût quotidien sur place
              : hébergement, repas, activités et dépenses courantes selon les
              données disponibles. Le transport aller-retour reste à vérifier
              séparément.
            </p>
          </div>
          <div className="guide-key-point-example">
            <p className="text-sm text-white/60">Exemple</p>

            <p className="mt-2 font-display text-4xl font-semibold">
              65 €/jour sur place
            </p>

            <p className="mt-2 text-sm leading-6 text-white/70">
              Cela indique un ordre de grandeur pour le style de voyage choisi.
              Les vols, trains ou trajets aller-retour ne sont pas inclus.
            </p>
          </div>
        </aside>

        <section className="mb-10 rounded-[2rem] border border-amber-500/20 bg-amber-500/10 p-6 shadow-sm backdrop-blur-md">
          <div className="flex flex-col gap-4 md:flex-row md:items-start">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-amber-500/15 text-amber-950">
              <Plane className="h-5 w-5" />
            </div>

            <div>
              <Badge
                variant="outline"
                className="border-amber-500/25 bg-white/70"
              >
                Important
              </Badge>

              <h2 className="mt-4 font-display text-3xl font-semibold">
                Le transport n’est pas encore inclus.
              </h2>

              <p className="mt-3 text-sm leading-6 text-amber-950/80">
                Les budgets affichés par CapEnvia correspondent au coût estimé
                sur place : hébergement, repas, activités et dépenses
                quotidiennes selon les données disponibles.
              </p>

              <p className="mt-2 text-sm leading-6 text-amber-950/80">
                Ils n’incluent pas encore le transport aller-retour, comme les
                vols ou les trains. Une destination lointaine peut donc sembler
                abordable sur place mais demander un budget transport plus
                élevé.
              </p>
            </div>
          </div>
        </section>

        <section className="rounded-[2rem] border border-white/70 bg-white/75 p-6 shadow-sm backdrop-blur-md">
          <div className="max-w-3xl">
            <Badge variant="secondary">Niveaux de budget</Badge>

            <h2 className="mt-4 font-display text-4xl font-semibold tracking-tight">
              Quatre façons de cadrer votre voyage.
            </h2>

            <p className="mt-3 text-sm leading-6 text-muted-foreground">
              Choisissez le niveau qui ressemble le plus à votre intention. Il
              n’a pas besoin d’être parfait : il sert à orienter le matching.
            </p>
          </div>

          <div className="mt-6 grid gap-4 md:grid-cols-2 xl:grid-cols-4">
            {BUDGET_LEVELS.map((level) => {
              const Icon = level.icon;

              return (
                <article
                  key={level.title}
                  className="flex h-full flex-col rounded-2xl border bg-white/70 p-5"
                >
                  <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-black text-white">
                    <Icon className="h-4 w-4" />
                  </div>

                  <h3 className="mt-5 font-display text-2xl font-semibold">
                    {level.title}
                  </h3>

                  <p className="mt-1 text-sm font-medium text-muted-foreground">
                    {level.subtitle}
                  </p>

                  <p className="mt-3 text-sm leading-6 text-muted-foreground">
                    {level.description}
                  </p>

                  <div className="mt-auto pt-4">
                    <div className="flex flex-wrap gap-2">
                      {level.examples.map((example) => (
                        <Badge key={example} variant="secondary">
                          {example}
                        </Badge>
                      ))}
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        </section>

        <section className="mt-10 grid gap-5 lg:grid-cols-[1fr_1fr]">
          <div className="rounded-[2rem] border border-white/70 bg-white/75 p-6 shadow-sm backdrop-blur-md">
            <Badge variant="secondary">Ce qui est pris en compte</Badge>

            <h2 className="mt-4 font-display text-3xl font-semibold">
              CapEnvia utilise le budget comme un signal.
            </h2>

            <div className="mt-5 space-y-3">
              {INCLUDED_SIGNALS.map((item) => (
                <div
                  key={item.title}
                  className="rounded-2xl border bg-white/70 p-4"
                >
                  <p className="font-medium">{item.title}</p>

                  <p className="mt-2 text-sm leading-6 text-muted-foreground">
                    {item.description}
                  </p>
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-[2rem] border border-white/70 bg-white/75 p-6 shadow-sm backdrop-blur-md">
            <Badge variant="secondary">À garder en tête</Badge>

            <h2 className="mt-4 font-display text-3xl font-semibold">
              Ce que le budget ne garantit pas.
            </h2>

            <p className="mt-3 text-sm leading-6 text-muted-foreground">
              Le budget affiché reste une estimation du coût sur place. Avant de
              réserver, vérifiez toujours le coût total réel : transport
              aller-retour, hébergement, dates, activités, frais administratifs
              et contraintes personnelles.
            </p>

            <div className="mt-5 grid gap-3">
              {NOT_INCLUDED.map((item) => (
                <div
                  key={item}
                  className="flex items-center gap-3 rounded-2xl border bg-white/70 p-4 text-sm"
                >
                  <Info className="h-4 w-4 shrink-0 text-muted-foreground" />
                  <span>{item}</span>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className="mt-10 rounded-[2rem] border border-emerald-500/20 bg-emerald-500/10 p-6">
          <div className="grid gap-6 md:grid-cols-[auto_1fr] md:items-start">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-white text-emerald-700 shadow-sm">
              <BadgeCheck className="h-5 w-5" />
            </div>

            <div>
              <h2 className="font-display text-3xl font-semibold">
                La bonne méthode
              </h2>

              <p className="mt-3 max-w-3xl text-sm leading-6 text-emerald-950/80">
                Choisissez le budget qui ressemble le plus à votre intention,
                puis regardez les destinations proposées. Une option un peu plus
                chère sur place peut rester intéressante si elle correspond très
                bien à vos envies, mais elle doit aussi être comparée avec son
                coût de transport réel.
              </p>
            </div>
          </div>
        </section>

        <section className="mt-10 grid gap-5 lg:grid-cols-3">
          <article className="rounded-[2rem] border border-white/70 bg-white/75 p-6 shadow-sm backdrop-blur-md">
            <Plane className="h-5 w-5 text-muted-foreground" />

            <h2 className="mt-4 font-display text-2xl font-semibold">
              Le trajet change le budget total
            </h2>

            <p className="mt-3 text-sm leading-6 text-muted-foreground">
              CapEnvia compare surtout le coût sur place. Le prix du transport
              jusqu’à la destination peut changer fortement le budget total,
              surtout pour les destinations lointaines.
            </p>
          </article>

          <article className="rounded-[2rem] border border-white/70 bg-white/75 p-6 shadow-sm backdrop-blur-md">
            <Wallet className="h-5 w-5 text-muted-foreground" />

            <h2 className="mt-4 font-display text-2xl font-semibold">
              Votre style compte
            </h2>

            <p className="mt-3 text-sm leading-6 text-muted-foreground">
              Deux personnes peuvent voyager dans la même ville avec des budgets
              très différents. Le niveau choisi sert à indiquer votre style sur
              place : simple, équilibré, confortable ou premium.
            </p>
          </article>

          <article className="rounded-[2rem] border border-white/70 bg-white/75 p-6 shadow-sm backdrop-blur-md">
            <Info className="h-5 w-5 text-muted-foreground" />

            <h2 className="mt-4 font-display text-2xl font-semibold">
              Comparez les ordres de grandeur
            </h2>

            <p className="mt-3 text-sm leading-6 text-muted-foreground">
              Le plus utile est de comparer les destinations entre elles, plutôt
              que de lire le montant comme un prix final. Une destination peut
              être peu chère sur place mais plus coûteuse à rejoindre.
            </p>
          </article>
        </section>

        <GuideCta
          eyebrow="Prêt à tester ?"
          title="Choisissez un budget, puis regardez comment les résultats évoluent."
          description="Le budget devient surtout utile quand vous comparez plusieurs destinations : il aide à repérer les options réalistes, confortables ou plus ambitieuses, tout en gardant le transport à vérifier séparément."
          href="/trip-intent"
          actionLabel="Lancer un matching"
        />
      </section>
    </GuideLayout>
  );
}
