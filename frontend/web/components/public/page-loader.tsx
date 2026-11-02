"use client";

import Lottie from "lottie-react";
import travelLoader from "@/public/lottie/titulo.json";

type PageLoaderProps = {
  label?: string;
};

export function PageLoader({ label = "Chargement..." }: PageLoaderProps) {
  return (
    <div className="flex min-h-[calc(100vh-5rem)] items-center justify-center px-6">
      <div className="flex flex-col items-center text-center">
        <div className="h-40 w-40 md:h-48 md:w-48">
          <Lottie animationData={travelLoader} loop autoplay />
        </div>

        <p className="mt-4 text-sm font-medium text-muted-foreground">
          {label}
        </p>
      </div>
    </div>
  );
}
