import Link from "next/link";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { getAdminStats } from "@/lib/api/admin-server";

export default async function AdminContextPage() {
  const stats = await getAdminStats();

  const monthlyContextsAreComplete =
    stats.monthlyContextExpectedRowCount > 0 &&
    stats.monthlyContextRowCount >= stats.monthlyContextExpectedRowCount &&
    stats.destinationsMissingMonthlyContextCount === 0;

  const climateQualityIsHealthy =
    stats.climateAnomalyCount === 0 &&
    stats.destinationsMissingCoordinatesCount === 0;

  const completionPercent =
    stats.monthlyContextExpectedRowCount > 0
      ? Math.round(
          (stats.monthlyContextRowCount /
            stats.monthlyContextExpectedRowCount) *
            100
        )
      : 0;

  return (
    <div className="space-y-10">
      <section className="flex items-start justify-between gap-6">
        <div>
          <Badge variant="secondary">Contexte saisonnier</Badge>

          <h2 className="mt-4 font-display text-5xl font-semibold tracking-tight">
            Contextes mensuels
          </h2>

          <p className="mt-3 max-w-2xl text-muted-foreground">
            Suivi des données mensuelles utilisées par le moteur de
            recommandation : climat, période, affluence, sécurité, coût
            saisonnier et cohérence des coordonnées.
          </p>
        </div>

        <Button asChild variant="outline">
          <Link href="/admin">Retour overview</Link>
        </Button>
      </section>

      <section className="grid gap-6 md:grid-cols-2 xl:grid-cols-4">
        <Card
          className={
            monthlyContextsAreComplete
              ? "border-emerald-300 bg-emerald-50/60"
              : "border-amber-300 bg-amber-50/60"
          }
        >
          <CardHeader>
            <CardTitle>Couverture</CardTitle>
            <CardDescription>
              {monthlyContextsAreComplete
                ? "Données complètes"
                : "Action requise"}
            </CardDescription>
          </CardHeader>

          <CardContent>
            <p className="text-4xl font-bold">{completionPercent}%</p>

            <p className="mt-3 text-xs text-muted-foreground">
              {stats.monthlyContextRowCount}/
              {stats.monthlyContextExpectedRowCount} lignes présentes
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Destinations complètes</CardTitle>
            <CardDescription>12 mois avec climat disponible</CardDescription>
          </CardHeader>

          <CardContent>
            <p className="text-4xl font-bold">
              {stats.destinationsWithCompleteMonthlyContextCount}/
              {stats.publishedDestinationCount}
            </p>

            <p className="mt-3 text-xs text-muted-foreground">
              Destinations publiées prêtes pour le scoring saisonnier.
            </p>
          </CardContent>
        </Card>

        <Card
          className={
            stats.destinationsMissingMonthlyContextCount > 0
              ? "border-amber-300 bg-amber-50/60"
              : undefined
          }
        >
          <CardHeader>
            <CardTitle>À enrichir</CardTitle>
            <CardDescription>
              {stats.destinationsMissingMonthlyContextCount > 0
                ? "Données manquantes"
                : "Aucune action requise"}
            </CardDescription>
          </CardHeader>

          <CardContent>
            <p className="text-4xl font-bold">
              {stats.destinationsMissingMonthlyContextCount}
            </p>

            <p className="mt-3 text-xs text-muted-foreground">
              Destination
              {stats.destinationsMissingMonthlyContextCount > 1 ? "s" : ""} sans
              couverture mensuelle complète.
            </p>
          </CardContent>
        </Card>

        <Card
          className={
            climateQualityIsHealthy
              ? "border-emerald-300 bg-emerald-50/60"
              : "border-amber-300 bg-amber-50/60"
          }
        >
          <CardHeader>
            <CardTitle>Climat suspect</CardTitle>
            <CardDescription>
              {climateQualityIsHealthy
                ? "Aucun signal détecté"
                : "Vérification requise"}
            </CardDescription>
          </CardHeader>

          <CardContent>
            <p className="text-4xl font-bold">{stats.climateAnomalyCount}</p>

            <p className="mt-3 text-xs text-muted-foreground">
              {stats.destinationsMissingCoordinatesCount} destination
              {stats.destinationsMissingCoordinatesCount > 1 ? "s" : ""} avec
              coordonnées manquantes.
            </p>
          </CardContent>
        </Card>
      </section>

      <Card
        className={
          climateQualityIsHealthy
            ? "border-emerald-300 bg-emerald-50/40"
            : "border-amber-300 bg-amber-50/60"
        }
      >
        <CardHeader>
          <CardTitle>Qualité climat & coordonnées</CardTitle>
          <CardDescription>
            Détection des incohérences probables entre destination, coordonnées
            et climat mensuel.
          </CardDescription>

          <CardAction>
            <Badge
              variant="outline"
              className={
                climateQualityIsHealthy
                  ? "border-emerald-300 bg-emerald-50 text-emerald-900"
                  : "border-amber-300 bg-amber-50 text-amber-900"
              }
            >
              {climateQualityIsHealthy ? "Sain" : "À vérifier"}
            </Badge>
          </CardAction>
        </CardHeader>

        <CardContent className="space-y-4 text-sm leading-6 text-muted-foreground">
          <p>
            Ce contrôle signale les destinations dont le climat paraît
            incohérent avec leur type attendu. Il protège le scoring climat, les
            fiches destinations et les recommandations par saison.
          </p>

          {stats.climateAnomalies.length === 0 ? (
            <div className="rounded-2xl border border-emerald-300 bg-emerald-50 p-4 text-emerald-950">
              <p className="font-medium">Aucune anomalie détectée</p>

              <p className="mt-1 text-xs leading-5">
                Les coordonnées et les températures mensuelles semblent
                cohérentes pour les destinations publiées.
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {stats.climateAnomalies.map((anomaly) => (
                <div
                  key={`${anomaly.slug}-${anomaly.issue}`}
                  className="rounded-2xl border border-amber-300 bg-amber-50 p-4 text-amber-950"
                >
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <p className="font-medium">{anomaly.destinationName}</p>

                      <p className="mt-1 text-xs leading-5">{anomaly.issue}</p>
                    </div>

                    <Badge variant="outline" className="bg-white/70">
                      {anomaly.slug}
                    </Badge>
                  </div>

                  <div className="mt-3 grid gap-2 text-xs text-amber-950/80 sm:grid-cols-3">
                    <p>
                      Temp. annuelle :{" "}
                      <span className="font-medium">
                        {formatTemperature(anomaly.avgYearTemp)}
                      </span>
                    </p>

                    <p>
                      Min mensuel :{" "}
                      <span className="font-medium">
                        {formatTemperature(anomaly.minMonthTemp)}
                      </span>
                    </p>

                    <p>
                      Max mensuel :{" "}
                      <span className="font-medium">
                        {formatTemperature(anomaly.maxMonthTemp)}
                      </span>
                    </p>
                  </div>

                  <p className="mt-2 text-xs text-amber-950/70">
                    Coordonnées : {formatCoordinate(anomaly.latitude)},{" "}
                    {formatCoordinate(anomaly.longitude)}
                  </p>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Pourquoi ce contrôle est important ?</CardTitle>
          <CardDescription>
            Le scoring période / météo dépend directement de ces données.
          </CardDescription>

          <CardAction>
            <Badge
              variant="outline"
              className={
                monthlyContextsAreComplete
                  ? "border-emerald-300 bg-emerald-50 text-emerald-900"
                  : "border-amber-300 bg-amber-50 text-amber-900"
              }
            >
              {monthlyContextsAreComplete ? "À jour" : "Incomplet"}
            </Badge>
          </CardAction>
        </CardHeader>

        <CardContent className="space-y-4 text-sm leading-6 text-muted-foreground">
          <p>
            Les contextes mensuels permettent à CapEnvia de mieux évaluer la
            cohérence entre une destination, une période de voyage et les
            attentes climatiques de l’utilisateur.
          </p>

          <p>
            Si ces données sont absentes ou incohérentes, le moteur continue de
            fonctionner, mais le score saisonnier devient moins fiable. Après un
            reset de base locale, une correction de coordonnées ou un ajout
            massif de destinations, relancez l’enrichissement des contextes
            depuis l’endpoint admin prévu à cet effet.
          </p>

          {!monthlyContextsAreComplete && (
            <div className="rounded-2xl border border-amber-300 bg-amber-50 p-4 text-amber-950">
              <p className="font-medium">Action recommandée</p>

              <p className="mt-1 text-xs leading-5">
                Relancer l’enrichissement mensuel pour obtenir{" "}
                {stats.monthlyContextExpectedRowCount} lignes attendues.
              </p>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

function formatTemperature(value: number | null) {
  if (value === null) {
    return "n/a";
  }

  return `${value.toFixed(1)} °C`;
}

function formatCoordinate(value: number | null) {
  if (value === null) {
    return "n/a";
  }

  return value.toFixed(4);
}
