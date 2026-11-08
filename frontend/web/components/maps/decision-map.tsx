"use client";

import Image from "next/image";
import { useEffect, useMemo, useRef, useState } from "react";
import type { GeoJSONSource, Map as MapLibreMap, Marker } from "maplibre-gl";
import "maplibre-gl/dist/maplibre-gl.css";
import { mapStyleConfig } from "@/lib/maps/config";
import {
  geographicBounds,
  geodesicSegments,
  isValidPosition,
  mercatorLatitude,
  type MapPosition,
} from "@/lib/maps/geometry";
import styles from "./decision-map.module.css";

export type DecisionMapPoint = MapPosition & {
  id: string;
  label: string;
  markerLabel: string;
  color: string;
};

type Props = {
  points: DecisionMapPoint[];
  selectedId?: string | null;
  onSelect?: (id: string) => void;
  userPosition?: MapPosition | null;
  connectFromUser?: boolean;
  zoom?: number;
  label: string;
  compact?: boolean;
  fill?: boolean;
  showMarkerNumbers?: boolean;
};

function createMarkerGraphic(
  label: string,
  numbered: boolean,
  showMarkerNumbers: boolean,
) {
  const ns = "http://www.w3.org/2000/svg";
  const svg = document.createElementNS(ns, "svg");

  svg.setAttribute("viewBox", "0 0 44 56");
  svg.setAttribute("class", styles.markerGraphic);
  svg.setAttribute("aria-hidden", "true");
  svg.setAttribute("focusable", "false");

  const needle = document.createElementNS(ns, "path");

  needle.setAttribute("d", "M22 24.5V49");
  needle.setAttribute("class", styles.markerNeedle);
  svg.append(needle);

  const tip = document.createElementNS(ns, "path");

  tip.setAttribute("d", "m19.5 47.5 2.5 7.5 2.5-7.5Z");
  tip.setAttribute("class", styles.markerTip);
  svg.append(tip);

  const shape = document.createElementNS(ns, "circle");

  shape.setAttribute("cx", "22");
  shape.setAttribute("cy", "13");
  shape.setAttribute("r", "12");
  shape.setAttribute("class", styles.markerShape);
  svg.append(shape);

  const core = document.createElementNS(ns, "circle");

  core.setAttribute("cx", "22");
  core.setAttribute("cy", "13");
  core.setAttribute("r", "10.25");
  core.setAttribute("class", styles.markerCore);
  svg.append(core);

  const highlight = document.createElementNS(ns, "ellipse");

  highlight.setAttribute("cx", "18.5");
  highlight.setAttribute("cy", "8.5");
  highlight.setAttribute("rx", "3");
  highlight.setAttribute("ry", "1.5");
  highlight.setAttribute("transform", "rotate(-42 18.5 8.5)");
  highlight.setAttribute("class", styles.markerHighlight);
  svg.append(highlight);

  if (numbered && showMarkerNumbers) {
    const text = document.createElementNS(ns, "text");

    text.setAttribute("x", "22");
    text.setAttribute("y", "17");
    text.setAttribute("class", styles.markerLabel);
    text.textContent = label;
    svg.append(text);
  } else if (!numbered) {
    const dot = document.createElementNS(ns, "circle");

    dot.setAttribute("cx", "22");
    dot.setAttribute("cy", "13");
    dot.setAttribute("r", "2.5");
    dot.setAttribute("class", styles.markerDot);
    svg.append(dot);
  }

  return svg;
}

export function DecisionMap(props: Readonly<Props>) {
  const config = mapStyleConfig(process.env.NEXT_PUBLIC_MAP_STYLE_URL);
  const [attempt, setAttempt] = useState(0);
  const points = useMemo(
    () => props.points.filter(isValidPosition),
    [props.points],
  );
  if (!points.length)
    return (
      <Fallback
        title="Coordonnées indisponibles"
        description="Les informations de la destination restent accessibles sans carte."
          fill={props.fill}
      />
    );
  if (!config)
    return (
      <Fallback
        title="Carte non configurée"
        description="Le fond cartographique n’est pas encore disponible. Vous pouvez continuer à consulter les destinations et leurs fiches."
          fill={props.fill}
      />
    );
  return (
    <MapSession
      key={`${config.url}:${attempt}`}
      {...props}
      points={points}
      config={config}
      onRetry={() => setAttempt((value) => value + 1)}
    />
  );
}

function Fallback({
  title,
  description,
  fill = false,
}: {
  title: string;
  description: string;
  fill?: boolean;
}) {
  return (
    <div
      className={`${styles.fallback} ${fill ? styles.fill : ""}`}
      role="status"
    >
      <strong>{title}</strong>
      <p>{description}</p>
    </div>
  );
}

function MapSession({
  points,
  selectedId,
  onSelect,
  userPosition,
  connectFromUser = false,
  zoom = 11,
  label,
  compact = false,
  fill = false,
  showMarkerNumbers = true,
  config,
  onRetry,
}: Readonly<
  Props & {
    config: { url: string; mapTiler: boolean };
    onRetry: () => void;
  }
>) {
  const host = useRef<HTMLDivElement>(null);
  const mapRef = useRef<MapLibreMap | null>(null);
  const markers = useRef<Marker[]>([]);
  const selectedRef = useRef(selectedId);
  const [status, setStatus] = useState<"loading" | "ready" | "error">(
    "loading",
  );
  const [warning, setWarning] = useState(false);

  useEffect(() => {
    let stopped = false;
    let ready = false;
    let map: MapLibreMap | null = null;
    let observer: ResizeObserver | undefined;
    const dispose = () => {
      observer?.disconnect();
      if (map) {
        map.remove();
        map = null;
      }
      mapRef.current = null;
    };
    const fail = () => {
      if (stopped) return;
      stopped = true;
      window.clearTimeout(timer);
      dispose();
      setStatus("error");
    };
    const timer = window.setTimeout(fail, 12000);
    // No SDK execution on the server; no CDN script injected into the document.
    void import("maplibre-gl")
      .then((sdk) => {
        if (stopped || !host.current) return;

        try {
          sdk.setWorkerUrl(
            new URL(
              "maplibre-gl/dist/maplibre-gl-worker.mjs",
              import.meta.url,
            ).toString(),
          );

          map = new sdk.Map({
            container: host.current,
            style: config.url,
            center: [0, 20],
            zoom: 1,
            minZoom: 0,
            maxZoom: 16,
            maxPitch: 0,
            dragRotate: false,
            pitchWithRotate: false,
            cooperativeGestures: true,
            attributionControl: { compact: false },
            locale: {
              "NavigationControl.ZoomIn": "Zoomer",
              "NavigationControl.ZoomOut": "Dézoomer",
              "AttributionControl.ToggleAttribution":
                "Afficher les attributions",
              "CooperativeGesturesHandler.WindowsHelpText":
                "Utilisez Ctrl + défilement pour zoomer",
              "CooperativeGesturesHandler.MacHelpText":
                "Utilisez ⌘ + défilement pour zoomer",
              "CooperativeGesturesHandler.MobileHelpText":
                "Utilisez deux doigts pour déplacer la carte",
            },
          });
          mapRef.current = map;
          map.touchZoomRotate.disableRotation();
          map.addControl(
            new sdk.NavigationControl({ showCompass: false }),
            "top-right",
          );
          map.on("load", () => {
            if (stopped) return;
            window.clearTimeout(timer);
            ready = true;
            setStatus("ready");
          });
          map.on("error", () => {
            // Do not log provider URLs: they may include the public access key.
            if (!stopped) {
              if (!ready) fail();
              else setWarning(true);
            }
          });
          map.getCanvas().addEventListener("webglcontextlost", fail);
          if (typeof ResizeObserver !== "undefined") {
            observer = new ResizeObserver(() => {
              if (!stopped) map?.resize();
            });
            observer.observe(host.current);
          }
        } catch {
          fail();
        }
      })
      .catch(fail);
    return () => {
      stopped = true;
      window.clearTimeout(timer);
      dispose();
    };
  }, [config.url]);

  useEffect(() => {
    const map = mapRef.current;
    if (status !== "ready" || !map) return;
    let cancelled = false;
    void import("maplibre-gl")
      .then(({ Marker: MapMarker }) => {
        if (cancelled) return;
        const added: Marker[] = [];
        for (const point of points) {
          const button = document.createElement(onSelect ? "button" : "span");
          if (button instanceof HTMLButtonElement) button.type = "button";
          button.className = `${styles.marker} ${point.id === selectedRef.current ? styles.selected : ""}`;
          button.append(
            createMarkerGraphic(
              point.markerLabel,
              Boolean(onSelect),
              showMarkerNumbers,
            ),
          );
          button.title = point.label;
          button.setAttribute("aria-label", point.label);
          button.dataset.pointId = point.id;
          if (onSelect) {
            button.setAttribute(
              "aria-pressed",
              String(point.id === selectedRef.current),
            );
            button.addEventListener("click", (event) => {
              event.stopPropagation();
              onSelect(point.id);
            });
          } else button.setAttribute("role", "img");
          added.push(
            new MapMarker({ element: button, anchor: "bottom", offset: [0, 1] })
              .setLngLat([point.lng, mercatorLatitude(point.lat)])
              .addTo(map),
          );
        }
        if (userPosition && isValidPosition(userPosition)) {
          const element = document.createElement("div");
          element.className = styles.userMarker;
          element.setAttribute("role", "img");
          element.setAttribute("aria-label", "Votre position actuelle");
          element.title = "Votre position actuelle";
          added.push(
            new MapMarker({ element })
              .setLngLat([userPosition.lng, mercatorLatitude(userPosition.lat)])
              .addTo(map),
          );
        }
        markers.current = added;
      })
      .catch(() => {
        if (!cancelled) setWarning(true);
      });
    return () => {
      cancelled = true;
      markers.current.forEach((marker) => marker.remove());
      markers.current = [];
    };
  }, [points, onSelect, userPosition, status, showMarkerNumbers]);

  useEffect(() => {
    selectedRef.current = selectedId;
    markers.current.forEach((marker) => {
      const element = marker.getElement();
      if (!element.dataset.pointId) return;
      const selected = element.dataset.pointId === selectedId;
      element.classList.toggle(styles.selected, selected);
      if (element instanceof HTMLButtonElement)
        element.setAttribute("aria-pressed", String(selected));
    });
  }, [selectedId]);

  useEffect(() => {
    const map = mapRef.current;
    if (status !== "ready" || !map) return;
    const data = {
      type: "FeatureCollection" as const,
      features:
        connectFromUser && userPosition && isValidPosition(userPosition)
          ? points
              .map((point) => ({
                type: "Feature" as const,
                properties: { color: point.color },
                geometry: {
                  type: "MultiLineString" as const,
                  coordinates: geodesicSegments(userPosition, point),
                },
              }))
              .filter((feature) => feature.geometry.coordinates.length > 0)
          : [],
    };
    const source = map.getSource("capenvia-connections") as
      GeoJSONSource | undefined;
    if (source) source.setData(data);
    else {
      map.addSource("capenvia-connections", { type: "geojson", data });
      map.addLayer({
        id: "capenvia-connections",
        type: "line",
        source: "capenvia-connections",
        paint: {
          "line-color": ["get", "color"],
          "line-width": 2,
          "line-opacity": 0.65,
          "line-dasharray": [2, 2],
        },
      });
    }
  }, [points, userPosition, connectFromUser, status]);

  useEffect(() => {
    const map = mapRef.current;
    if (status !== "ready" || !map) return;
    const positions: MapPosition[] = [...points];
    if (userPosition && isValidPosition(userPosition))
      positions.push(userPosition);
    const bounds = geographicBounds(positions);
    if (bounds)
      map.fitBounds(bounds, {
        padding: compact ? 44 : 60,
        maxZoom: zoom,
        duration: 0,
      });
  }, [points, userPosition, compact, zoom, status]);

  function recenter() {
    const positions: MapPosition[] = [...points];
    if (userPosition && isValidPosition(userPosition))
      positions.push(userPosition);
    const bounds = geographicBounds(positions);
    if (bounds)
      mapRef.current?.fitBounds(bounds, {
        padding: compact ? 44 : 60,
        maxZoom: zoom,
        duration: 0,
      });
  }

  return (
    <div
      className={`${styles.wrapper} ${compact ? styles.compact : ""} ${fill ? styles.fill : ""}`}
    >
      <div className={styles.frame}>
        <div
          ref={host}
          className={styles.canvas}
          role="region"
          aria-label={label}
          aria-busy={status === "loading"}
          hidden={status === "error"}
        />
        {status === "loading" && (
          <div className={styles.overlay} role="status">
            <strong>Chargement de la carte…</strong>
            <p>Les destinations restent accessibles sans attendre.</p>
          </div>
        )}
        {status === "error" && (
          <div className={styles.overlay} role="status">
            <strong>La carte n’a pas pu être chargée</strong>
            <p>
              Le fond cartographique est indisponible ou ce navigateur ne permet
              pas son affichage. Les fiches restent accessibles.
            </p>
            <button type="button" onClick={onRetry}>
              Réessayer
            </button>
          </div>
        )}
        {status === "ready" && (
          <button type="button" className={styles.recenter} onClick={recenter}>
            Recentrer
          </button>
        )}
        {status === "ready" && config.mapTiler && (
          <a
            className={styles.provider}
            href="https://www.maptiler.com/"
            target="_blank"
            rel="noreferrer"
            aria-label="Fond cartographique MapTiler — nouvel onglet"
          >
            <Image
              src="https://api.maptiler.com/resources/logo.svg"
              width={86}
              height={24}
              alt="MapTiler"
              unoptimized
            />
          </a>
        )}
      </div>
      {warning && (
        <p className={styles.warning} role="status">
          Certains éléments du fond n’ont pas pu être chargés. Les informations
          de la sélection restent disponibles.
        </p>
      )}
    </div>
  );
}
