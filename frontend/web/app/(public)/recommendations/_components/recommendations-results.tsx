"use client";

import { useMemo, useSyncExternalStore } from "react";
import Link from "next/link";
import {
  ArrowRight,
  BadgeCheck,
  CircleGauge,
  MapPin,
  Sparkles,
} from "lucide-react";
import type {
  RecommendationResponse,
  TripIntentResponse,
} from "@/lib/api/public";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
} from "@/components/ui/card";
import { formatDailyBudgetExcludingTransport } from "@/lib/format/budget";

type StoredRecommendations = {
  tripIntent: TripIntentResponse;
  recommendations: RecommendationResponse;
};

const STORAGE_KEY = "destimatch:lastRecommendations";

function subscribeToStoredRecommendations(onStoreChange: () => void) {
  globalThis.addEventListener("storage", onStoreChange);

  return () => {
    globalThis.removeEventListener("storage", onStoreChange);
  };
}

function getStoredRecommendationsSnapshot() {
  if (globalThis.window === undefined) {
    return null;
  }

  return sessionStorage.getItem(STORAGE_KEY);
}

function getServerSnapshot() {
  return null;
}

function formatBudget(result: {
  averageDailyCost: number | null;
  currencyCode: string | null;
  budgetLevel: string | null;
  matchedBudgetProfile?: {
    level: string;
    typicalDailyCost: number | null;
    currencyCode: string | null;
  } | null;
}) {
  if (
    result.matchedBudgetProfile?.typicalDailyCost &&
    result.matchedBudgetProfile.currencyCode
  ) {
    return formatDailyBudgetExcludingTransport(
      result.matchedBudgetProfile.typicalDailyCost,
      result.matchedBudgetProfile.currencyCode,
      result.matchedBudgetProfile.level
    );
  }

  return formatDailyBudgetExcludingTransport(
    result.averageDailyCost,
    result.currencyCode,
    result.budgetLevel
  );
}

function getScoreLabel(score: number) {
  if (score >= 88) {
    return "Excellent match";
  }

  if (score >= 78) {
    return "Très bon match";
  }

  if (score >= 65) {
    return "Bon match";
  }

  if (score >= 50) {
    return "Bon potentiel";
  }

  return "Match secondaire";
}

function getScoreTone(score: number) {
  if (score >= 88) {
    return "bg-emerald-500";
  }

  if (score >= 78) {
    return "bg-teal-500";
  }

  if (score >= 65) {
    return "bg-cyan-500";
  }

  if (score >= 50) {
    return "bg-amber-500";
  }

  return "bg-slate-400";
}

const CONTINENT_LABELS: Record<string, string> = {
  Europe: "Europe",
  Asia: "Asie",
  Africa: "Afrique",
  "North America": "Amérique du Nord",
  "South America": "Amérique du Sud",
  Oceania: "Océanie",
};

function formatContinentLabel(continent: string) {
  return CONTINENT_LABELS[continent] ?? continent;
}

function formatContinentList(continents: string[]) {
  return continents.map(formatContinentLabel).join(", ");
}

function cleanContinents(continents: Array<string | null | undefined> = []) {
  return continents
    .map((continent) => continent?.trim())
    .filter((continent): continent is string => Boolean(continent));
}

function getStoredSearchContext(storedData: StoredRecommendations) {
  const contextContinents = cleanContinents(
    storedData.recommendations.searchContext?.preferredContinents ?? []
  );

  const intentContinents = cleanContinents(
    storedData.tripIntent.preferredContinents ?? []
  );

  const preferredContinents =
    contextContinents.length > 0 ? contextContinents : intentContinents;

  const hasContinentFilter = preferredContinents.length > 0;

  return {
    preferredContinents,
    hasContinentFilter,
    publishedDestinationCount:
      storedData.recommendations.searchContext?.publishedDestinationCount ??
      null,
    eligibleDestinationCount:
      storedData.recommendations.searchContext?.eligibleDestinationCount ??
      (hasContinentFilter ? storedData.recommendations.results.length : null),
  };
}

function StoredSearchScopeNotice({
  storedData,
}: Readonly<{
  storedData: StoredRecommendations;
}>) {
  const {
    preferredContinents,
    hasContinentFilter,
    publishedDestinationCount,
    eligibleDestinationCount,
  } = getStoredSearchContext(storedData);

  if (!hasContinentFilter) {
    return (
      <div className="mb-8 rounded-2xl border border-white/70 bg-white/75 p-4 text-sm shadow-sm backdrop-blur-md">
        <p className="font-medium">Recherche ouverte à toutes les régions</p>

        <p className="mt-1 leading-6 text-muted-foreground">
          Vous n’avez pas limité la zone de voyage. CapEnvia compare donc
          toutes les destinations disponibles selon vos envies, votre budget et
          votre période.
        </p>
      </div>
    );
  }

  const continentText = formatContinentList(preferredContinents);

  return (
    <div className="mb-8 rounded-2xl border border-emerald-500/20 bg-emerald-500/10 p-4 text-sm shadow-sm backdrop-blur-md">
      <p className="font-medium text-emerald-950">
        Résultats limités à vos zones choisies : {continentText}
      </p>

      <p className="mt-1 leading-6 text-emerald-900/75">
        Nous avons filtré les destinations avant le calcul du score pour
        respecter votre choix de zone.
        {eligibleDestinationCount !== null &&
        publishedDestinationCount !== null ? (
          <>
            {" "}
            {eligibleDestinationCount} destination
            {eligibleDestinationCount > 1 ? "s" : ""} disponible
            {eligibleDestinationCount > 1 ? "s" : ""} sur{" "}
            {publishedDestinationCount} dans cette recherche.
          </>
        ) : null}
      </p>
    </div>
  );
}

function StoredEmptyRecommendationState({
  storedData,
}: Readonly<{
  storedData: StoredRecommendations;
}>) {
  const { preferredContinents, hasContinentFilter } =
    getStoredSearchContext(storedData);

  return (
    <Card className="border-dashed border-black/10 bg-white/80 shadow-sm backdrop-blur-md">
      <CardContent className="p-8">
        <div className="max-w-2xl">
          <Badge variant="secondary" className="mb-4">
            Aucun match disponible
          </Badge>

          <h2 className="font-display text-3xl font-semibold tracking-tight">
            {hasContinentFilter
              ? "Aucune destination disponible dans les zones choisies pour le moment."
              : "Aucune destination disponible pour cette recherche pour le moment."}
          </h2>

          <p className="mt-3 text-sm leading-6 text-muted-foreground">
            {hasContinentFilter
              ? `Votre recherche est limitée à : ${formatContinentList(
                  preferredContinents
                )}. Vous pouvez modifier vos zones ou relancer une recherche plus ouverte pour comparer davantage d’idées.`
              : "Vous pouvez modifier quelques critères ou relancer une recherche plus large pour obtenir de nouvelles pistes."}
          </p>

          <div className="mt-6 flex flex-col gap-3 sm:flex-row">
            <Button asChild>
              <Link href={`/trip-intent?intentId=${storedData.tripIntent.id}`}>
                Modifier ma recherche
                <Sparkles className="ml-2 h-4 w-4" />
              </Link>
            </Button>

            <Button asChild variant="outline" className="bg-white/70">
              <Link href="/destinations">Explorer toutes les destinations</Link>
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

export function RecommendationsResults() {
  const rawStoredData = useSyncExternalStore(
    subscribeToStoredRecommendations,
    getStoredRecommendationsSnapshot,
    getServerSnapshot
  );

  const storedData = useMemo(() => {
    if (!rawStoredData) {
      return null;
    }

    try {
      return JSON.parse(rawStoredData) as StoredRecommendations;
    } catch {
      return null;
    }
  }, [rawStoredData]);

  const topResult = useMemo(() => {
    return storedData?.recommendations.results[0] ?? null;
  }, [storedData]);

  if (!storedData) {
    return (
      <main className="min-h-screen">
        <section className="mx-auto flex min-h-screen max-w-3xl items-center px-6 py-16">
          <Card className="w-full border-white/70 bg-white/90 shadow-sm backdrop-blur-md">
            <CardHeader>
              <Badge variant="secondary" className="w-fit">
                Aucun résultat sauvegardé
              </Badge>

              <h1 className="font-display text-4xl font-semibold tracking-tight">
                Vos recommandations ne sont plus disponibles ici.
              </h1>
            </CardHeader>

            <CardContent className="space-y-4">
              <p className="text-muted-foreground">
                Cette page utilise les résultats conservés temporairement dans
                votre navigateur. Si vous avez ouvert un nouvel onglet, vidé votre
                session ou changé d’appareil, il faut relancer une intention de
                voyage.
              </p>

              <div className="rounded-2xl border bg-white/70 p-4 text-sm text-muted-foreground">
                <p className="font-medium text-foreground">
                  Pour retrouver des recommandations :
                </p>

                <ul className="mt-3 list-disc space-y-2 pl-5">
                  <li>répondez à quelques questions sur votre voyage ;</li>
                  <li>choisissez vos envies principales ;</li>
                  <li>CapEnvia générera une nouvelle sélection.</li>
                </ul>
              </div>
            </CardContent>

            <CardFooter className="flex flex-col gap-3 sm:flex-row">
              <Button asChild>
                <Link href="/trip-intent">Créer une nouvelle intention</Link>
              </Button>

              <Button asChild variant="outline" className="bg-white/70">
                <Link href="/destinations">Explorer les destinations</Link>
              </Button>
            </CardFooter>
          </Card>
        </section>
      </main>
    );
  }

  return (
    <main className="min-h-screen">
      <section className="mx-auto max-w-7xl px-6 py-12 lg:px-8">
        <div className="mb-8">
          <Button asChild variant="ghost">
            <Link href={`/trip-intent?intentId=${storedData.tripIntent.id}`}>
              ← Modifier mes préférences
            </Link>
          </Button>
        </div>

        <div className="mb-12 grid gap-8 lg:grid-cols-[1.3fr_0.7fr]">
          <div>
            <h1 className="mt-5 font-display text-5xl font-semibold tracking-tight md:text-6xl">
              Vos destinations recommandées
            </h1>

            <p className="mt-5 max-w-3xl text-lg leading-8 text-muted-foreground">
              CapEnvia a comparé votre intention de voyage avec les
              destinations publiées, leurs tags, leur budget, leur niveau de
              sécurité et leur qualité de données.
            </p>
          </div>

          <Card className="border-white/70 bg-white/90 shadow-sm backdrop-blur-md">
            <CardHeader>
              <p className="text-sm font-medium text-muted-foreground">
                Votre intention
              </p>
              <h2 className="font-display text-3xl font-semibold">
                {storedData.tripIntent.travelerType} ·{" "}
                {storedData.tripIntent.budgetLevel}
              </h2>
            </CardHeader>

            <CardContent className="space-y-4 text-sm">
              <div className="flex flex-wrap gap-2">
                {storedData.tripIntent.preferredContinents.map((continent) => (
                  <Badge key={continent} variant="outline">
                    {continent}
                  </Badge>
                ))}
              </div>

              <div className="flex flex-wrap gap-2">
                {storedData.tripIntent.selectedTags.map((tag) => (
                  <Badge key={tag.id} variant="secondary">
                    {tag.name}
                  </Badge>
                ))}
              </div>

              <p className="text-muted-foreground">
                Durée : {storedData.tripIntent.durationDays ?? "-"} jours ·
                période : {storedData.tripIntent.preferredPeriod ?? "flexible"}
              </p>
            </CardContent>
          </Card>
        </div>

        <StoredSearchScopeNotice storedData={storedData} />

        {storedData.recommendations.results.length === 0 ? (
          <StoredEmptyRecommendationState storedData={storedData} />
        ) : (
          <>
            {topResult && (
              <Card className="mb-8 overflow-hidden border-primary/20 bg-white/95 shadow-xl backdrop-blur-md">
                <CardHeader>
                  <div className="flex flex-col gap-6 md:flex-row md:items-start md:justify-between">
                    <div>
                      <Badge className="mb-4 gap-1">
                        <Sparkles className="h-3.5 w-3.5" />
                        Meilleur match
                      </Badge>

                      <h2 className="font-display text-5xl font-semibold tracking-tight">
                        {topResult.destinationName}
                      </h2>

                      {topResult.shortTagline && (
                        <p className="mt-4 max-w-2xl text-lg leading-8 text-muted-foreground">
                          {topResult.shortTagline}
                        </p>
                      )}
                    </div>

                    <div className="rounded-3xl border bg-muted/30 p-5 text-center">
                      <p className="text-sm text-muted-foreground">Score</p>
                      <p className="mt-1 text-5xl font-bold">{topResult.score}</p>
                      <p className="mt-1 text-sm font-medium">
                        {getScoreLabel(topResult.score)}
                      </p>
                    </div>
                  </div>
                </CardHeader>

                <CardContent className="grid gap-6 lg:grid-cols-[1fr_1fr]">
                  <div className="space-y-3">
                    <h3 className="font-medium">Pourquoi cette destination ?</h3>

                    <ul className="space-y-3">
                      {topResult.reasons.map((reason) => (
                        <li
                          key={reason}
                          className="flex gap-3 rounded-xl border bg-white/70 p-3 text-sm"
                        >
                          <BadgeCheck className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
                          <span>{reason}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="space-y-4">
                    <div className="grid grid-cols-2 gap-3 text-sm">
                      <div className="rounded-xl border bg-white/70 p-4">
                        <p className="text-xs text-muted-foreground">Budget sur place</p>
                        <p className="mt-1 font-medium">
                          {formatBudget(topResult)}
                        </p>
                      </div>

                      <div className="rounded-xl border bg-white/70 p-4">
                        <p className="text-xs text-muted-foreground">Sécurité</p>
                        <p className="mt-1 font-medium">
                          {topResult.safetyLevel ?? "-"}
                        </p>
                      </div>
                    </div>

                    <div className="flex flex-wrap gap-2">
                      {topResult.matchedTags.map((tag) => (
                        <Badge key={tag} variant="secondary">
                          {tag}
                        </Badge>
                      ))}
                    </div>

                    <Button asChild className="w-full">
                      <Link href={`/destinations/${topResult.slug}`}>
                        Voir {topResult.destinationName}
                        <ArrowRight className="ml-2 h-4 w-4" />
                      </Link>
                    </Button>
                  </div>
                </CardContent>
              </Card>
            )}

            <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
              {storedData.recommendations.results.map((result, index) => (
                <Card
                  key={result.destinationId}
                  className="border-white/70 bg-white/90 shadow-sm backdrop-blur-md transition hover:-translate-y-1 hover:shadow-xl"
                >
                  <CardHeader>
                    <div className="mb-4 flex items-center justify-between gap-4">
                      <Badge variant="outline">#{index + 1}</Badge>

                      <div className="flex items-center gap-2">
                        <span
                          className={`h-2.5 w-2.5 rounded-full ${getScoreTone(
                            result.score
                          )}`}
                        />
                        <span className="text-sm font-medium">
                          {result.score}/100
                        </span>
                      </div>
                    </div>

                    <h3 className="font-display text-3xl font-semibold">
                      {result.destinationName}
                    </h3>

                    <p className="flex items-center gap-2 text-sm text-muted-foreground">
                      <MapPin className="h-4 w-4" />
                      {result.countryName ?? result.continent ?? "Destination"}
                    </p>

                    {result.shortTagline && (
                      <p className="pt-2 text-sm leading-6 text-muted-foreground">
                        {result.shortTagline}
                      </p>
                    )}
                  </CardHeader>

                  <CardContent className="space-y-4">
                    <div className="flex items-center gap-2 text-sm font-medium">
                      <CircleGauge className="h-4 w-4" />
                      {getScoreLabel(result.score)}
                    </div>

                    {result.matchedTags.length > 0 && (
                      <div className="flex flex-wrap gap-2">
                        {result.matchedTags.map((tag) => (
                          <Badge key={tag} variant="secondary">
                            {tag}
                          </Badge>
                        ))}
                      </div>
                    )}

                    <ul className="space-y-2 text-sm text-muted-foreground">
                      {result.reasons.slice(0, 3).map((reason) => (
                        <li key={reason}>• {reason}</li>
                      ))}
                    </ul>
                  </CardContent>

                  <CardFooter>
                    <Button asChild variant="outline" className="w-full">
                      <Link href={`/destinations/${result.slug}?fromSession=${storedData.recommendations.sessionId}`} />
                    </Button>
                  </CardFooter>
                </Card>
              ))}
            </div>
          </>
        )}        
      </section>
    </main>
  );
}
