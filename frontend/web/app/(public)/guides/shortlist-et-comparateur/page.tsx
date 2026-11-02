import {
  GuideLayout,
  GuideIllustration,
} from "@/components/public/guide-presentation";
import Link from "next/link";
import {
  ArrowLeft,
  BadgeCheck,
  BookmarkCheck,
  Compass,
  Info,
  ListChecks,
  Scale,
  Sparkles,
  Star,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { GuideCta } from "@/components/public/guide-cta";

const SHORTLIST_STEPS = [
  {
    title: "Repérez une destination",
    icon: Compass,
    description:
      "Depuis les recommandations ou le catalogue, ouvrez une destination qui vous intéresse.",
  },
  {
    title: "Sauvegardez-la",
    icon: BookmarkCheck,
    description:
      "Ajoutez-la à votre shortlist pour la retrouver plus tard dans votre espace personnel.",
  },
  {
    title: "Comparez vos options",
    icon: Scale,
    description:
      "Avec au moins deux destinations sauvegardées, vous pouvez les comparer côte à côte.",
  },
];

const COMPARISON_CRITERIA = [
  {
    title: "Score de match",
    description:
      "Un repère rapide pour voir quelles destinations semblent les plus alignées avec votre recherche.",
  },
  {
    title: "Budget",
    description:
      "Une estimation utile pour comparer les ordres de grandeur entre plusieurs destinations.",
  },
  {
    title: "Sérénité",
    description:
      "Un indicateur simple pour évaluer si une destination paraît rassurante pour votre voyage.",
  },
  {
    title: "Envies retrouvées",
    description:
      "Les tags qui expliquent pourquoi une destination correspond à votre style de voyage.",
  },
  {
    title: "Preuves voyageurs",
    description:
      "Les signaux issus des avis disponibles, quand CapEnvia dispose d’assez d’informations.",
  },
  {
    title: "Notes personnelles",
    description:
      "Vos propres remarques pour garder en tête pourquoi une destination vous intéresse.",
  },
];

const GOOD_USE_CASES = [
  {
    title: "Vous hésitez entre plusieurs idées",
    description:
      "La shortlist permet de garder vos options sans les perdre dans l’historique.",
  },
  {
    title: "Vous voulez décider plus tard",
    description:
      "Vous pouvez revenir dans votre espace personnel et retrouver les destinations sauvegardées.",
  },
  {
    title: "Vous voulez comparer calmement",
    description:
      "Le comparateur met les critères importants au même endroit pour faciliter la décision.",
  },
];

const LIMITS = [
  {
    title: "Ce n’est pas une réservation",
    description:
      "Sauvegarder une destination ne réserve rien. Cela sert seulement à garder une idée en mémoire.",
  },
  {
    title: "Ce n’est pas une décision automatique",
    description:
      "Le comparateur aide à départager, mais il ne remplace pas vos préférences personnelles.",
  },
  {
    title: "Ce n’est pas une vérité définitive",
    description:
      "Une destination moins bien classée peut rester la meilleure pour vous si elle vous donne plus envie.",
  },
];

export const metadata = {
  title: "[Guide] Shortlist et comparateur",
  description:
    "Comprendre comment sauvegarder et comparer ses destinations dans CapEnvia.",
};

export default function ShortlistAndCompareGuidePage() {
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
              Guide shortlist et comparateur
            </Badge>

            <h1 className="font-display text-5xl font-semibold tracking-tight md:text-6xl">
              Garder ses idées, puis les comparer.
            </h1>

            <p className="mt-5 text-base leading-7 text-muted-foreground">
              CapEnvia ne sert pas seulement à trouver des idées de voyage. Vous
              pouvez aussi sauvegarder les destinations qui vous intéressent,
              puis les comparer pour décider plus sereinement.
            </p>

            <p className="mt-3 text-base leading-7 text-muted-foreground">
              La shortlist sert de mémoire. Le comparateur sert à mettre vos
              meilleures options côte à côte.
            </p>

            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <Button asChild className="rounded-xl">
                <Link href="/trip-intent">
                  Trouver mes matchs
                  <Sparkles className="ml-2 h-4 w-4" />
                </Link>
              </Button>

              <Button
                asChild
                variant="outline"
                className="rounded-xl bg-white/70"
              >
                <Link href="/guides/preuves-voyageurs">
                  Comprendre les preuves voyageurs
                </Link>
              </Button>
            </div>
          </div>
          <GuideIllustration topic="shortlist-et-comparateur" priority />
        </div>
        <aside className="guide-key-point">
          <div className="guide-key-point-icon">
            <Scale className="h-5 w-5" />
          </div>
          <div className="guide-key-point-body">
            <h2 className="mt-5 font-display text-3xl font-semibold">
              Le but n’est pas d’avoir plus d’options. C’est d’y voir plus
              clair.
            </h2>
            <p className="mt-3 text-sm leading-6 text-muted-foreground">
              Quand plusieurs destinations semblent intéressantes, le
              comparateur aide à voir ce qui les différencie : budget, score,
              sérénité, envies retrouvées et signaux voyageurs.
            </p>
          </div>
          <div className="guide-key-point-example">
            <p className="text-sm text-white/60">Exemple</p>

            <p className="mt-2 font-display text-4xl font-semibold">
              3 options
            </p>

            <p className="mt-2 text-sm leading-6 text-white/70">
              Porto, Osaka et Séville peuvent toutes être pertinentes, mais pas
              pour les mêmes raisons.
            </p>
          </div>
        </aside>

        <section className="rounded-[2rem] border border-white/70 bg-white/75 p-6 shadow-sm backdrop-blur-md">
          <div className="max-w-3xl">
            <Badge variant="secondary">Comment ça marche ?</Badge>

            <h2 className="mt-4 font-display text-4xl font-semibold tracking-tight">
              Trois étapes simples.
            </h2>

            <p className="mt-3 text-sm leading-6 text-muted-foreground">
              Vous pouvez tester CapEnvia sans compte. Le compte devient utile
              quand vous voulez garder vos résultats et comparer vos
              destinations.
            </p>
          </div>

          <div className="mt-6 grid gap-4 lg:grid-cols-3">
            {SHORTLIST_STEPS.map((step) => {
              const Icon = step.icon;

              return (
                <article
                  key={step.title}
                  className="flex h-full flex-col rounded-2xl border bg-white/70 p-5"
                >
                  <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-black text-white">
                    <Icon className="h-4 w-4" />
                  </div>

                  <h3 className="mt-5 font-display text-3xl font-semibold">
                    {step.title}
                  </h3>

                  <p className="mt-3 text-sm leading-6 text-muted-foreground">
                    {step.description}
                  </p>
                </article>
              );
            })}
          </div>
        </section>

        <section className="mt-10 rounded-[2rem] border border-white/70 bg-white/75 p-6 shadow-sm backdrop-blur-md">
          <div className="max-w-3xl">
            <Badge variant="secondary">Dans le comparateur</Badge>

            <h2 className="mt-4 font-display text-4xl font-semibold tracking-tight">
              Les critères sont rassemblés au même endroit.
            </h2>

            <p className="mt-3 text-sm leading-6 text-muted-foreground">
              Le comparateur ne cherche pas à faire joli : il sert à vous aider
              à lire les différences utiles entre plusieurs destinations.
            </p>
          </div>

          <div className="mt-6 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            {COMPARISON_CRITERIA.map((criterion) => (
              <article
                key={criterion.title}
                className="flex h-full flex-col rounded-2xl border bg-white/70 p-5"
              >
                <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-white text-foreground shadow-sm">
                  <ListChecks className="h-4 w-4" />
                </div>

                <h3 className="mt-5 font-display text-2xl font-semibold">
                  {criterion.title}
                </h3>

                <p className="mt-3 text-sm leading-6 text-muted-foreground">
                  {criterion.description}
                </p>
              </article>
            ))}
          </div>
        </section>

        <section className="mt-10 grid gap-5 lg:grid-cols-[1fr_1fr]">
          <div className="rounded-[2rem] border border-white/70 bg-white/75 p-6 shadow-sm backdrop-blur-md">
            <Badge variant="secondary">Quand l’utiliser ?</Badge>

            <h2 className="mt-4 font-display text-3xl font-semibold">
              La shortlist est utile dès que plusieurs idées vous plaisent.
            </h2>

            <p className="mt-3 text-sm leading-6 text-muted-foreground">
              Vous n’avez pas besoin d’être sûr. Sauvegarder une destination
              veut seulement dire : “celle-ci mérite d’être regardée plus tard”.
            </p>

            <div className="mt-5 space-y-3">
              {GOOD_USE_CASES.map((item) => (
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
            <Badge variant="secondary">Exemple concret</Badge>

            <h2 className="mt-4 font-display text-3xl font-semibold">
              Même top 3, décisions différentes.
            </h2>

            <p className="mt-3 text-sm leading-6 text-muted-foreground">
              Deux personnes peuvent obtenir les mêmes destinations, mais ne pas
              choisir la même. L’une privilégiera le budget, l’autre la météo ou
              l’ambiance.
            </p>

            <div className="mt-5 grid gap-3">
              <div className="rounded-2xl border bg-white/70 p-4">
                <div className="flex items-center gap-3">
                  <WalletIcon />
                  <p className="font-medium">Priorité budget</p>
                </div>

                <p className="mt-2 text-sm leading-6 text-muted-foreground">
                  L’option la plus accessible peut devenir la plus logique.
                </p>
              </div>

              <div className="rounded-2xl border bg-white/70 p-4">
                <div className="flex items-center gap-3">
                  <Star className="h-4 w-4 text-amber-700" />
                  <p className="font-medium">Priorité coup de cœur</p>
                </div>

                <p className="mt-2 text-sm leading-6 text-muted-foreground">
                  Une destination légèrement moins bien classée peut vous donner
                  plus envie.
                </p>
              </div>
            </div>
          </div>
        </section>

        <section className="mt-10 grid gap-5 lg:grid-cols-3">
          {LIMITS.map((item) => (
            <article
              key={item.title}
              className="flex h-full flex-col rounded-[2rem] border border-white/70 bg-white/75 p-6 shadow-sm backdrop-blur-md"
            >
              <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-white text-foreground shadow-sm">
                <Info className="h-4 w-4" />
              </div>

              <h2 className="mt-5 font-display text-2xl font-semibold">
                {item.title}
              </h2>

              <p className="mt-3 text-sm leading-6 text-muted-foreground">
                {item.description}
              </p>
            </article>
          ))}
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
                Sauvegardez les destinations qui vous donnent envie, même si
                vous hésitez. Ensuite, comparez-les calmement. Le bon choix
                n’est pas forcément celui avec le score le plus haut : c’est
                celui qui correspond le mieux à vos priorités.
              </p>
            </div>
          </div>
        </section>

        <GuideCta
          eyebrow="Prêt à essayer ?"
          title="Trouvez quelques destinations, puis comparez celles qui vous parlent le plus."
          description="La shortlist et le comparateur deviennent utiles quand vous avez plusieurs bonnes options et que vous voulez passer de l’envie à la décision."
          href="/trip-intent"
          actionLabel="Lancer un matching"
        />
      </section>
    </GuideLayout>
  );
}

function WalletIcon() {
  return (
    <div className="flex h-4 w-4 items-center justify-center rounded-sm bg-emerald-700 text-[9px] text-white">
      €
    </div>
  );
}
