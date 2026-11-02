"use client";

import { useState } from "react";
import { useRouter, usePathname, useSearchParams } from "next/navigation";
import { Plus, Star } from "lucide-react";
import { toast } from "sonner";
import { createDestinationReview } from "@/lib/api/public";
import { getAuthToken } from "@/lib/auth/session";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";

type DestinationReviewFormProps = {
  slug: string;
  destinationName: string;
};

export function DestinationReviewForm({
  slug,
  destinationName,
}: DestinationReviewFormProps) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const [open, setOpen] = useState(false);
  const [rating, setRating] = useState(5);
  const [content, setContent] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const token = getAuthToken();

    if (!token) {
      const queryString = searchParams.toString();
      const nextUrl = queryString ? `${pathname}?${queryString}` : pathname;

      router.push(`/login?next=${encodeURIComponent(nextUrl)}`);
      return;
    }

    setIsSubmitting(true);

    try {
      await createDestinationReview(
        slug,
        {
          rating,
          content: content.trim() || null,
        },
        token
      );

      setOpen(false);
      setContent("");
      setRating(5);

      toast.success("Votre commentaire a été envoyé pour modération.", {
        position: "top-center",
      });

      router.refresh();
    } catch (error) {
      const message =
        error instanceof Error
          ? normalizeReviewError(error.message)
          : "Impossible d’envoyer votre commentaire.";

      toast.error(message, {
        position: "top-center",
      });
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <div className="group relative inline-flex">
        <DialogTrigger asChild>
          <Button
            type="button"
            variant="outline"
            size="sm"
            className="rounded-full bg-white/70"
          >
            <Plus className="mr-2 h-4 w-4" />
            Ajouter un avis
          </Button>
        </DialogTrigger>
      </div>

      <DialogContent className="rounded-xl sm:max-w-xl p-5">
        <DialogHeader>
          <DialogTitle className="font-display text-3xl">
            Laisser un avis sur {destinationName}
          </DialogTitle>

          <DialogDescription>
            Votre commentaire sera publié après modération.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="mt-4 space-y-5">
          <div className="space-y-2">
            <p className="text-sm font-medium">Note</p>

            <div className="flex items-center gap-1">
              {[1, 2, 3, 4, 5].map((value) => {
                const isActive = value <= rating;

                return (
                  <button
                    key={value}
                    type="button"
                    onClick={() => setRating(value)}
                    className="rounded-md p-1 transition hover:scale-105"
                    aria-label={`${value}/5`}
                  >
                    <Star
                      className={cn(
                        "h-7 w-7",
                        isActive
                          ? "fill-amber-400 text-amber-400"
                          : "text-muted-foreground/40"
                      )}
                    />
                  </button>
                );
              })}

              <span className="ml-2 text-sm text-muted-foreground">
                {rating}/5
              </span>
            </div>
          </div>

          <label className="block space-y-2">
            <span className="text-sm font-medium">Commentaire</span>

            <textarea
              value={content}
              onChange={(event) => setContent(event.target.value)}
              rows={5}
              maxLength={1200}
              placeholder="Ce que vous avez aimé, ce qu’il faut savoir, vos conseils..."
              className="w-full resize-none rounded-lg border border-black/10 bg-white/80 mt-2 p-3 text-sm outline-none transition placeholder:text-muted-foreground focus:border-black/30"
            />

            <span className="block text-right text-xs text-muted-foreground">
              {content.length}/1200
            </span>
          </label>

          <div className="flex justify-end gap-2">
            <Button
              type="button"
              variant="outline"
              className="rounded-lg"
              onClick={() => setOpen(false)}
              disabled={isSubmitting}
            >
              Annuler
            </Button>

            <Button
              type="submit"
              className="rounded-lg"
              disabled={isSubmitting}
            >
              {isSubmitting ? "Envoi..." : "Envoyer mon avis"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}

function normalizeReviewError(message: string) {
  if (message.toLowerCase().includes("already reviewed")) {
    return "Vous avez déjà laissé un avis sur cette destination.";
  }

  return "Impossible d’envoyer votre commentaire pour le moment.";
}
