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

export default async function AdminHomePage() {
  const stats = await getAdminStats();

  const monthlyContextsAreComplete =
    stats.monthlyContextExpectedRowCount > 0 &&
    stats.monthlyContextRowCount >= stats.monthlyContextExpectedRowCount &&
    stats.destinationsMissingMonthlyContextCount === 0;

  return (
    <div className="space-y-10">
      <section className="flex items-start justify-between gap-6">
        <div>
          <Badge variant="secondary">Back-office</Badge>

          <h2 className="mt-4 font-display text-5xl font-semibold tracking-tight">
            Admin data minimal
          </h2>

          <p className="mt-3 max-w-2xl text-muted-foreground">
            Gestion des tags, destinations, avis et données éditoriales qui
            alimentent le moteur de recommandation CapEnvia.
          </p>
        </div>
      </section>

      <section className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
        <Card>
          <CardHeader>
            <CardTitle>Tags</CardTitle>
            <CardDescription>Référentiel de matching</CardDescription>

            <CardAction>
              <Button asChild variant="outline" size="sm">
                <Link href="/admin/tags">Voir</Link>
              </Button>
            </CardAction>
          </CardHeader>

          <CardContent>
            <p className="text-4xl font-bold">{stats.tagCount}</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Destinations</CardTitle>
            <CardDescription>Catalogue éditorial</CardDescription>

            <CardAction>
              <Button asChild variant="outline" size="sm">
                <Link href="/admin/destinations">Voir</Link>
              </Button>
            </CardAction>
          </CardHeader>

          <CardContent>
            <p className="text-4xl font-bold">{stats.destinationCount}</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Publiées</CardTitle>
            <CardDescription>Visibles côté produit</CardDescription>

            <CardAction>
              <Button asChild variant="outline" size="sm">
                <Link href="/admin/destinations">Voir</Link>
              </Button>
            </CardAction>
          </CardHeader>

          <CardContent>
            <p className="text-4xl font-bold">
              {stats.publishedDestinationCount}
            </p>
          </CardContent>
        </Card>

        <Card
          className={
            monthlyContextsAreComplete
              ? "border-emerald-300 bg-emerald-50/60"
              : "border-amber-300 bg-amber-50/60"
          }
        >
          <CardHeader>
            <CardTitle>Contextes mensuels</CardTitle>
            <CardDescription>
              {monthlyContextsAreComplete
                ? "Données saisonnières complètes"
                : "Action requise"}
            </CardDescription>

            <CardAction>
              <Button asChild variant="outline" size="sm">
                <Link href="/admin/context">Voir</Link>
              </Button>
            </CardAction>
          </CardHeader>

          <CardContent>
            <p className="text-4xl font-bold">
              {stats.monthlyContextRowCount}/{stats.monthlyContextExpectedRowCount}
            </p>

            <p className="mt-3 text-xs text-muted-foreground">
              {stats.destinationsWithCompleteMonthlyContextCount}/
              {stats.publishedDestinationCount} destinations complètes
            </p>

            {!monthlyContextsAreComplete && (
              <p className="mt-2 text-xs font-medium text-amber-800">
                {stats.destinationsMissingMonthlyContextCount} destination
                {stats.destinationsMissingMonthlyContextCount > 1 ? "s" : ""} à enrichir.
              </p>
            )}
          </CardContent>
        </Card>

        <Card
          className={
            stats.pendingReviewCount > 0
              ? "border-amber-300 bg-amber-50/60"
              : undefined
          }
        >
          <CardHeader>
            <CardTitle>Avis à modérer</CardTitle>
            <CardDescription>
              {stats.pendingReviewCount > 0
                ? "Action requise"
                : "Aucun avis en attente"}
            </CardDescription>

            <CardAction>
              <Button asChild variant="outline" size="sm">
                <Link href="/admin/reviews">Voir</Link>
              </Button>
            </CardAction>
          </CardHeader>

          <CardContent>
            <p className="text-4xl font-bold">{stats.pendingReviewCount}</p>

            <p className="mt-3 text-xs text-muted-foreground">
              {stats.approvedReviewCount} approuvé
              {stats.approvedReviewCount > 1 ? "s" : ""} ·{" "}
              {stats.rejectedReviewCount} rejeté
              {stats.rejectedReviewCount > 1 ? "s" : ""}
            </p>
          </CardContent>
        </Card>
      </section>
    </div>
  );
}
