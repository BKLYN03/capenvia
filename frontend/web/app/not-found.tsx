import Link from "next/link";
import Image from "next/image";
import { Compass, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";

export const metadata = {
  title: "Page introuvable",
  description:
    "La page demandée est introuvable ou n’est plus disponible.",
};

export default function NotFound() {
  return (
    <main className="capenvia-light-surface relative flex min-h-[100svh] items-center justify-center overflow-hidden bg-capenvia-aurora px-4 py-8 sm:px-6 sm:py-12">
      <section className="relative w-full max-w-3xl rounded-[2rem] border border-[#E8DCEB] bg-white/85 p-6 text-center shadow-[0_28px_90px_rgba(55,24,71,0.10)] backdrop-blur-md sm:p-10 md:p-14">
        <div className="mx-auto mb-6 flex justify-center">
          <Image
            src="/brand/eclaireur.svg"
            alt="Logo CapEnvia"
            width={56}
            height={56}
            priority
            className="h-14 w-14 object-contain"
          />
        </div>

        <div className="inline-flex items-center gap-2 rounded-full border border-[#D8CBDF] bg-[#F7F1FA] px-3 py-1 text-xs font-semibold tracking-[0.14em] text-[#68576F]">
          <span className="h-1.5 w-1.5 rounded-full bg-[#E96B60]" />
          ERREUR 404
        </div>

        <div
          aria-hidden="true"
          className="relative mx-auto mt-5 flex h-[4.5rem] w-[4.5rem] items-center justify-center rounded-full bg-[#EEE4F9] text-[#371847] shadow-inner ring-1 ring-[#D8CBDF]"
        >
          <Compass className="h-8 w-8" strokeWidth={1.6} />
          <span className="absolute right-1 top-1 h-3 w-3 rounded-full bg-[#E96B60] ring-4 ring-white" />
        </div>

        <h1 className="mx-auto mt-6 max-w-2xl font-display text-3xl font-semibold tracking-tight sm:text-4xl md:text-5xl">
          Cette page semble avoir changé d’itinéraire.
        </h1>

        <p className="mx-auto mt-4 max-w-xl text-base leading-7 text-[#68576F]">
          La page demandée n’existe pas ou n’est plus disponible. Vous pouvez
          revenir au catalogue ou relancer un matching pour trouver une
          destination adaptée.
        </p>

        <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
          <Button asChild size="lg" className="h-12 rounded-xl px-5">
            <Link href="/destinations/all">
              Voir les destinations
            </Link>
          </Button>

          <Button asChild size="lg" variant="outline" className="h-12 rounded-xl bg-white/70 px-5">
            <Link href="/trip-intent">
              Trouver mes matchs
              <Sparkles className="ml-2 h-4 w-4" />
            </Link>
          </Button>
        </div>
      </section>
    </main>
  );
}
