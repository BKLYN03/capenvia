import {
  GuideLayout,
  GuideIllustration,
} from "@/components/public/guide-presentation";
import Link from "next/link";
import {
  ArrowLeft,
  BadgeCheck,
  MessageCircleHeart,
  MessagesSquare,
  ShieldQuestion,
  Sparkles,
  Star,
  ThumbsUp,
  Wallet,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { GuideCta } from "@/components/public/guide-cta";

const TRAVELER_SIGNALS = [
  {
    title: "Ambiance",
    icon: Sparkles,
    description:
      "Ce signal résume la perception générale de l’expérience : agréable, vivante, calme, intense ou mémorable.",
    example:
      "Une destination peut ressortir avec une ambiance forte si les avis parlent souvent d’atmosphère, d’énergie ou de charme.",
  },
  {
    title: "Prix perçu",
    icon: Wallet,
    description:
      "Ce signal indique si les voyageurs trouvent la destination abordable, correcte ou chère par rapport à ce qu’ils vivent sur place.",
    example:
      "Une destination peut être bon marché sur le papier, mais être perçue comme chère si les activités ou restaurants coûtent plus que prévu.",
  },
  {
    title: "Propreté",
    icon: ThumbsUp,
    description:
      "Ce signal aide à comprendre si les voyageurs mentionnent souvent un cadre propre, agréable ou au contraire moins soigné.",
    example:
      "Quand l’information manque, CapEnvia l’affiche comme non disponible plutôt que de deviner.",
  },
];

const HOW_TO_READ = [
  {
    title: "Regardez le nombre d’avis",
    description:
      "Un signal basé sur plusieurs avis est plus utile qu’un signal basé sur très peu de retours.",
  },
  {
    title: "Comparez avec les raisons du match",
    description:
      "Les preuves voyageurs complètent le score. Elles ne remplacent pas les tags, le budget ou la période.",
  },
  {
    title: "Gardez les signaux manquants en tête",
    description:
      "Un signal absent ne veut pas forcément dire que la destination est mauvaise. Cela peut simplement vouloir dire qu’il n’y a pas assez d’avis.",
  },
];

const LIMITS = [
  {
    title: "Ce n’est pas une vérité officielle",
    description:
      "Les avis reflètent des expériences de voyageurs. Ils peuvent être utiles, mais ils restent subjectifs.",
  },
  {
    title: "Ce n’est pas une garantie",
    description:
      "Une bonne ambiance dans les avis ne garantit pas que votre propre expérience sera identique.",
  },
  {
    title: "Ce n’est pas toujours complet",
    description:
      "Certaines destinations ont plus d’avis que d’autres. Les signaux sont donc plus ou moins riches selon les données disponibles.",
  },
];

export const metadata = {
  title: "[Guide] Preuves voyageurs",
  description:
    "Comprendre les signaux voyageurs affichés dans les recommandations CapEnvia.",
};

export default function TravelerProofsGuidePage() {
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
              Guide des preuves voyageurs
            </Badge>

            <h1 className="font-display text-5xl font-semibold tracking-tight md:text-6xl">
              Comprendre les signaux issus des avis.
            </h1>

            <p className="mt-5 text-base leading-7 text-muted-foreground">
              Les preuves voyageurs sont des informations tirées des avis
              disponibles sur une destination. Elles aident à voir si les
              retours confirment ou nuancent une recommandation.
            </p>

            <p className="mt-3 text-base leading-7 text-muted-foreground">
              Elles ne remplacent pas votre jugement. Elles donnent simplement
              des indices supplémentaires pour comparer plus sereinement.
            </p>

            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <Button asChild className="rounded-xl">
                <Link href="/trip-intent">
                  Voir mes matchs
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
          <GuideIllustration topic="preuves-voyageurs" priority />
        </div>
        <aside className="guide-key-point">
          <div className="guide-key-point-icon">
            <MessageCircleHeart className="h-5 w-5" />
          </div>
          <div className="guide-key-point-body">
            <h2 className="mt-5 font-display text-3xl font-semibold">
              Des retours concrets, pas une promesse.
            </h2>
            <p className="mt-3 text-sm leading-6 text-muted-foreground">
              Quand une destination dispose d’avis, CapEnvia peut en extraire
              quelques signaux simples : ambiance, prix perçu, propreté ou
              niveau de confiance.
            </p>
          </div>
          <div className="guide-key-point-example">
            <p className="text-sm text-white/60">Exemple</p>

            <p className="mt-2 font-display text-4xl font-semibold">78/100</p>

            <p className="mt-2 text-sm leading-6 text-white/70">
              Les avis disponibles donnent un signal plutôt positif, mais il
              faut regarder combien d’avis ont été analysés.
            </p>
          </div>
        </aside>

        <section className="rounded-[2rem] border border-white/70 bg-white/75 p-6 shadow-sm backdrop-blur-md">
          <div className="max-w-3xl">
            <Badge variant="secondary">Signaux principaux</Badge>

            <h2 className="mt-4 font-display text-4xl font-semibold tracking-tight">
              Ce que vous pouvez voir dans les résultats.
            </h2>

            <p className="mt-3 text-sm leading-6 text-muted-foreground">
              Ces signaux sont affichés pour vous aider à lire rapidement ce que
              les avis racontent sur une destination.
            </p>
          </div>

          <div className="mt-6 grid gap-4 lg:grid-cols-3">
            {TRAVELER_SIGNALS.map((signal) => {
              const Icon = signal.icon;

              return (
                <article
                  key={signal.title}
                  className="flex h-full flex-col rounded-2xl border bg-white/70 p-5"
                >
                  <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-black text-white">
                    <Icon className="h-4 w-4" />
                  </div>

                  <h3 className="mt-5 font-display text-3xl font-semibold">
                    {signal.title}
                  </h3>

                  <p className="mt-3 text-sm leading-6 text-muted-foreground">
                    {signal.description}
                  </p>

                  <div className="mt-auto pt-5">
                    <div className="rounded-2xl border bg-white/70 p-4">
                      <p className="text-xs font-medium text-muted-foreground">
                        Exemple de lecture
                      </p>

                      <p className="mt-2 text-sm leading-6 text-muted-foreground">
                        {signal.example}
                      </p>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        </section>

        <section className="mt-10 grid gap-5 lg:grid-cols-[1fr_1fr]">
          <div className="rounded-[2rem] border border-white/70 bg-white/75 p-6 shadow-sm backdrop-blur-md">
            <Badge variant="secondary">Comment les lire ?</Badge>

            <h2 className="mt-4 font-display text-3xl font-semibold">
              Les preuves voyageurs servent à confirmer ou nuancer.
            </h2>

            <p className="mt-3 text-sm leading-6 text-muted-foreground">
              Une destination peut avoir un excellent score, mais les avis
              peuvent aussi révéler un point à surveiller : prix élevé, ambiance
              très intense, propreté moins documentée ou manque d’informations.
            </p>

            <div className="mt-5 space-y-3">
              {HOW_TO_READ.map((item) => (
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
              Deux destinations peuvent avoir le même score.
            </h2>

            <p className="mt-3 text-sm leading-6 text-muted-foreground">
              Si deux options sont proches, les preuves voyageurs peuvent aider
              à départager : l’une peut être plus rassurante, l’autre plus
              vivante, ou l’une peut simplement être mieux documentée.
            </p>

            <div className="mt-5 grid gap-3">
              <div className="rounded-2xl border bg-white/70 p-4">
                <div className="flex items-center gap-3">
                  <Star className="h-4 w-4 text-emerald-700" />
                  <p className="font-medium">Destination A</p>
                </div>

                <p className="mt-2 text-sm leading-6 text-muted-foreground">
                  Très bonne ambiance, beaucoup d’avis, prix perçu correct.
                </p>
              </div>

              <div className="rounded-2xl border bg-white/70 p-4">
                <div className="flex items-center gap-3">
                  <ShieldQuestion className="h-4 w-4 text-amber-700" />
                  <p className="font-medium">Destination B</p>
                </div>

                <p className="mt-2 text-sm leading-6 text-muted-foreground">
                  Bon score aussi, mais moins d’avis disponibles pour confirmer
                  certains points.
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
                <MessagesSquare className="h-4 w-4" />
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
                Utilisez les preuves voyageurs comme une deuxième lecture. Le
                score vous indique les destinations à regarder en premier, puis
                les avis vous aident à comprendre ce que les voyageurs ont
                réellement ressenti.
              </p>
            </div>
          </div>
        </section>

        <GuideCta
          eyebrow="Prêt à comparer ?"
          title="Regardez les scores, puis lisez les preuves voyageurs."
          description="Les preuves voyageurs sont surtout utiles quand plusieurs destinations semblent intéressantes. Elles aident à repérer ce qui confirme, nuance ou mérite d’être vérifié."
          href="/trip-intent"
          actionLabel="Lancer un matching"
        />
      </section>
    </GuideLayout>
  );
}
