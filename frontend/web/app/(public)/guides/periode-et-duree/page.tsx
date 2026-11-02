import {
  GuideLayout,
  GuideIllustration,
} from "@/components/public/guide-presentation";
import Link from "next/link";
import {
  ArrowLeft,
  BadgeCheck,
  CalendarDays,
  Clock,
  CloudSun,
  Compass,
  Info,
  Route,
  SunMedium,
  Users,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { GuideCta } from "@/components/public/guide-cta";

const PERIOD_FACTORS = [
  {
    title: "Météo",
    icon: CloudSun,
    description:
      "Le même lieu peut être agréable à une période et moins confortable à une autre. Le mois choisi aide CapEnvia à tenir compte du climat.",
  },
  {
    title: "Affluence",
    icon: Users,
    description:
      "Certaines destinations sont plus calmes hors saison et beaucoup plus fréquentées à d’autres moments.",
  },
  {
    title: "Coût saisonnier",
    icon: CalendarDays,
    description:
      "Une destination peut devenir plus chère pendant les vacances, les grands événements ou la haute saison.",
  },
  {
    title: "Ambiance du voyage",
    icon: SunMedium,
    description:
      "Le mois influence aussi l’expérience : plage, ville, nature, randonnées, événements ou rythme sur place.",
  },
];

const DURATION_EXAMPLES = [
  {
    title: "3 à 4 jours",
    label: "Séjour court",
    description:
      "CapEnvia privilégie plutôt des destinations faciles à explorer, denses et adaptées à un city break.",
    examples: ["ville compacte", "peu de logistique", "activités proches"],
  },
  {
    title: "5 à 8 jours",
    label: "Semaine de voyage",
    description:
      "Cette durée permet plus d’équilibre : visites, détente, quartiers différents, nature proche ou plusieurs ambiances.",
    examples: ["ville + nature", "rythme équilibré", "plus d’options"],
  },
  {
    title: "10 jours et plus",
    label: "Séjour plus long",
    description:
      "CapEnvia peut davantage valoriser les destinations qui demandent plus de temps, d’exploration ou de déplacement.",
    examples: ["aventure", "itinéraire", "destination plus lointaine"],
  },
];

const COMMON_MISUNDERSTANDINGS = [
  {
    title: "Flexible ne veut pas dire “au hasard”",
    description:
      "Si vous choisissez flexible, CapEnvia essaie de rester ouvert. L’application évite de vous enfermer dans un mois précis.",
  },
  {
    title: "Le mois ne bloque pas tout",
    description:
      "Une destination peut apparaître même si le mois n’est pas parfait, surtout si elle correspond très bien à vos autres critères.",
  },
  {
    title: "La durée n’est pas une règle stricte",
    description:
      "Un city break peut durer plus longtemps, et un voyage nature peut être court. La durée aide surtout à classer les options.",
  },
];

export const metadata = {
  title: "[Guide] Période et durée",
  description:
    "Comprendre comment la période et la durée influencent les recommandations de voyage dans CapEnvia.",
};

export default function PeriodAndDurationGuidePage() {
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
              Guide période et durée
            </Badge>

            <h1 className="font-display text-5xl font-semibold tracking-tight md:text-6xl">
              Comprendre le moment et la durée du voyage.
            </h1>

            <p className="mt-5 text-base leading-7 text-muted-foreground">
              Une destination ne se vit pas de la même manière selon le mois, la
              météo, l’affluence ou le temps disponible sur place. C’est pour
              cela que CapEnvia vous demande une période et une durée.
            </p>

            <p className="mt-3 text-base leading-7 text-muted-foreground">
              Ces informations aident l’application à proposer des idées plus
              cohérentes avec le voyage que vous imaginez vraiment.
            </p>

            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <Button asChild className="rounded-xl">
                <Link href="/trip-intent">
                  Tester une période
                  <CalendarDays className="ml-2 h-4 w-4" />
                </Link>
              </Button>

              <Button
                asChild
                variant="outline"
                className="rounded-xl bg-white/70"
              >
                <Link href="/guides/budget">Comprendre le budget</Link>
              </Button>
            </div>
          </div>
          <GuideIllustration topic="periode-et-duree" priority />
        </div>
        <aside className="guide-key-point">
          <div className="guide-key-point-icon">
            <Clock className="h-5 w-5" />
          </div>
          <div className="guide-key-point-body">
            <h2 className="mt-5 font-display text-3xl font-semibold">
              Le même lieu peut changer selon le contexte.
            </h2>
            <p className="mt-3 text-sm leading-6 text-muted-foreground">
              Une ville peut être parfaite pour un week-end en mai, moins
              agréable en plein été, ou plus intéressante pour dix jours si vous
              voulez explorer autour.
            </p>
          </div>
          <div className="guide-key-point-example">
            <p className="text-sm text-white/60">Exemple simple</p>

            <p className="mt-2 font-display text-4xl font-semibold">
              3 jours ≠ 14 jours
            </p>

            <p className="mt-2 text-sm leading-6 text-white/70">
              Pour un court séjour, la simplicité compte beaucoup. Pour un long
              séjour, la richesse d’exploration devient plus importante.
            </p>
          </div>
        </aside>

        <section className="rounded-[2rem] border border-white/70 bg-white/75 p-6 shadow-sm backdrop-blur-md">
          <div className="max-w-3xl">
            <Badge variant="secondary">La période</Badge>

            <h2 className="mt-4 font-display text-4xl font-semibold tracking-tight">
              Pourquoi choisir un mois ?
            </h2>

            <p className="mt-3 text-sm leading-6 text-muted-foreground">
              Le mois donne un contexte au voyage. CapEnvia peut ainsi mieux
              comparer les destinations disponibles selon les conditions
              probables à cette période.
            </p>
          </div>

          <div className="mt-6 grid gap-4 md:grid-cols-2 xl:grid-cols-4">
            {PERIOD_FACTORS.map((factor) => {
              const Icon = factor.icon;

              return (
                <article
                  key={factor.title}
                  className="flex h-full flex-col rounded-2xl border bg-white/70 p-5"
                >
                  <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-black text-white">
                    <Icon className="h-4 w-4" />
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

        <section className="mt-10 rounded-[2rem] border border-white/70 bg-white/75 p-6 shadow-sm backdrop-blur-md">
          <div className="max-w-3xl">
            <Badge variant="secondary">La durée</Badge>

            <h2 className="mt-4 font-display text-4xl font-semibold tracking-tight">
              Pourquoi la durée change les résultats ?
            </h2>

            <p className="mt-3 text-sm leading-6 text-muted-foreground">
              La durée aide à comprendre le type de voyage recherché. Un séjour
              court demande souvent de la simplicité. Un séjour long permet plus
              d’exploration.
            </p>
          </div>

          <div className="mt-6 grid gap-4 lg:grid-cols-3">
            {DURATION_EXAMPLES.map((duration) => (
              <article
                key={duration.title}
                className="flex h-full flex-col rounded-2xl border bg-white/70 p-5"
              >
                <Badge variant="outline" className="w-fit bg-white">
                  {duration.label}
                </Badge>

                <h3 className="mt-5 font-display text-3xl font-semibold">
                  {duration.title}
                </h3>

                <p className="mt-3 text-sm leading-6 text-muted-foreground">
                  {duration.description}
                </p>

                <div className="mt-auto pt-5">
                  <div className="flex flex-wrap gap-2">
                    {duration.examples.map((example) => (
                      <Badge key={example} variant="secondary">
                        {example}
                      </Badge>
                    ))}
                  </div>
                </div>
              </article>
            ))}
          </div>
        </section>

        <section className="mt-10 grid gap-5 lg:grid-cols-[1fr_1fr]">
          <div className="rounded-[2rem] border border-white/70 bg-white/75 p-6 shadow-sm backdrop-blur-md">
            <Badge variant="secondary">Exemple concret</Badge>

            <h2 className="mt-4 font-display text-3xl font-semibold">
              Court séjour : on privilégie la simplicité.
            </h2>

            <p className="mt-3 text-sm leading-6 text-muted-foreground">
              Si vous partez trois jours, une destination très facile à explorer
              peut ressortir davantage. L’idée est d’éviter de passer trop de
              temps en logistique.
            </p>

            <div className="mt-5 rounded-2xl border bg-white/70 p-4">
              <div className="flex items-center gap-3">
                <Compass className="h-4 w-4 text-muted-foreground" />
                <p className="font-medium">Exemples de signaux utiles</p>
              </div>

              <p className="mt-2 text-sm leading-6 text-muted-foreground">
                City break, culture, gastronomie, sécurité rassurante,
                destination compacte.
              </p>
            </div>
          </div>

          <div className="rounded-[2rem] border border-white/70 bg-white/75 p-6 shadow-sm backdrop-blur-md">
            <Badge variant="secondary">Exemple concret</Badge>

            <h2 className="mt-4 font-display text-3xl font-semibold">
              Long séjour : on valorise la richesse du voyage.
            </h2>

            <p className="mt-3 text-sm leading-6 text-muted-foreground">
              Avec dix jours ou plus, une destination plus vaste, plus nature ou
              plus aventureuse peut devenir plus pertinente.
            </p>

            <div className="mt-5 rounded-2xl border bg-white/70 p-4">
              <div className="flex items-center gap-3">
                <Route className="h-4 w-4 text-muted-foreground" />
                <p className="font-medium">Exemples de signaux utiles</p>
              </div>

              <p className="mt-2 text-sm leading-6 text-muted-foreground">
                Nature, aventure, randonnée, dépaysement, itinéraire possible.
              </p>
            </div>
          </div>
        </section>

        <section className="mt-10 grid gap-5 lg:grid-cols-3">
          {COMMON_MISUNDERSTANDINGS.map((item) => (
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
                Choisissez le mois et la durée comme si vous prépariez un vrai
                voyage. Si vous n’avez pas de date précise, choisissez
                “Flexible”. Si vous hésitez entre plusieurs durées, commencez
                par celle qui ressemble le plus à votre projet actuel.
              </p>
            </div>
          </div>
        </section>

        <GuideCta
          eyebrow="Prêt à tester ?"
          title="Changez le mois ou la durée, puis observez comment les idées évoluent."
          description="La période et la durée donnent du contexte au matching. Elles aident CapEnvia à proposer des destinations plus cohérentes avec votre façon de voyager."
          href="/trip-intent"
          actionLabel="Lancer un matching"
        />
      </section>
    </GuideLayout>
  );
}
