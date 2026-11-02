import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Compass, Sparkles } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { BrandFlight } from "@/components/public/brand-flight";

export const metadata: Metadata = {
  title: "Trouvez où partir",
  description:
    "Des idées de destinations selon votre budget, votre période et vos envies. Explorez les pistes et comprenez pourquoi elles vous correspondent.",
};

export default function PublicHomePage() {
  return (
    <main className="capenvia-home relative min-h-screen">
      <section className="relative z-10 mx-auto grid max-w-7xl items-center gap-10 px-6 py-10 lg:grid-cols-[1.05fr_0.95fr] lg:gap-12 lg:px-8 lg:py-16">
        <div>
          <div className="mb-6 flex flex-wrap items-center gap-4 [&_.capenvia-flight>svg]:h-16 [&_.capenvia-flight>svg]:w-16">
            <BrandFlight />
            <Badge variant="secondary" className="h-auto py-1 text-sm">
              Votre prochain voyage commence ici
            </Badge>
          </div>

          <h1 className="max-w-2xl font-display text-4xl font-semibold leading-[1.08] tracking-tight sm:text-5xl xl:text-6xl">
            Trouvez où partir, selon votre façon de voyager.
          </h1>

          <p className="mt-6 max-w-xl text-lg leading-8 text-muted-foreground">
            Un budget, une période, des envies : découvrez des destinations
            adaptées à votre façon de voyager, avec des raisons pour comparer.
          </p>

          <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
            <Button asChild size="lg" className="min-h-11 gap-2 px-4">
              <Link href="/trip-intent">
                Trouver où partir
                <Sparkles className="h-4 w-4" aria-hidden="true" />
              </Link>
            </Button>
            <Button asChild size="lg" variant="outline" className="min-h-11 gap-2 px-4">
              <Link href="/destinations">
                Explorer les destinations
                <Compass className="h-4 w-4" aria-hidden="true" />
              </Link>
            </Button>
          </div>

          <p className="mt-4 text-sm leading-6 text-muted-foreground">
            Commencez sans compte. Gardez vos idées quand elles vous plaisent.
          </p>
        </div>

        <div className="overflow-hidden rounded-[2rem] border border-white/70">
          <Image
            src="/illustrations/capenvia/choisir-sa-destination.webp"
            alt="Un chemin relie une ville, une vallée et une côte : plusieurs façons de voyager."
            width={1200}
            height={896}
            priority
            sizes="(min-width: 1280px) 560px, (min-width: 1024px) 46vw, 100vw"
            className="h-auto w-full"
          />
        </div>
      </section>

      <section aria-labelledby="premier-cap" className="relative z-10 mx-auto max-w-7xl px-6 pb-16 lg:px-8">
        <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
          <h2 id="premier-cap" className="max-w-2xl font-display text-3xl font-semibold tracking-tight md:text-4xl">
            Trois étapes pour trouver votre cap.
          </h2>
          <Link href="/capenvia" className="inline-flex min-h-11 shrink-0 items-center gap-2 font-medium underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring">
            Découvrir CapEnvia
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>

        <div className="mt-8 grid gap-4 md:grid-cols-3">
          <div className="rounded-3xl border border-white/70 bg-white/75 p-6">
            <p className="text-sm font-medium text-muted-foreground">01</p>
            <h3 className="mt-3 font-display text-2xl font-semibold">
              Décrivez votre voyage
            </h3>
            <p className="mt-3 text-base leading-7 text-muted-foreground">
              Budget, période, durée, rythme et envies : partez de ce qui compte
              pour vous.
            </p>
          </div>
          <div className="rounded-3xl border border-white/70 bg-white/75 p-6">
            <p className="text-sm font-medium text-muted-foreground">02</p>
            <h3 className="mt-3 font-display text-2xl font-semibold">
              Explorez les pistes
            </h3>
            <p className="mt-3 text-base leading-7 text-muted-foreground">
              Découvrez les destinations proposées et les raisons qui les
              rapprochent de votre recherche.
            </p>
          </div>
          <div className="rounded-3xl border border-white/70 bg-white/75 p-6">
            <p className="text-sm font-medium text-muted-foreground">03</p>
            <h3 className="mt-3 font-display text-2xl font-semibold">
              Comparez avant de décider
            </h3>
            <p className="mt-3 text-base leading-7 text-muted-foreground">
              Ouvrez les fiches, puis sauvegardez les idées qui vous plaisent pour
              comparer vos options.
            </p>
          </div>
        </div>
      </section>
    </main>
  );
}
