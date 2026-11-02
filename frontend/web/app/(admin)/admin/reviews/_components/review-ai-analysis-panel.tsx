"use client";

import { useState } from "react";
import { BrainCircuit, RefreshCw, Sparkles } from "lucide-react";
import {
  analyzeApprovedReviews,
  getReviewAIAnalysisStatus,
  type ReviewAIAnalysisBatchResult,
  type ReviewAIAnalysisStatus,
} from "@/lib/api/admin";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { toast } from "sonner";

function formatProvider(provider: string) {
  if (!provider) {
    return "Non configuré";
  }

  return provider;
}

function getProgress(status: ReviewAIAnalysisStatus | null) {
  if (!status || status.approvedReviews <= 0) {
    return 0;
  }

  return Math.round((status.analyzedReviews / status.approvedReviews) * 100);
}

function AnalysisStat({
  label,
  value,
}: {
  label: string;
  value: string | number;
}) {
  return (
    <div className="rounded-2xl border bg-white/70 p-4">
      <p className="text-xs font-medium text-muted-foreground">{label}</p>
      <p className="mt-2 text-2xl font-semibold tabular-nums">{value}</p>
    </div>
  );
}

export function ReviewAIAnalysisPanel() {
  const [status, setStatus] = useState<ReviewAIAnalysisStatus | null>(null);
  const [lastBatch, setLastBatch] =
    useState<ReviewAIAnalysisBatchResult | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function loadStatus() {
    setIsLoading(true);
    setError(null);

    try {
      const loadedStatus = await getReviewAIAnalysisStatus();
      setStatus(loadedStatus);
    } catch {
      setError("Impossible de charger le statut de l’analyse IA.");
    } finally {
      setIsLoading(false);
    }
  }

  async function handleAnalyze() {
    setIsAnalyzing(true);
    setError(null);

    try {
      const result = await analyzeApprovedReviews(10);
      setLastBatch(result);

      if (result.failedReviews > 0) {
        toast.warning("Analyse partielle des avis.", {
          description: result.stoppedReason || "Une erreur a arrêté le batch.",
          position: "top-center",
        });
      } else if (result.analyzedReviews > 0) {
        toast.success(`${result.analyzedReviews} avis analysé(s).`, {
          position: "top-center",
        });
      } else {
        toast.success("Aucun avis en attente d’analyse.", {
          position: "top-center",
        });
      }

      await loadStatus();
    } catch {
      toast.error("Impossible de lancer l’analyse IA.", {
        position: "top-center",
      });
    } finally {
      setIsAnalyzing(false);
    }
  }

  const progress = getProgress(status);

  return (
    <Card className="border-emerald-500/20 bg-emerald-500/8">
      <CardHeader>
        <div className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
          <div>
            <Badge
              variant="outline"
              className="mb-4 border-emerald-500/20 bg-white/70 text-emerald-950"
            >
              <Sparkles className="mr-1.5 h-3.5 w-3.5" />
              Analyse IA
            </Badge>

            <CardTitle className="flex items-center gap-2">
              <BrainCircuit className="h-5 w-5" />
              Analyse IA des avis
            </CardTitle>

            <CardDescription className="mt-2 max-w-2xl">
              Suivez la couverture des avis approuvés par Gemini et relancez un
              batch si de nouveaux avis restent à analyser.
            </CardDescription>
          </div>

          <div className="flex flex-wrap gap-2">
            <Button
              type="button"
              variant="outline"
              className="rounded-lg bg-white/70"
              onClick={() => loadStatus()}
              disabled={isLoading || isAnalyzing}
            >
              <RefreshCw className="mr-2 h-4 w-4" />
              {isLoading ? "Chargement..." : status ? "Actualiser" : "Charger le statut"}
            </Button>

            <Button
              type="button"
              className="rounded-lg"
              onClick={handleAnalyze}
              disabled={
                isLoading ||
                isAnalyzing ||
                !status?.enabled ||
                (status?.pendingAnalysisReviews ?? 0) <= 0
              }
            >
              {isAnalyzing ? "Analyse..." : "Analyser les avis en attente"}
            </Button>
          </div>
        </div>
      </CardHeader>

      <CardContent className="space-y-5">
        {error ? (
          <div className="rounded-xl border border-destructive/20 bg-destructive/10 p-4 text-sm text-destructive">
            {error}
          </div>
        ) : null}

        {status ? (
          <>
            <div className="grid gap-3 md:grid-cols-4">
              <AnalysisStat label="Avis approuvés" value={status.approvedReviews} />
              <AnalysisStat label="Analysés" value={status.analyzedReviews} />
              <AnalysisStat
                label="En attente"
                value={status.pendingAnalysisReviews}
              />
              <AnalysisStat label="Progression" value={`${progress}%`} />
            </div>

            <div className="overflow-hidden rounded-full bg-white/70">
              <div
                className="h-2 rounded-full bg-emerald-500"
                style={{ width: `${Math.max(0, Math.min(100, progress))}%` }}
              />
            </div>

            <div className="grid gap-3 text-sm md:grid-cols-4">
              <div className="rounded-xl border bg-white/70 p-3">
                <p className="text-xs text-muted-foreground">État</p>
                <p className="mt-1 font-medium">
                  {status.enabled ? "Activée" : "Désactivée"}
                </p>
              </div>

              <div className="rounded-xl border bg-white/70 p-3">
                <p className="text-xs text-muted-foreground">Provider</p>
                <p className="mt-1 font-medium">
                  {formatProvider(status.provider)}
                </p>
              </div>

              <div className="rounded-xl border bg-white/70 p-3">
                <p className="text-xs text-muted-foreground">Modèle</p>
                <p className="mt-1 font-medium">{status.modelName}</p>
              </div>

              <div className="rounded-xl border bg-white/70 p-3">
                <p className="text-xs text-muted-foreground">Prompt</p>
                <p className="mt-1 font-medium">{status.promptVersion}</p>
              </div>
            </div>

            {lastBatch ? (
              <div className="rounded-xl border bg-white/70 p-4 text-sm">
                <p className="font-medium">Dernier batch</p>

                <p className="mt-1 text-muted-foreground">
                  Statut : {lastBatch.status} · analysés :{" "}
                  {lastBatch.analyzedReviews} · ignorés :{" "}
                  {lastBatch.skippedReviews} · erreurs :{" "}
                  {lastBatch.failedReviews}
                  {lastBatch.stoppedReason
                    ? ` · raison : ${lastBatch.stoppedReason}`
                    : ""}
                </p>
              </div>
            ) : null}
          </>
        ) : (
          <div className="py-6 text-sm text-muted-foreground">
            {isLoading ? "Chargement du statut IA..." : "Statut IA non chargé."}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
