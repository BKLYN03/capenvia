"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import {
  Check,
  ChevronRight,
  Clock,
  MessageSquareText,
  X,
} from "lucide-react";
import {
  getAdminReviews,
  moderateAdminReview,
  type AdminReview,
  type ReviewModerationStatus,
} from "@/lib/api/admin";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { toast } from "sonner";
import { ReviewAIAnalysisPanel } from "./_components/review-ai-analysis-panel";

type ReviewFilter = "all" | ReviewModerationStatus;

const FILTERS: Array<{
  value: ReviewFilter;
  label: string;
}> = [
  { value: "pending", label: "En attente" },
  { value: "approved", label: "Approuvés" },
  { value: "rejected", label: "Rejetés" },
  { value: "all", label: "Tous" },
];

export default function AdminReviewsPage() {
  const [reviews, setReviews] = useState<AdminReview[]>([]);
  const [filter, setFilter] = useState<ReviewFilter>("pending");
  const [isLoading, setIsLoading] = useState(false);
  const [moderatingId, setModeratingId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function loadReviews(nextFilter: ReviewFilter = filter) {
    setIsLoading(true);
    setError(null);

    try {
      const loadedReviews = await getAdminReviews(nextFilter);
      setReviews(loadedReviews);
    } catch {
      setError("Impossible de charger les avis.");
    } finally {
      setIsLoading(false);
    }
  }

  async function handleFilterChange(nextFilter: ReviewFilter) {
    setFilter(nextFilter);
    await loadReviews(nextFilter);
  }

  async function handleModerate(
    reviewId: string,
    moderationStatus: ReviewModerationStatus
  ) {
    setModeratingId(reviewId);

    try {
      const updatedReview = await moderateAdminReview(
        reviewId,
        moderationStatus
      );

      setReviews((currentReviews) =>
        currentReviews
          .map((review) => (review.id === reviewId ? updatedReview : review))
          .filter((review) =>
            filter === "all" ? true : review.moderationStatus === filter
          )
      );

      toast.success(
        moderationStatus === "approved" ? "Avis approuvé." : "Avis rejeté.",
        {
          position: "top-center",
        }
      );
    } catch {
      toast.error("Impossible de modérer cet avis.", {
        position: "top-center",
      });
    } finally {
      setModeratingId(null);
    }
  }

  const counters = useMemo(() => {
    return {
      pending: reviews.filter((review) => review.moderationStatus === "pending")
        .length,
      approved: reviews.filter(
        (review) => review.moderationStatus === "approved"
      ).length,
      rejected: reviews.filter(
        (review) => review.moderationStatus === "rejected"
      ).length,
      total: reviews.length,
    };
  }, [reviews]);

  return (
    <div className="space-y-10">
      <section className="flex flex-wrap items-start justify-between gap-6">
        <div>
          <Badge variant="secondary">Modération</Badge>

          <h2 className="mt-4 font-display text-5xl font-semibold tracking-tight">
            Avis voyageurs
          </h2>

          <p className="mt-3 max-w-2xl text-muted-foreground">
            Consultez les avis envoyés par les utilisateurs, puis approuvez ou
            rejetez ceux qui doivent apparaître publiquement.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <Button
            type="button"
            className="rounded-lg"
            onClick={() => loadReviews(filter)}
            disabled={isLoading}
          >
            {isLoading ? "Chargement..." : "Charger les avis"}
          </Button>

          <Button asChild variant="outline" className="rounded-lg">
            <Link href="/admin">
              Retour admin
              <ChevronRight className="ml-2 h-4 w-4" />
            </Link>
          </Button>
        </div>
      </section>

      <ReviewAIAnalysisPanel />

      <div className="flex flex-wrap gap-2">
        {FILTERS.map((item) => {
          const isActive = filter === item.value;

          return (
            <Button
              key={item.value}
              type="button"
              size="sm"
              variant={isActive ? "default" : "outline"}
              className="rounded-lg"
              onClick={() => handleFilterChange(item.value)}
            >
              {item.label}
            </Button>
          );
        })}
      </div>

      <section className="grid gap-4 md:grid-cols-4">
        <AdminReviewStat
          label="Chargés"
          value={counters.total}
          icon={<MessageSquareText className="h-4 w-4" />}
        />

        <AdminReviewStat
          label="En attente"
          value={counters.pending}
          icon={<Clock className="h-4 w-4" />}
        />

        <AdminReviewStat
          label="Approuvés"
          value={counters.approved}
          icon={<Check className="h-4 w-4" />}
        />

        <AdminReviewStat
          label="Rejetés"
          value={counters.rejected}
          icon={<X className="h-4 w-4" />}
        />
      </section>

      <Card>
        <CardHeader>
          <CardTitle>Liste des avis</CardTitle>
          <CardDescription>
            Filtre actuel : {FILTERS.find((item) => item.value === filter)?.label}
          </CardDescription>
        </CardHeader>

        <CardContent>
          {isLoading ? (
            <div className="py-10 text-sm text-muted-foreground">
              Chargement des avis...
            </div>
          ) : error ? (
            <div className="rounded-xl border border-destructive/20 bg-destructive/10 p-4 text-sm text-destructive">
              {error}
            </div>
          ) : reviews.length > 0 ? (
            <div className="space-y-3">
              {reviews.map((review) => (
                <article
                  key={review.id}
                  className="rounded-xl border bg-muted/20 p-4"
                >
                  <div className="flex flex-wrap items-start justify-between gap-4">
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="font-medium">
                          {review.destinationName}
                        </h3>

                        <ReviewStatusBadge status={review.moderationStatus} />
                      </div>

                      <p className="mt-1 text-xs text-muted-foreground">
                        {review.rating}/5 · {formatDate(review.createdAt)}
                      </p>
                    </div>

                    <Link
                      href={`/destinations/${review.destinationSlug}`}
                      className="text-xs font-medium text-muted-foreground transition hover:text-foreground"
                    >
                      Voir la destination
                    </Link>
                  </div>

                  {review.content ? (
                    <p className="mt-4 text-sm leading-6 text-muted-foreground">
                      {review.content}
                    </p>
                  ) : (
                    <p className="mt-4 text-sm italic text-muted-foreground">
                      Aucun commentaire.
                    </p>
                  )}

                  <div className="mt-5 flex flex-wrap justify-end gap-2">
                    <Button
                      type="button"
                      size="sm"
                      variant="outline"
                      className="rounded-lg"
                      disabled={
                        moderatingId === review.id ||
                        review.moderationStatus === "rejected"
                      }
                      onClick={() => handleModerate(review.id, "rejected")}
                    >
                      Rejeter
                    </Button>

                    <Button
                      type="button"
                      size="sm"
                      className="rounded-lg"
                      disabled={
                        moderatingId === review.id ||
                        review.moderationStatus === "approved"
                      }
                      onClick={() => handleModerate(review.id, "approved")}
                    >
                      Approuver
                    </Button>
                  </div>
                </article>
              ))}
            </div>
          ) : (
            <div className="rounded-xl border border-dashed p-8 text-center text-sm text-muted-foreground">
              Aucun avis trouvé pour ce filtre.
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

type AdminReviewStatProps = {
  label: string;
  value: number;
  icon: React.ReactNode;
};

function AdminReviewStat({ label, value, icon }: AdminReviewStatProps) {
  return (
    <Card>
      <CardHeader className="pb-2">
        <CardDescription className="flex items-center gap-2">
          {icon}
          {label}
        </CardDescription>
      </CardHeader>

      <CardContent>
        <p className="text-4xl font-bold">{value}</p>
      </CardContent>
    </Card>
  );
}

function ReviewStatusBadge({ status }: { status: string }) {
  const labelByStatus: Record<string, string> = {
    pending: "En attente",
    approved: "Approuvé",
    rejected: "Rejeté",
  };

  const classNameByStatus: Record<string, string> = {
    pending: "bg-amber-500/10 text-amber-700",
    approved: "bg-emerald-500/10 text-emerald-700",
    rejected: "bg-red-500/10 text-red-700",
  };

  return (
    <span
      className={`rounded-full px-2.5 py-1 text-[11px] font-medium ${
        classNameByStatus[status] ?? "bg-muted text-muted-foreground"
      }`}
    >
      {labelByStatus[status] ?? status}
    </span>
  );
}

function formatDate(value: string) {
  return new Intl.DateTimeFormat("fr-FR", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(new Date(value));
}
