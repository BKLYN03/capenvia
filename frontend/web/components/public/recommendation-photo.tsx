"use client";

import Image from "next/image";
import { useState } from "react";
import type { RecommendationPresentationImage } from "@/lib/api/public";
import { safePhotoUrl } from "@/lib/recommendation-photo";

type Props = {
  image?: RecommendationPresentationImage | null;
  destinationName: string;
  variant?: "card" | "compact" | "map";
  eager?: boolean;
};

export function RecommendationPhoto(props: Props) {
  const src = safePhotoUrl(props.image?.imageUrl);
  if (!src || !props.image) return null;
  return <Photo key={`${props.destinationName}:${src}`} {...props}
    image={props.image} src={src} />;
}

function Photo({ image, destinationName, variant = "card", eager = false, src }:
  Props & { image: RecommendationPresentationImage; src: string }) {
  const [failed, setFailed] = useState(false);
  return (
    <figure style={{ margin: 0, minWidth: 0 }}>
      <div style={{ position: "relative", height: variant === "card" ? 200 : variant === "compact" ? 128 : 140,
        overflow: "hidden", borderRadius: variant === "map" ? 6 : 0,
        background: "#EEE4F9" }}>
        {failed ? (
          <div role="img" aria-label={`Photo indisponible pour ${destinationName}`}
            style={{ height: "100%", display: "grid", placeItems: "center", padding: 16,
              color: "#68576F", fontSize: 14, textAlign: "center" }}>
            Photo indisponible
          </div>
        ) : (
          <Image src={src} alt={image.altText?.trim() || `Vue de ${destinationName}`}
            fill sizes={variant === "map" ? "320px" : "(min-width: 1024px) 400px, 100vw"}
            loading={eager ? "eager" : "lazy"} fetchPriority={eager ? "high" : "auto"}
            style={{ objectFit: "cover" }} onError={() => setFailed(true)} />
        )}
      </div>
    </figure>
  );
}
