"use client";

import { useEffect, useId, useRef, useState } from "react";
import { eclaireur as shape, FLIGHT_CYCLE_SECONDS, FLIGHT_CYCLES } from "@/lib/brand/eclaireur";
import { createFlightController } from "@/lib/brand/flight-controller.mjs";

type Controller = ReturnType<typeof createFlightController>;

function Wing({ from, to, fill }: { from: string; to: string; fill: string }) {
  return (
    <path d={from} fill={fill}>
      <animate
        attributeName="d"
        values={`${from};${to};${from}`}
        keyTimes="0;0.5;1"
        dur={`${FLIGHT_CYCLE_SECONDS}s`}
        repeatCount={FLIGHT_CYCLES}
        calcMode="spline"
        keySplines="0.42 0 0.58 1;0.42 0 0.58 1"
      />
    </path>
  );
}

export function BrandFlight() {
  const id = useId();
  const maskId = `eclaireur-${id.replaceAll(":", "")}`;
  const svgRef = useRef<SVGSVGElement>(null);
  const controllerRef = useRef<Controller | null>(null);
  const [playing, setPlaying] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(true);

  useEffect(() => {
    const svg = svgRef.current;
    if (!svg) return;
    const preference = window.matchMedia("(prefers-reduced-motion: reduce)");
    const controller = createFlightController({
      svg,
      onPlayingChange: setPlaying,
      reducedMotion: () => preference.matches,
      isVisible: () => document.visibilityState === "visible",
    });
    controllerRef.current = controller;
    svg.pauseAnimations?.();
    const onPreferenceChange = () => {
      setReducedMotion(preference.matches);
      if (preference.matches) controller.stop();
    };
    const onVisibilityChange = () => {
      if (document.visibilityState !== "visible") controller.stop();
    };
    preference.addEventListener("change", onPreferenceChange);
    document.addEventListener("visibilitychange", onVisibilityChange);
    const frame = window.requestAnimationFrame(() => {
      onPreferenceChange();
      controller.play();
    });
    return () => {
      window.cancelAnimationFrame(frame);
      preference.removeEventListener("change", onPreferenceChange);
      document.removeEventListener("visibilitychange", onVisibilityChange);
      controller.dispose();
      controllerRef.current = null;
    };
  }, []);

  const label = reducedMotion
    ? "Animation désactivée selon votre préférence de réduction des mouvements"
    : playing ? "Arrêter le vol de l’Éclaireur" : "Revoir le vol de l’Éclaireur";

  return (
    <button
      type="button"
      className="capenvia-flight cursor-pointer rounded-2xl border-0 bg-transparent p-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring disabled:cursor-default"
      data-playing={playing && !reducedMotion}
      aria-label={label}
      title={label}
      disabled={reducedMotion}
      onClick={() =>
        playing
          ? controllerRef.current?.stop()
          : controllerRef.current?.play()
      }
    >
      <svg
        ref={svgRef}
        viewBox="0 0 120 120"
        aria-hidden="true"
        focusable="false"
      >
        <defs>
          <mask
            id={maskId}
            maskUnits="userSpaceOnUse"
            x="0"
            y="0"
            width="120"
            height="120"
          >
            <rect width="120" height="120" fill="white" />
            <path
              d={shape.CUT}
              fill="none"
              stroke="black"
              strokeWidth="3.5"
              strokeLinecap="round"
            />
          </mask>
        </defs>

        <g mask={`url(#${maskId})`}>
          <g className="capenvia-flight-static">
            <path d={shape.MASTER} fill="#371847" />
            <path d={shape.FUP} fill="#F06E69" />
            <path d={shape.CORAL} fill="#F06E69" />
            <path
              d={shape.UP
                .replace("57.6 44.3", "57 44")
                .replace("40.5 57.6", "40 57")}
              fill="#7843CF"
            />
            <path d={shape.BEAK} fill="#FFB76B" />
          </g>

          <g className="capenvia-flight-moving">
            <path d={shape.BODY} fill="#371847" />
            <Wing from={shape.FUP} to={shape.FDOWN} fill="#F06E69" />
            <Wing from={shape.CUP} to={shape.CDOWN} fill="#F06E69" />
            <Wing from={shape.UP} to={shape.DOWN} fill="#7843CF" />
            <path d={shape.BEAK} fill="#FFB76B" />
          </g>
        </g>
      </svg>
    </button>
  );
}
