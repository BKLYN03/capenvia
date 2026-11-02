"use client";

import Image from "next/image";
import { useMemo, useState } from "react";
import { ChevronLeft, ChevronRight, ImageIcon } from "lucide-react";
import type { PublicDestinationImage } from "@/lib/api/public";
import { cn } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

type DestinationImageCarouselProps = {
  destinationName: string;
  images: PublicDestinationImage[];
  tags: Array<{
    id: string;
    name: string;
  }>;
};

type DestinationImageFallbackProps = {
  destinationName: string;
  compact?: boolean;
};

function DestinationImageFallback({
  destinationName,
  compact = false,
}: DestinationImageFallbackProps) {
  if (compact) {
    return (
      <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-amber-100 via-emerald-100 to-cyan-100 text-black/45">
        <ImageIcon className="h-5 w-5" />
      </div>
    );
  }

  return (
    <div className="flex h-full flex-col justify-end bg-gradient-to-br from-amber-200 via-emerald-200 to-cyan-300 p-8">
      <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-black text-white">
        <ImageIcon className="h-5 w-5" />
      </div>

      <p className="mt-5 text-sm font-medium text-black/55">
        Aperçu bientôt disponible
      </p>

      <h3 className="mt-3 font-display text-5xl font-semibold tracking-tight text-black">
        {destinationName}
      </h3>

      <p className="mt-4 max-w-2xl text-sm leading-6 text-black/65">
        Cette image sera enrichie prochainement. Les informations pratiques
        restent disponibles pour vous aider à évaluer la destination.
      </p>
    </div>
  );
}

export function DestinationImageCarousel({
  destinationName,
  images,
  tags,
}: DestinationImageCarouselProps) {
  const sortedImages = useMemo(
    () => [...images].sort((first, second) => first.position - second.position),
    [images]
  );

  const [activeIndex, setActiveIndex] = useState(0);
  const [failedImageIds, setFailedImageIds] = useState<Set<string>>(
    () => new Set()
  );

  const activeImage = sortedImages[activeIndex] ?? null;
  const activeImageFailed = activeImage
    ? failedImageIds.has(activeImage.id)
    : false;

  function markImageAsFailed(imageId: string) {
    setFailedImageIds((current) => {
      const next = new Set(current);
      next.add(imageId);
      return next;
    });
  }

  function goToPrevious() {
    setActiveIndex((current) =>
      current === 0 ? sortedImages.length - 1 : current - 1
    );
  }

  function goToNext() {
    setActiveIndex((current) =>
      current === sortedImages.length - 1 ? 0 : current + 1
    );
  }

  if (!activeImage) {
    return (
      <div className="overflow-hidden rounded-[2rem] border border-white/70 bg-white/75 shadow-sm backdrop-blur-md">
        <div className="min-h-[360px]">
          <DestinationImageFallback destinationName={destinationName} />
        </div>

        {tags.length > 0 && (
          <div className="flex flex-wrap gap-2 p-5">
            {tags.map((tag) => (
              <Badge
                key={tag.id}
                variant="secondary"
                className="bg-white/70"
              >
                {tag.name}
              </Badge>
            ))}
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="overflow-hidden rounded-[1rem] bg-white/75 shadow-sm backdrop-blur-md">
      <div className="relative h-[420px] w-full overflow-hidden bg-muted">
        {activeImageFailed ? (
          <DestinationImageFallback destinationName={destinationName} />
        ) : (
          <Image
            src={activeImage.imageUrl}
            alt={activeImage.altText ?? `Vue de ${destinationName}`}
            fill
            sizes="(min-width: 1024px) 820px, 100vw"
            priority={activeIndex === 0}
            className="object-cover"
            onError={() => markImageAsFailed(activeImage.id)}
          />
        )}

        <div className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-4 bg-gradient-to-t from-black/65 via-black/20 to-transparent p-5 text-white">
          <div>
            <p className="text-xs text-white/70">
              Image {activeIndex + 1} / {sortedImages.length}
            </p>
          </div>

          {sortedImages.length > 1 && (
            <div className="flex items-center gap-2">
              <Button
                type="button"
                size="icon"
                variant="secondary"
                className="h-9 w-9 rounded-full"
                onClick={goToPrevious}
                aria-label="Image précédente"
              >
                <ChevronLeft className="h-4 w-4" />
              </Button>

              <Button
                type="button"
                size="icon"
                variant="secondary"
                className="h-9 w-9 rounded-full"
                onClick={goToNext}
                aria-label="Image suivante"
              >
                <ChevronRight className="h-4 w-4" />
              </Button>
            </div>
          )}
        </div>
      </div>

      {sortedImages.length > 1 && (
        <div className="grid grid-cols-5 gap-2 p-3">
          {sortedImages.map((image, index) => {
            const isActive = index === activeIndex;
            const hasFailed = failedImageIds.has(image.id);

            return (
              <button
                key={image.id}
                type="button"
                onClick={() => setActiveIndex(index)}
                className={cn(
                  "relative h-20 overflow-hidden rounded-xl border transition",
                  isActive
                    ? "border-black ring-2 ring-black/10"
                    : "border-transparent opacity-70 hover:opacity-100"
                )}
                aria-label={`Voir l’image ${index + 1}`}
              >
                {hasFailed ? (
                  <DestinationImageFallback
                    destinationName={destinationName}
                    compact
                  />
                ) : (
                  <Image
                    src={image.imageUrl}
                    alt={image.altText ?? `Miniature ${index + 1}`}
                    fill
                    sizes="160px"
                    className="object-cover"
                    onError={() => markImageAsFailed(image.id)}
                  />
                )}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
