import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, BadgeCheck, BookOpen, Sparkles } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

export const metadata: Metadata = {
  title: "Découvrir CapEnvia",
  description:
    "Découvrez l’approche de CapEnvia : vos envies, des pistes expliquées, des repères pour comparer et les limites à connaître avant de choisir.",
};

export default function CapEnviaPage() {
  return (
    <main className="capenvia-home relative min-h-screen">
      <section className="relative z-10 mx-auto max-w-7xl px-6 pb-12 pt-12 lg:px-8 lg:pt-16">
        <Badge variant="secondary" className="h-auto py-1 text-sm">
          Découvrir CapEnvia
        </Badge>
        <h1 className="mt-6 max-w-4xl font-display text-4xl font-semibold leading-[1.08] tracking-tight sm:text-5xl lg:text-6xl">
          Un point de départ. Pas un choix à votre place.
        </h1>
        <p className="mt-6 max-w-3xl text-lg leading-8 text-muted-foreground">
          Quand tout semble possible, choisir une destination peut devenir
          compliqué. CapEnvia part de vos envies et de vos contraintes pour faire
          émerger des pistes de voyage à explorer, à comprendre et à comparer.
        </p>
        <div className="mt-8 flex flex-wrap gap-3">
          <Button asChild size="lg" className="min-h-11 gap-2 px-4">
            <Link href="/trip-intent">
              Trouver où partir
              <Sparkles className="h-4 w-4" aria-hidden="true" />
            </Link>
          </Button>
          <Button asChild size="lg" variant="outline" className="min-h-11 gap-2 px-4">
            <Link href="#approche">
              Comprendre l’approche
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </Button>
        </div>
      </section>

      <section id="approche" aria-labelledby="votre-voyage" className="relative z-10 mx-auto max-w-7xl scroll-mt-24 px-6 pb-16 lg:px-8">
        <h2 id="votre-voyage" className="font-display text-3xl font-semibold tracking-tight md:text-4xl">
          Votre voyage avant la destination.
        </h2>
        <p className="mt-4 max-w-3xl text-base leading-7 text-muted-foreground">
          En solo, en couple, en famille ou entre amis, vous ne cherchez pas
          forcément la même chose. L’application rapproche votre recherche des
          destinations disponibles en croisant plusieurs repères.
        </p>
        <div className="mt-8 grid gap-6 md:grid-cols-3">
          <div className="border-l-2 border-primary/20 pl-5">
            <h3 className="font-display text-2xl font-semibold">Ce qui vous attire</h3>
            <p className="mt-3 text-base leading-7 text-muted-foreground">
              Culture, gastronomie, nature, plage, ville animée ou calme : les
              envies que vous choisissez donnent une direction à la recherche.
            </p>
          </div>
          <div className="border-l-2 border-primary/20 pl-5">
            <h3 className="font-display text-2xl font-semibold">Le cadre du séjour</h3>
            <p className="mt-3 text-base leading-7 text-muted-foreground">
              Votre budget, votre période, la durée et votre façon de voyager
              aident à situer les pistes dans un projet concret.
            </p>
          </div>
          <div className="border-l-2 border-primary/20 pl-5">
            <h3 className="font-display text-2xl font-semibold">Les informations disponibles</h3>
            <p className="mt-3 text-base leading-7 text-muted-foreground">
              Les données pratiques et, lorsqu’ils sont disponibles, les signaux
              issus des avis voyageurs complètent la lecture des destinations.
            </p>
          </div>
        </div>
      </section>

      <section aria-labelledby="lire-une-piste" className="relative z-10 mx-auto max-w-7xl px-6 pb-16 lg:px-8">
        <div className="grid items-center gap-8 rounded-[2rem] border border-white/70 bg-white/70 p-6 md:p-8 lg:grid-cols-[0.95fr_1.05fr] lg:gap-10">
          <div className="overflow-hidden rounded-3xl">
            <Image
              src="/illustrations/capenvia/comparer-les-pistes.webp"
              alt="Trois cartes de voyage et une boussole, reliées à des symboles d’envies et de budget."
              width={1200}
              height={896}
              loading="lazy"
              sizes="(min-width: 1280px) 510px, (min-width: 1024px) 43vw, 100vw"
              className="h-auto w-full"
            />
          </div>
          <div>
            <h2 id="lire-une-piste" className="font-display text-3xl font-semibold tracking-tight md:text-4xl">
              Une piste, et des raisons de l’explorer.
            </h2>
            <p className="mt-4 text-base leading-7 text-muted-foreground">
              Le score sert de repère pour comparer. Les raisons affichées
              permettent de comprendre ce qui rapproche une destination de votre
              recherche, puis d’en examiner les nuances.
            </p>
            <div className="mt-6 rounded-2xl border border-border/70 bg-white/80 p-5">
              <p className="text-sm leading-6 text-muted-foreground">
                Exemple illustratif — pas un résultat personnalisé.
              </p>
              <div className="mt-4 flex flex-wrap items-end justify-between gap-4">
                <div>
                  <h3 className="font-display text-3xl font-semibold">Lisbonne</h3>
                  <p className="mt-1 text-sm text-muted-foreground">Portugal · Europe</p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Score de match</p>
                  <p className="mt-1 text-3xl font-semibold">
                    79<span className="text-base font-normal text-muted-foreground">/100</span>
                  </p>
                  <p className="text-sm font-medium">Bon match</p>
                </div>
              </div>
              <ul className="mt-5 grid gap-3 text-sm leading-6">
                <li className="flex gap-3">
                  <BadgeCheck className="mt-1 h-4 w-4 shrink-0 text-primary" aria-hidden="true" />
                  <span>Culture, ville vivante et balades parmi les envies retenues.</span>
                </li>
                <li className="flex gap-3">
                  <BadgeCheck className="mt-1 h-4 w-4 shrink-0 text-primary" aria-hidden="true" />
                  <span>Un budget et une durée de séjour cohérents avec la recherche.</span>
                </li>
                <li className="flex gap-3">
                  <BadgeCheck className="mt-1 h-4 w-4 shrink-0 text-primary" aria-hidden="true" />
                  <span>Des signaux voyageurs pour compléter la lecture.</span>
                </li>
              </ul>
            </div>
            <Link href="/guides/score-de-match" className="mt-4 inline-flex min-h-11 items-center gap-2 text-sm font-medium underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring">
              Comprendre le score de match
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>
        </div>
      </section>

      <section aria-labelledby="des-reperes" className="relative z-10 mx-auto max-w-7xl px-6 pb-16 lg:px-8">
        <h2 id="des-reperes" className="font-display text-3xl font-semibold tracking-tight md:text-4xl">
          Des repères, pas des garanties.
        </h2>
        <div className="mt-8 grid gap-6 md:grid-cols-3">
          <div>
            <h3 className="text-base font-semibold">Des estimations, pas des tarifs</h3>
            <p className="mt-3 text-base leading-7 text-muted-foreground">
              Les budgets sont des ordres de grandeur sur place. Le transport
              jusqu’à la destination n’est pas inclus.
            </p>
          </div>
          <div>
            <h3 className="text-base font-semibold">Un outil d’aide au choix</h3>
            <p className="mt-3 text-base leading-7 text-muted-foreground">
              CapEnvia aide à choisir une destination. L’application ne vend pas
              de séjour et ne confirme aucune réservation.
            </p>
          </div>
          <div>
            <h3 className="text-base font-semibold">Des vérifications à garder</h3>
            <p className="mt-3 text-base leading-7 text-muted-foreground">
              Formalités, sécurité, santé et conditions à jour restent à vérifier
              auprès des sources officielles avant de partir.
            </p>
          </div>
        </div>
      </section>

      <section id="compte" aria-labelledby="un-compte" className="relative z-10 mx-auto max-w-7xl scroll-mt-24 px-6 pb-16 lg:px-8">
        <div className="grid gap-8 rounded-[2rem] bg-primary p-6 text-primary-foreground md:p-8 lg:grid-cols-[1fr_0.8fr] lg:gap-12">
          <div>
            <p className="text-sm text-white/75">Un compte au bon moment</p>
            <h2 id="un-compte" className="mt-4 font-display text-3xl font-semibold tracking-tight md:text-4xl">
              Sans compte pour découvrir. Avec un compte pour retrouver.
            </h2>
            <Button asChild variant="secondary" className="mt-6 min-h-11 gap-2 px-4">
              <Link href="/trip-intent">
                Faire une première recherche
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </Button>
          </div>
          <div>
            <h3 className="text-base font-semibold text-white">Sans compte</h3>
            <p className="mt-2 text-base leading-7 text-white/80">
              Explorez les destinations et générez vos premières recommandations.
            </p>
            <div className="mt-5 border-t border-white/20 pt-5">
              <h3 className="text-base font-semibold text-white">Avec un compte</h3>
              <p className="mt-2 text-base leading-7 text-white/80">
                Sauvegardez les idées qui vous plaisent, retrouvez vos
                destinations, comparez votre shortlist et construisez votre
                profil voyage.
              </p>
            </div>
          </div>
        </div>
      </section>

      <section aria-labelledby="aller-plus-loin" className="relative z-10 mx-auto max-w-7xl px-6 pb-16 lg:px-8">
        <div className="flex flex-col gap-6 rounded-3xl border border-white/70 bg-white/75 p-6 md:flex-row md:items-center md:justify-between md:p-8">
          <div className="max-w-2xl">
            <h2 id="aller-plus-loin" className="font-display text-2xl font-semibold">Pour aller plus loin</h2>
            <p className="mt-3 text-base leading-7 text-muted-foreground">
              Tags, score, budget, période, avis et limites : les guides
              détaillent les repères utilisés dans l’application.
            </p>
          </div>
          <Button asChild variant="outline" className="min-h-11 shrink-0 gap-2 px-4">
            <Link href="/guides">
              Explorer les guides
              <BookOpen className="h-4 w-4" aria-hidden="true" />
            </Link>
          </Button>
        </div>
      </section>
    </main>
  );
}
