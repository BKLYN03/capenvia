"use client";

import Image from "next/image";
import { useMemo, useState } from "react";
import { ImageIcon } from "lucide-react";
import Autoplay from "embla-carousel-autoplay";
import type { PublicDestinationImage } from "@/lib/api/public";
import { Badge } from "@/components/ui/badge";
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
} from "@/components/ui/carousel";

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
};

function DestinationImageFallback({
  destinationName,
}: DestinationImageFallbackProps) {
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
  const autoplayPlugin = useMemo(
    () =>
      Autoplay({
        delay: 3500,
        stopOnInteraction: false,
        stopOnMouseEnter: false,
        stopOnFocusIn: false,
      }),
    []
  );
  const carouselPlugins = useMemo(
    () => (sortedImages.length > 1 ? [autoplayPlugin] : []),
    [autoplayPlugin, sortedImages.length]
  );

  const [failedImageIds, setFailedImageIds] = useState<Set<string>>(
    () => new Set()
  );

  function markImageAsFailed(imageId: string) {
    setFailedImageIds((current) => {
      const next = new Set(current);
      next.add(imageId);
      return next;
    });
  }

  return (
    <div className="overflow-hidden rounded-[1rem] bg-white/75 shadow-sm backdrop-blur-md">
      <Carousel
        key={destinationName}
        opts={{ loop: sortedImages.length > 1 }}
        plugins={carouselPlugins}
      >
        <CarouselContent className="ml-0">
          {sortedImages.length === 0 ? (
            <CarouselItem
              className="relative h-full min-h-[420px] pl-0"
            >
              <DestinationImageFallback destinationName={destinationName} />
            </CarouselItem>
          ) : (
            sortedImages.map((image, index) => (
              <CarouselItem
                key={image.id}
                className="relative h-full min-h-[420px] pl-0"
              >
                <div className="relative h-full w-full overflow-hidden bg-muted">
                  {failedImageIds.has(image.id) ? (
                    <DestinationImageFallback destinationName={destinationName} />
                  ) : (
                    <Image
                      src={image.imageUrl}
                      alt={image.altText ?? `Vue de ${destinationName}`}
                      fill
                      sizes="(min-width: 1024px) 820px, 100vw"
                      priority={index === 0}
                      className="object-cover"
                      onError={() => markImageAsFailed(image.id)}
                    />
                  )}

                  <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/65 via-black/20 to-transparent p-5 text-white">
                    <p className="text-xs text-white/70">
                      Image {index + 1} / {sortedImages.length}
                    </p>
                  </div>
                </div>
              </CarouselItem>
            ))
          )}
        </CarouselContent>

        <CarouselPrevious
          variant="secondary"
          className="left-4 border-0 bg-white/90 shadow-md hover:bg-white"
          aria-label="Image précédente"
        />
        <CarouselNext
          variant="secondary"
          className="right-4 border-0 bg-white/90 shadow-md hover:bg-white"
          aria-label="Image suivante"
        />
      </Carousel>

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
