import Link from "next/link";
import { Compass, RotateCcw } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardFooter, CardHeader } from "@/components/ui/card";

export const metadata = {
  title: "Recommendation introuvable",
  description:
    "La recommendation demandée est introuvable ou n’est plus disponible.",
};

export default function RecommendationSessionNotFound() {
  return (
    <main className="min-h-screen">
      <section className="mx-auto flex min-h-screen max-w-3xl items-center px-6 py-16">
        <Card className="w-full border-white/70 bg-white/90 shadow-sm backdrop-blur-md">
          <CardHeader>
            <Badge variant="secondary" className="w-fit">
              Recommendation introuvable
            </Badge>

            <h1 className="font-display text-4xl font-semibold tracking-tight">
              Cette recommandation n’est plus accessible.
            </h1>
          </CardHeader>

          <CardContent className="space-y-4">
            <p className="text-muted-foreground">
              Le lien est peut-être incomplet, expiré ou associé à une session
              qui n’existe plus. Vous pouvez relancer un parcours pour obtenir
              une nouvelle sélection personnalisée.
            </p>

            <div className="rounded-2xl border bg-white/70 p-4 text-sm text-muted-foreground">
              <p className="font-medium text-foreground">
                Aucun souci : le parcours est rapide.
              </p>

              <p className="mt-2">
                Indiquez votre style de voyage, votre budget, vos continents et
                vos envies. CapEnvia recalculera immédiatement vos meilleures
                pistes.
              </p>
            </div>
          </CardContent>

          <CardFooter className="flex flex-col gap-3 sm:flex-row">
            <Button style={{ height: "44px" }} asChild>
              <Link href="/trip-intent">
                <RotateCcw className="h-4 w-4" />
                Refaire une recommandation
              </Link>
            </Button>

            <Button style={{ height: "44px" }} asChild variant="outline" className="bg-white/70">
              <Link href="/destinations">
                <Compass className="h-4 w-4" />
                Voir les destinations
              </Link>
            </Button>
          </CardFooter>
        </Card>
      </section>
    </main>
  );
}
