"use client";

import Image from "next/image";
import { ImageIcon } from "lucide-react";
import { useState } from "react";
import { cn } from "@/lib/utils";

type HighlightImageProps = {
  src: string | null;
  alt: string;
  title: string;
  className?: string;
};

export function HighlightImage({
  src,
  alt,
  title,
  className,
}: HighlightImageProps) {
  const [hasError, setHasError] = useState(false);

  if (!src || hasError) {
    return (
      <div
        className={cn(
          "flex h-52 flex-col justify-end overflow-hidden bg-gradient-to-br from-amber-100 via-emerald-100 to-cyan-100 p-5",
          className
        )}
      >
        <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-black text-white shadow-sm">
          <ImageIcon className="h-4 w-4" />
        </div>

        <p className="mt-4 text-xs font-medium uppercase tracking-[0.18em] text-black/45">
          Aperçu en préparation
        </p>

        <p className="mt-2 font-display text-2xl font-semibold text-black">
          {title}
        </p>

        <p className="mt-2 max-w-sm text-xs leading-5 text-black/60">
          Le média sera enrichi prochainement. Les informations ci-dessous
          restent disponibles pour vous projeter.
        </p>
      </div>
    );
  }

  return (
    <div className={cn("relative h-52 overflow-hidden bg-muted", className)}>
      <Image
        src={src}
        alt={alt}
        fill
        sizes="(min-width: 768px) 50vw, 100vw"
        className="object-cover transition duration-500 hover:scale-105"
        onError={() => setHasError(true)}
      />
    </div>
  );
}
