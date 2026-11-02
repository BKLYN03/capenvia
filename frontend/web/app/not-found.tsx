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
    <main className="capenvia-light-surface flex min-h-screen items-center justify-center bg-capenvia-aurora px-6 py-12">
      <section className="w-full max-w-2xl rounded-[2rem] border border-white/70 bg-white/85 p-8 text-center shadow-sm backdrop-blur-md md:p-10">
        <div className="mx-auto mb-6 flex justify-center">
          <Image
            src="/brand/eclaireur.svg"
            alt="CapEnvia - Vos envies donnent le cap."
            width={64}
            height={64}
            priority
            className="h-16 w-16 object-contain"
          />
        </div>

        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-black text-white">
          <Compass className="h-6 w-6" />
        </div>

        <h1 className="mt-6 font-display text-4xl font-semibold tracking-tight md:text-5xl">
          Cette page semble avoir changé d’itinéraire.
        </h1>

        <p className="mx-auto mt-4 max-w-xl text-sm leading-6 text-muted-foreground">
          La page demandée n’existe pas ou n’est plus disponible. Vous pouvez
          revenir au catalogue ou relancer un matching pour trouver une
          destination adaptée.
        </p>

        <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
          <Button asChild size="lg" className="rounded-xl">
            <Link href="/destinations/all">
              Voir les destinations
            </Link>
          </Button>

          <Button asChild size="lg" variant="outline" className="rounded-xl bg-white/70">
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
