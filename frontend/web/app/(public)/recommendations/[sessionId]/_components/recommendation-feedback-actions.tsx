"use client";

import { useEffect, useState } from "react";
import {
  createFeedback,
  deleteMyFeedbackForDestination,
  getMyFeedbacks,
  type FeedbackType,
} from "@/lib/api/public";
import { getAuthToken } from "@/lib/auth/session";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";

type RecommendationFeedbackActionsProps = {
  destinationId: string;
  sessionId: string;
};

const FEEDBACK_ACTIONS: Array<{
  type: FeedbackType;
  label: string;
}> = [
  { type: "liked", label: "J’aime" },
  { type: "too_expensive", label: "Trop cher" },
  { type: "not_my_style", label: "Pas mon style" },
  { type: "too_touristic", label: "Trop touristique" },
  { type: "bad_period", label: "Mauvaise période" },
];

export function RecommendationFeedbackActions({
  destinationId,
  sessionId,
}: RecommendationFeedbackActionsProps) {
  const [selectedType, setSelectedType] = useState<FeedbackType | null>(null);
  const [isLoadingInitialFeedback, setIsLoadingInitialFeedback] =
    useState(true);
  const [isSubmitting, setIsSubmitting] = useState<FeedbackType | null>(null);

  useEffect(() => {
    async function loadInitialFeedback() {
      const token = getAuthToken();

      if (!token) {
        setIsLoadingInitialFeedback(false);
        return;
      }

      try {
        const feedbacks = await getMyFeedbacks(token);

        const existingFeedback = feedbacks.find(
          (feedback) => feedback.destinationId === destinationId
        );

        if (existingFeedback) {
          setSelectedType(existingFeedback.feedbackType);
        }
      } catch {
        // On ne bloque pas l'affichage si l'état initial du feedback échoue.
      } finally {
        setIsLoadingInitialFeedback(false);
      }
    }

    loadInitialFeedback();
  }, [destinationId]);

  async function handleFeedback(feedbackType: FeedbackType) {
    setIsSubmitting(feedbackType);

    try {
      const token = getAuthToken();

      if (selectedType === feedbackType) {
        if (!token) {
          toast.error("Vous devez être connecté pour retirer ce retour.", { position: "top-center" });
          return;
        }

        await deleteMyFeedbackForDestination(destinationId, token);

        setSelectedType(null);
        toast.success("Votre retour a été retiré.", { position: "top-center" });
        return;
      }

      await createFeedback(
        {
          destinationId,
          sessionId,
          feedbackType,
        },
        token ?? undefined
      );

      setSelectedType(feedbackType);
      toast.success("Merci, votre retour est pris en compte.", { position: "top-center" });
    } catch {
      toast.error("Impossible d’enregistrer votre retour.", { position: "top-center" });
    } finally {
      setIsSubmitting(null);
    }
  }

  return (
    <div className="flex flex-col gap-4">
      <p className="text-xs font-medium text-muted-foreground">
        Cette suggestion vous parle ?
      </p>

      <div className="flex flex-wrap gap-2">
        {FEEDBACK_ACTIONS.map((action) => {
          const isSelected = selectedType === action.type;
          const isLoading = isSubmitting === action.type;

          return (
            <Button
              key={action.type}
              type="button"
              size="sm"
              variant={isSelected ? "default" : "outline"}
              disabled={isSubmitting !== null || isLoadingInitialFeedback}
              onClick={() => handleFeedback(action.type)}
              className={cn(
                "h-8 rounded-full px-3 text-xs",
                !isSelected && "bg-white/70"
              )}
            >
              {isLoading ? "..." : isSelected ? `${action.label} ✓` : action.label}
            </Button>
          );
        })}
      </div>

      {/* {selectedType && (
        <p className="text-xs text-emerald-700">
          Votre retour est pris en compte.
        </p>
      )} */}

      {/* {error && <p className="text-xs text-destructive">{error}</p>} */}
    </div>
  );
}
