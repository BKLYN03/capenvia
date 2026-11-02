import {
  GuideLayout,
  GuideIllustration,
} from "@/components/public/guide-presentation";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowRight,
  BadgeCheck,
  BarChart3,
  Compass,
  Info,
  ListChecks,
  MessageCircleHeart,
  Sparkles,
  Timer,
  Wallet,
} from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

const SCORE_LEVELS = [
  {
    range: "90 à 100",
    title: "Excellent match",
    description:
      "La destination correspond très fortement à votre recherche. Plusieurs signaux importants se recoupent clairement.",
  },
  {
    range: "80 à 89",
    title: "Très bon match",
    description:
      "La destination est très pertinente, avec quelques nuances possibles à comparer avant de choisir.",
  },
  {
    range: "65 à 79",
    title: "Bon match",
    description:
      "La destination répond à une partie importante de votre recherche, mais certains critères méritent d’être vérifiés.",
  },
  {
    range: "50 à 64",
    title: "Match à explorer",
    description:
      "La destination peut être intéressante, mais elle est moins directe ou demande plus d’arbitrage.",
  },
  {
    range: "Moins de 50",
    title: "Match fragile",
    description:
      "La destination est moins alignée avec cette recherche précise. Elle peut rester curieuse à explorer, mais n’est pas prioritaire.",
  },
];

const SCORE_FACTORS = [
  {
    title: "Vos envies",
    value: "Tags choisis",
    icon: ListChecks,
    description:
      "CapEnvia regarde si la destination correspond aux envies sélectionnées : culture, gastronomie, plage, nature, city break, calme, aventure ou autres tags.",
  },
  {
    title: "Type de séjour",
    value: "Solo, couple, famille, amis",
    icon: Compass,
    description:
      "Le score s’adapte à votre façon de voyager. Une destination cohérente pour un voyage solo ne sera pas forcément idéale pour une famille ou un groupe d’amis.",
  },
  {
    title: "Durée et distance",
    value: "Court séjour ou long voyage",
    icon: Timer,
    description:
      "Le moteur vérifie si la distance et le format de la destination sont cohérents avec la durée prévue. Un long-courrier est mieux valorisé pour un séjour long qu’un week-end.",
  },
  {
    title: "Budget sur place",
    value: "Budget × durée",
    icon: Wallet,
    description:
      "Le score tient compte du niveau de budget choisi, du coût journalier estimé et de la durée du séjour. Une destination abordable sur 3 jours peut devenir moins adaptée sur 14 jours.",
  },
  {
    title: "Période et climat",
    value: "Mois, météo, contexte",
    icon: BadgeCheck,
    description:
      "CapEnvia croise la période de départ avec les données mensuelles disponibles : climat, température, pluie, saison et contexte général de voyage.",
  },
  {
    title: "Accessibilité",
    value: "Transport à anticiper",
    icon: Compass,
    description:
      "La distance depuis le pays de départ, le continent choisi et la durée du voyage peuvent renforcer ou nuancer une recommandation.",
  },
  {
    title: "Avis voyageurs",
    value: "Signaux analysés",
    icon: MessageCircleHeart,
    description:
      "Quand des avis sont disponibles, ils apportent des signaux complémentaires sur l’ambiance, le prix perçu, la propreté ou la fiabilité du ressenti.",
  },
  {
    title: "Données disponibles",
    value: "Confiance",
    icon: Info,
    description:
      "Une destination mieux renseignée est plus facile à comparer. La qualité et la complétude des informations influencent la confiance accordée au résultat.",
  },
  {
    title: "Préférences personnelles",
    value: "Profil, shortlist, retours",
    icon: Sparkles,
    description:
      "Si vous avez sauvegardé des destinations ou donné des retours, CapEnvia peut utiliser ces signaux pour ajuster les recommandations futures.",
  },
];

const SCORE_MISUNDERSTANDINGS = [
  {
    title: "Ce n’est pas une note absolue",
    description:
      "Un 92/100 ne signifie pas que la destination est objectivement meilleure que toutes les autres. Cela signifie qu’elle correspond très bien à votre recherche actuelle.",
  },
  {
    title: "Ce n’est pas une garantie",
    description:
      "Le score aide à comparer, mais il ne remplace pas vos contraintes personnelles, vos dates exactes, les prix réels des transports ou votre propre ressenti.",
  },
  {
    title: "Le score peut changer",
    description:
      "Si vous changez le budget, la période, la durée, le pays de départ ou les tags, le classement peut évoluer. C’est normal : le contexte du voyage change.",
  },
];

const READING_TIPS = [
  "Commencez par regarder les 3 premiers résultats.",
  "Comparez le score avec les raisons affichées.",
  "Lisez toujours les points à garder en tête.",
  "Ouvrez la fiche destination si le match vous semble prometteur.",
  "Sauvegardez les options à comparer plus tard.",
];

export const metadata = {
  title: "[Guide] Le score de match",
  description:
    "Comprendre simplement le score de match affiché dans les recommandations CapEnvia.",
};

export default function ScoreGuidePage() {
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
              Guide du score
            </Badge>

            <h1 className="font-display text-5xl font-semibold tracking-tight md:text-6xl">
              Comprendre le score de match.
            </h1>

            <p className="mt-5 text-base leading-7 text-muted-foreground">
              Le score de match sert à comparer les destinations proposées pour
              une recherche précise. Il résume à quel point une destination
              semble cohérente avec vos envies, votre budget, votre période,
              votre durée, votre pays de départ et votre façon de voyager.
            </p>

            <p className="mt-3 text-base leading-7 text-muted-foreground">
              Ce n’est pas une note universelle. C’est un indice de
              compatibilité pour votre recherche actuelle.
            </p>

            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <Button asChild className="rounded-xl">
                <Link href="/trip-intent">
                  Trouver ma destination
                  <Sparkles className="ml-2 h-4 w-4" />
                </Link>
              </Button>

              <Button
                asChild
                variant="outline"
                className="rounded-xl bg-white/70"
              >
                <Link href="/guides/tags">
                  Comprendre les tags
                  <ArrowRight className="ml-2 h-4 w-4" />
                </Link>
              </Button>
            </div>
          </div>
          <GuideIllustration topic="score-de-match" priority />
        </div>
        <aside className="guide-key-point">
          <div className="guide-key-point-icon">
            <BarChart3 className="h-5 w-5" />
          </div>
          <div className="guide-key-point-body">
            <h2 className="mt-5 font-display text-3xl font-semibold">
              Une aide à la décision, pas une vérité absolue.
            </h2>
            <p className="mt-3 text-sm leading-6 text-muted-foreground">
              Deux destinations peuvent avoir des scores proches, mais raconter
              des voyages très différents. Le bon choix dépend aussi de ce que
              vous préférez vraiment : prix, ambiance, distance, climat,
              sécurité, accessibilité ou coup de cœur.
            </p>
          </div>
          <div className="guide-key-point-example">
            <p className="text-sm text-white/60">Exemple</p>

            <p className="mt-2 font-display text-4xl font-semibold">88/100</p>

            <p className="mt-2 text-sm leading-6 text-white/70">
              Très bon match pour cette recherche. À lire avec les raisons, les
              points à garder en tête et la comparaison des destinations.
            </p>
          </div>
        </aside>

        <section className="rounded-[2rem] border border-white/70 bg-white/75 p-6 shadow-sm backdrop-blur-md">
          <div className="max-w-3xl">
            <Badge variant="secondary">Lecture rapide</Badge>

            <h2 className="mt-4 font-display text-4xl font-semibold tracking-tight">
              Comment lire le score ?
            </h2>

            <p className="mt-3 text-sm leading-6 text-muted-foreground">
              Plus le score est élevé, plus la destination semble alignée avec
              votre recherche. Mais le score ne suffit pas : les raisons et les
              points à garder en tête expliquent ce qui fait monter ou nuancer
              le résultat.
            </p>
          </div>

          <div className="mt-6 grid gap-4 md:grid-cols-2 xl:grid-cols-5">
            {SCORE_LEVELS.map((level) => (
              <article
                key={level.range}
                className="flex h-full flex-col rounded-2xl border bg-white/70 p-5"
              >
                <p className="text-sm text-muted-foreground">{level.range}</p>

                <h3 className="mt-3 font-display text-2xl font-semibold">
                  {level.title}
                </h3>

                <p className="mt-3 text-sm leading-6 text-muted-foreground">
                  {level.description}
                </p>
              </article>
            ))}
          </div>
        </section>

        <section className="mt-10 rounded-[2rem] border border-white/70 bg-white/75 p-6 shadow-sm backdrop-blur-md">
          <div className="max-w-3xl">
            <Badge variant="secondary">Ce qui influence le score</Badge>

            <h2 className="mt-4 font-display text-4xl font-semibold tracking-tight">
              Plusieurs signaux sont croisés.
            </h2>

            <p className="mt-3 text-sm leading-6 text-muted-foreground">
              Le score ne vient pas d’un seul élément. CapEnvia croise plusieurs
              signaux pour proposer des destinations cohérentes avec votre
              situation et avec le contexte réel du voyage.
            </p>
          </div>

          <div className="mt-6 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            {SCORE_FACTORS.map((factor) => {
              const Icon = factor.icon;

              return (
                <article
                  key={factor.title}
                  className="flex h-full flex-col rounded-2xl border bg-white/70 p-5"
                >
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-muted">
                      <Icon className="h-5 w-5" />
                    </div>

                    <Badge variant="outline" className="bg-white/70">
                      {factor.value}
                    </Badge>
                  </div>

                  <h3 className="mt-5 font-display text-2xl font-semibold">
                    {factor.title}
                  </h3>

                  <p className="mt-3 text-sm leading-6 text-muted-foreground">
                    {factor.description}
                  </p>
                </article>
              );
            })}
          </div>
        </section>

        <section className="mt-10 grid gap-6 lg:grid-cols-[0.9fr_1.1fr]">
          <div className="rounded-[2rem] border border-white/70 bg-white/75 p-6 shadow-sm backdrop-blur-md">
            <Badge variant="secondary">Scores proches</Badge>

            <h2 className="mt-4 font-display text-3xl font-semibold">
              Pourquoi deux destinations peuvent être presque à égalité ?
            </h2>

            <p className="mt-3 text-sm leading-6 text-muted-foreground">
              Certaines recherches produisent naturellement des scores proches.
              Par exemple, Lisbonne, Porto et Séville peuvent toutes être très
              cohérentes pour un voyage depuis la France, en Europe, avec des
              envies de culture et de city break.
            </p>

            <p className="mt-3 text-sm leading-6 text-muted-foreground">
              Dans ce cas, le score sert surtout à réduire la sélection. La
              décision finale se joue ensuite sur les différences concrètes :
              budget, ambiance, météo, distance, durée idéale ou points à garder
              en tête.
            </p>
          </div>

          <div className="rounded-[2rem] border border-white/70 bg-white/75 p-6 shadow-sm backdrop-blur-md">
            <Badge variant="secondary">Raisons et nuances</Badge>

            <h2 className="mt-4 font-display text-3xl font-semibold">
              Lisez aussi les explications.
            </h2>

            <div className="mt-5 grid gap-4 md:grid-cols-2">
              <div className="rounded-2xl border bg-emerald-500/8 p-5">
                <p className="text-sm font-medium text-emerald-950">
                  Pourquoi cette destination ressort
                </p>

                <p className="mt-2 text-sm leading-6 text-emerald-950/75">
                  Les raisons mettent en avant les signaux positifs : envies
                  retrouvées, budget cohérent, distance adaptée, climat
                  favorable ou durée pertinente.
                </p>
              </div>

              <div className="rounded-2xl border border-amber-500/20 bg-amber-500/8 p-5">
                <p className="text-sm font-medium text-amber-950">
                  À garder en tête
                </p>

                <p className="mt-2 text-sm leading-6 text-amber-950/75">
                  Les points à garder en tête signalent les nuances : séjour
                  long pour un city break, budget à surveiller, long-courrier,
                  climat moins aligné ou données encore limitées.
                </p>
              </div>
            </div>
          </div>
        </section>

        <section className="mt-10 rounded-[2rem] border border-white/70 bg-white/75 p-6 shadow-sm backdrop-blur-md">
          <div className="max-w-3xl">
            <Badge variant="secondary">À ne pas confondre</Badge>

            <h2 className="mt-4 font-display text-4xl font-semibold tracking-tight">
              Ce que le score ne dit pas.
            </h2>
          </div>

          <div className="mt-6 grid gap-4 md:grid-cols-3">
            {SCORE_MISUNDERSTANDINGS.map((item) => (
              <article
                key={item.title}
                className="rounded-2xl border bg-white/70 p-5"
              >
                <h3 className="font-display text-2xl font-semibold">
                  {item.title}
                </h3>

                <p className="mt-3 text-sm leading-6 text-muted-foreground">
                  {item.description}
                </p>
              </article>
            ))}
          </div>
        </section>

        <section className="mt-10 grid gap-6 lg:grid-cols-[1fr_0.9fr]">
          <div className="rounded-[2rem] border border-white/70 bg-white/75 p-6 shadow-sm backdrop-blur-md">
            <Badge variant="secondary">Méthode simple</Badge>

            <h2 className="mt-4 font-display text-3xl font-semibold">
              Comment utiliser le score sans se tromper ?
            </h2>

            <ul className="mt-5 space-y-3">
              {READING_TIPS.map((tip, index) => (
                <li
                  key={tip}
                  className="flex gap-3 rounded-2xl border bg-white/70 p-4 text-sm"
                >
                  <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-black text-xs font-semibold text-white">
                    {index + 1}
                  </span>

                  <span>{tip}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="flex flex-col justify-between rounded-[2rem] border border-white/70 bg-black p-6 text-white shadow-sm">
            <div>
              <Badge className="bg-white text-black hover:bg-white">
                En résumé
              </Badge>

              <h2 className="mt-5 font-display text-3xl font-semibold">
                Le score classe. Les raisons expliquent. Les nuances aident à
                décider.
              </h2>

              <p className="mt-4 text-sm leading-6 text-white/70">
                CapEnvia est conçu pour vous aider à choisir où partir avant de
                planifier le détail du voyage. Le score réduit le bruit, mais la
                meilleure décision vient de la comparaison complète.
              </p>
            </div>

            <div className="mt-8 flex flex-col gap-3">
              <Button
                asChild
                className="rounded-xl bg-white text-black hover:bg-white/90"
              >
                <Link href="/trip-intent">
                  Trouver mes matchs
                  <Sparkles className="ml-2 h-4 w-4" />
                </Link>
              </Button>

              <Button
                asChild
                variant="outline"
                className="rounded-xl border-white/20 bg-white/10 text-white hover:bg-white/20 hover:text-white"
              >
                <Link href="/guides/shortlist-et-comparateur">
                  Comprendre la comparaison
                  <ArrowRight className="ml-2 h-4 w-4" />
                </Link>
              </Button>
            </div>
          </div>
        </section>
      </section>
    </GuideLayout>
  );
}
