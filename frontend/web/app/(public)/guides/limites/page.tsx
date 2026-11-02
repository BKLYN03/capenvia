import {
  GuideLayout,
  GuideIllustration,
} from "@/components/public/guide-presentation";
import Link from "next/link";
import {
  ArrowLeft,
  BadgeCheck,
  Ban,
  BookOpen,
  CalendarCheck,
  CheckCircle2,
  ExternalLink,
  Hotel,
  Info,
  Plane,
  ShieldAlert,
  ShoppingCart,
  Sparkles,
  Ticket,
  TriangleAlert,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { GuideCta } from "@/components/public/guide-cta";

const WHAT_DESTIMATCH_DOES = [
  {
    title: "Faire émerger des pistes",
    icon: Sparkles,
    description:
      "CapEnvia vous aide à trouver des destinations qui correspondent à votre budget, vos envies, votre période, votre durée et votre façon de voyager.",
  },
  {
    title: "Expliquer les recommandations",
    icon: BookOpen,
    description:
      "Chaque destination proposée est accompagnée de raisons simples pour comprendre pourquoi elle ressort.",
  },
  {
    title: "Comparer des options",
    icon: CheckCircle2,
    description:
      "Vous pouvez sauvegarder plusieurs destinations, puis les comparer selon des critères utiles.",
  },
  {
    title: "Donner des repères",
    icon: Info,
    description:
      "Scores, budgets estimés, tags, période et signaux voyageurs servent à vous aider à mieux lire les résultats.",
  },
];

const WHAT_DESTIMATCH_DOES_NOT_DO = [
  {
    title: "Réserver un voyage",
    icon: ShoppingCart,
    description:
      "CapEnvia ne vend pas de séjour, ne prend pas de paiement et ne confirme aucune réservation.",
  },
  {
    title: "Comparer les vols",
    icon: Plane,
    description:
      "Le prix des billets d’avion ou de train n’est pas inclus dans les budgets affichés.",
  },
  {
    title: "Comparer les hôtels",
    icon: Hotel,
    description:
      "L’application ne remplace pas un site de réservation d’hôtels ou de logements.",
  },
  {
    title: "Garantir un prix exact",
    icon: Ticket,
    description:
      "Les budgets sont des ordres de grandeur. Les prix réels peuvent changer selon les dates, les disponibilités et votre façon de voyager.",
  },
  {
    title: "Remplacer les sources officielles",
    icon: ShieldAlert,
    description:
      "Pour les visas, la sécurité, la santé ou les formalités, il faut toujours vérifier les sources officielles.",
  },
  {
    title: "Créer un itinéraire complet",
    icon: CalendarCheck,
    description:
      "CapEnvia aide surtout à choisir une destination. Il ne construit pas encore un programme jour par jour.",
  },
];

const HOW_TO_USE_WELL = [
  {
    title: "1. Faites un matching réaliste",
    description:
      "Répondez comme si vous prépariez un vrai voyage : budget, durée, période, style et envies.",
  },
  {
    title: "2. Regardez le top 3",
    description:
      "Commencez par les destinations les mieux classées, puis lisez les raisons affichées.",
  },
  {
    title: "3. Ouvrez les fiches",
    description:
      "Une fiche destination donne plus de contexte : budget, tags, images, signaux et informations utiles.",
  },
  {
    title: "4. Sauvegardez les options intéressantes",
    description:
      "La shortlist sert à garder les destinations qui méritent d’être comparées plus tard.",
  },
  {
    title: "5. Comparez, puis vérifiez ailleurs",
    description:
      "Une fois une destination repérée, vérifiez les prix, transports, formalités et conditions réelles sur les sources adaptées.",
  },
];

const IMPORTANT_CHECKS = [
  "Prix réels des vols ou trains",
  "Disponibilités des logements",
  "Formalités d’entrée et visas",
  "Recommandations officielles de sécurité",
  "Conditions sanitaires",
  "Météo réelle aux dates prévues",
  "Budget personnel détaillé",
  "Contraintes spécifiques de votre groupe",
];

export const metadata = {
  title: "Ce que CapEnvia fait et ne fait pas",
  description:
    "Comprendre les limites de CapEnvia et savoir comment bien utiliser l’application.",
};

export default function LimitsGuidePage() {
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
              Guide d’utilisation
            </Badge>

            <h1 className="font-display text-5xl font-semibold tracking-tight md:text-6xl">
              Ce que CapEnvia fait, et ne fait pas.
            </h1>

            <p className="mt-5 text-base leading-7 text-muted-foreground">
              CapEnvia aide à choisir une direction de voyage. L’application
              vous propose des destinations, explique pourquoi elles ressortent
              et vous aide à les comparer.
            </p>

            <p className="mt-3 text-base leading-7 text-muted-foreground">
              Elle ne remplace pas les vérifications finales avant de réserver :
              prix réels, transports, formalités, sécurité, santé ou contraintes
              personnelles.
            </p>

            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <Button asChild className="rounded-xl">
                <Link href="/trip-intent">
                  Tester CapEnvia
                  <Sparkles className="ml-2 h-4 w-4" />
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
          <GuideIllustration topic="limites" priority />
        </div>
        <aside className="guide-key-point">
          <div className="guide-key-point-icon">
            <TriangleAlert className="h-5 w-5" />
          </div>
          <div className="guide-key-point-body">
            <h2 className="mt-5 font-display text-3xl font-semibold">
              Une aide au choix, pas une agence de voyage.
            </h2>
            <p className="mt-3 text-sm leading-6 text-muted-foreground">
              Le rôle de CapEnvia est de vous aider à savoir quelles
              destinations regarder en premier. La préparation concrète du
              voyage reste à vérifier avec les bons outils.
            </p>
          </div>
          <div className="guide-key-point-example">
            <p className="text-sm text-white/60">Phrase clé</p>

            <p className="mt-2 font-display text-3xl font-semibold">
              CapEnvia aide à décider où regarder.
            </p>

            <p className="mt-2 text-sm leading-6 text-white/70">
              Pas à réserver, garantir ou organiser tout le voyage à votre
              place.
            </p>
          </div>
        </aside>

        <section className="rounded-[2rem] border border-white/70 bg-white/75 p-6 shadow-sm backdrop-blur-md">
          <div className="max-w-3xl">
            <Badge variant="secondary">Ce que l’application fait</Badge>

            <h2 className="mt-4 font-display text-4xl font-semibold tracking-tight">
              CapEnvia vous aide à mieux choisir.
            </h2>

            <p className="mt-3 text-sm leading-6 text-muted-foreground">
              L’application est surtout utile au début de la réflexion, quand
              vous avez envie de partir mais pas encore une destination
              évidente.
            </p>
          </div>

          <div className="mt-6 grid gap-4 md:grid-cols-2 xl:grid-cols-4">
            {WHAT_DESTIMATCH_DOES.map((item) => {
              const Icon = item.icon;

              return (
                <article
                  key={item.title}
                  className="flex h-full flex-col rounded-2xl border bg-white/70 p-5"
                >
                  <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-black text-white">
                    <Icon className="h-4 w-4" />
                  </div>

                  <h3 className="mt-5 font-display text-2xl font-semibold">
                    {item.title}
                  </h3>

                  <p className="mt-3 text-sm leading-6 text-muted-foreground">
                    {item.description}
                  </p>
                </article>
              );
            })}
          </div>
        </section>

        <section className="mt-10 rounded-[2rem] border border-white/70 bg-white/75 p-6 shadow-sm backdrop-blur-md">
          <div className="max-w-3xl">
            <Badge variant="secondary">Ce que l’application ne fait pas</Badge>

            <h2 className="mt-4 font-display text-4xl font-semibold tracking-tight">
              CapEnvia ne remplace pas les outils de réservation.
            </h2>

            <p className="mt-3 text-sm leading-6 text-muted-foreground">
              Les recommandations sont des pistes. Avant de partir, vous devez
              toujours vérifier les informations concrètes avec les services
              adaptés.
            </p>
          </div>

          <div className="mt-6 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            {WHAT_DESTIMATCH_DOES_NOT_DO.map((item) => {
              const Icon = item.icon;

              return (
                <article
                  key={item.title}
                  className="flex h-full flex-col rounded-2xl border bg-white/70 p-5"
                >
                  <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-white text-foreground shadow-sm">
                    <Icon className="h-4 w-4" />
                  </div>

                  <h3 className="mt-5 font-display text-2xl font-semibold">
                    {item.title}
                  </h3>

                  <p className="mt-3 text-sm leading-6 text-muted-foreground">
                    {item.description}
                  </p>
                </article>
              );
            })}
          </div>
        </section>

        <section className="mt-10 grid gap-5 lg:grid-cols-[1fr_1fr]">
          <div className="rounded-[2rem] border border-white/70 bg-white/75 p-6 shadow-sm backdrop-blur-md">
            <Badge variant="secondary">Bien utiliser CapEnvia</Badge>

            <h2 className="mt-4 font-display text-3xl font-semibold">
              Un bon parcours de test.
            </h2>

            <p className="mt-3 text-sm leading-6 text-muted-foreground">
              Pour tirer le meilleur de l’application, utilisez-la comme un
              outil de pré-sélection avant les recherches pratiques.
            </p>

            <div className="mt-5 space-y-3">
              {HOW_TO_USE_WELL.map((step) => (
                <div
                  key={step.title}
                  className="rounded-2xl border bg-white/70 p-4"
                >
                  <p className="font-medium">{step.title}</p>

                  <p className="mt-2 text-sm leading-6 text-muted-foreground">
                    {step.description}
                  </p>
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-[2rem] border border-white/70 bg-white/75 p-6 shadow-sm backdrop-blur-md">
            <Badge variant="secondary">À vérifier avant de partir</Badge>

            <h2 className="mt-4 font-display text-3xl font-semibold">
              Les points à contrôler en dehors de CapEnvia.
            </h2>

            <p className="mt-3 text-sm leading-6 text-muted-foreground">
              Une fois une destination repérée, ces éléments doivent être
              confirmés avec des sources fiables ou des services spécialisés.
            </p>

            <div className="mt-5 grid gap-3">
              {IMPORTANT_CHECKS.map((check) => (
                <div
                  key={check}
                  className="flex items-center gap-3 rounded-2xl border bg-white/70 p-4 text-sm"
                >
                  <ExternalLink className="h-4 w-4 shrink-0 text-muted-foreground" />
                  <span>{check}</span>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className="mt-10 rounded-[2rem] border border-amber-500/20 bg-amber-500/10 p-6">
          <div className="grid gap-6 md:grid-cols-[auto_1fr] md:items-start">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-white text-amber-700 shadow-sm">
              <Ban className="h-5 w-5" />
            </div>

            <div>
              <h2 className="font-display text-3xl font-semibold">
                À ne pas faire
              </h2>

              <p className="mt-3 max-w-3xl text-sm leading-6 text-amber-950/80">
                Ne partez pas uniquement parce qu’une destination a un bon
                score. Le score est un repère. Il faut aussi regarder les
                raisons, les points à garder en tête, les prix réels, les
                conditions de voyage et vos envies personnelles.
              </p>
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
                Utilisez CapEnvia pour passer de “je ne sais pas où partir” à
                “j’ai quelques options crédibles à comparer”. Ensuite, vérifiez
                les détails pratiques avant de réserver.
              </p>
            </div>
          </div>
        </section>

        <GuideCta
          eyebrow="Prêt à utiliser CapEnvia correctement ?"
          title="Cherchez des pistes, comparez-les, puis vérifiez les détails avant de réserver."
          description="CapEnvia est là pour vous aider à mieux choisir une destination, pas pour remplacer les services de réservation ou les sources officielles."
          href="/trip-intent"
          actionLabel="Lancer un matching"
        />
      </section>
    </GuideLayout>
  );
}
