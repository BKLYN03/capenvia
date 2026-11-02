"use client";

import Link from "next/link";
import { RecommendationPhoto } from "@/components/public/recommendation-photo";
import {
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
  useCallback,
  useSyncExternalStore,
  type ReactNode,
} from "react";
import { DecisionMap, type DecisionMapPoint } from "@/components/maps/decision-map";
import { mapStyleConfig } from "@/lib/maps/config";
import { distanceKm, isValidPosition } from "@/lib/maps/geometry";
import { formatDailyBudgetExcludingTransport } from "@/lib/format/budget";
import type { RecommendationResult } from "@/lib/api/public";
import { createRecommendationMapStore } from "@/lib/maps/recommendation-map-state";

type RecommendationMapProps = {
  results: RecommendationResult[];
  sessionId?: string;
};

type LatLng = {
  lat: number;
  lng: number;
};

type UserLocationState = {
  status: "idle" | "loading" | "granted" | "denied";
  position: LatLng | null;
  error: string | null;
};

type RecommendationToolsProps = RecommendationMapProps & {
  comparison: ReactNode;
};

export function RecommendationTools(
  props: RecommendationToolsProps,
) {
  return (
    <RecommendationToolsSession
      key={props.sessionId ?? ""}
      {...props}
    />
  );
}

function RecommendationToolsSession({
  results,
  sessionId,
  comparison,
}: RecommendationToolsProps) {
  const store = useMemo(
    () => createRecommendationMapStore(sessionId),
    [sessionId],
  );

  const mapState = useSyncExternalStore(
    store.subscribe,
    store.getSnapshot,
    store.getServerSnapshot,
  );

  const [comparisonOpen, setComparisonOpen] = useState(false);

  const active = mapState.open
    ? "map"
    : comparisonOpen
      ? "comparison"
      : null;

  const select = useCallback(
    (id: string) => store.update({ selectedId: id }),
    [store],
  );

  const id = useId();

  if (!results.length) return null;

  return (
    <section
      className="ce-map-tools"
      aria-label="Outils pour choisir votre destination"
    >
      <style>{MAP_STYLES}</style>

      <div className="ce-tools-bar">
        <div>
          <h2>Comparer ou situer vos favoris</h2>
          <p>Le détail utile, quand vous en avez besoin.</p>
        </div>

        <div className="ce-tools-buttons">
          {results.length > 1 && (
            <button
              type="button"
              id={`${id}-comparison-button`}
              aria-expanded={active === "comparison"}
              aria-controls={`${id}-comparison-panel`}
              onClick={() => {
                store.update({ open: false });
                setComparisonOpen(active !== "comparison");
              }}
            >
              Comparer les {Math.min(3, results.length)} pistes
            </button>
          )}

          <button
            type="button"
            id={`${id}-map-button`}
            aria-expanded={active === "map"}
            aria-controls={`${id}-map-panel`}
            onClick={() => {
              setComparisonOpen(false);
              store.update({ open: !mapState.open });
            }}
          >
            Voir la carte
          </button>
        </div>
      </div>

      {results.length > 1 && (
        <div
          id={`${id}-comparison-panel`}
          role="region"
          aria-labelledby={`${id}-comparison-button`}
          className="ce-tools-panel"
          hidden={active !== "comparison"}
        >
          {active === "comparison" ? comparison : null}
        </div>
      )}

      <div
        id={`${id}-map-panel`}
        role="region"
        aria-labelledby={`${id}-map-button`}
        className="ce-tools-panel"
        hidden={active !== "map"}
      >
        {active === "map" ? (
          <RecommendationMap
            results={results}
            sessionId={sessionId}
            selectedId={mapState.selectedId}
            onSelect={select}
          />
        ) : null}
      </div>
    </section>
  );
}

function scoreLabel(score: number) {
  if (score >= 90) return "Excellent match";
  if (score >= 80) return "Très bon match";
  if (score >= 65) return "Bon match";
  if (score >= 50) return "Match à explorer";
  return "Match fragile";
}

function formatBudget(result: RecommendationResult) {
  const profile = result.matchedBudgetProfile;

  return profile?.typicalDailyCost && profile.currencyCode
    ? formatDailyBudgetExcludingTransport(
        profile.typicalDailyCost,
        profile.currencyCode,
        profile.level,
      )
    : formatDailyBudgetExcludingTransport(
        result.averageDailyCost,
        result.currencyCode,
        result.budgetLevel,
      );
}

function hasCoordinates(result: RecommendationResult) {
  return (
    typeof result.latitude === "number" &&
    Number.isFinite(result.latitude) &&
    Math.abs(result.latitude) <= 90 &&
    typeof result.longitude === "number" &&
    Number.isFinite(result.longitude) &&
    Math.abs(result.longitude) <= 180
  );
}

function positionOf(result: RecommendationResult): LatLng {
  return {
    lat: result.latitude as number,
    lng: result.longitude as number,
  };
}

function destinationHref(
  result: RecommendationResult,
  sessionId?: string,
) {
  return `/destinations/${encodeURIComponent(result.slug)}${
    sessionId
      ? `?fromSession=${encodeURIComponent(sessionId)}`
      : ""
  }`;
}

export function RecommendationMap({
  results,
  sessionId,
  selectedId,
  onSelect: select,
}: Readonly<
  RecommendationMapProps & {
    selectedId: string | null;
    onSelect: (id: string) => void;
  }
>) {
  const mapConfigured = Boolean(mapStyleConfig(process.env.NEXT_PUBLIC_MAP_STYLE_URL));

  const topResults = useMemo(
    () => results.slice(0, 3),
    [results],
  );

  const mappable = useMemo(
    () => topResults.filter(hasCoordinates),
    [topResults],
  );

  const locationRequest = useRef(0);
  useEffect(() => () => { locationRequest.current += 1; }, []);

  const [location, setLocation] = useState<UserLocationState>({
    status: "idle",
    position: null,
    error: null,
  });

  const selected =
    mappable.find(
      (result) => result.destinationId === selectedId,
    ) ??
    mappable[0] ??
    null;

  const rankOf = (result: RecommendationResult) =>
    topResults.findIndex(item => item.destinationId === result.destinationId) + 1;

  const points = useMemo<DecisionMapPoint[]>(() => mappable.map(result => ({
    id: result.destinationId,
    ...positionOf(result),
    label: `${result.destinationName}, rang ${topResults.findIndex(item => item.destinationId === result.destinationId) + 1}, score ${result.score} sur 100`,
    markerLabel: String(topResults.findIndex(item => item.destinationId === result.destinationId) + 1),
    color: "#371847",
  })), [mappable, topResults]);

  function requestLocation() {
    const id = ++locationRequest.current;
    if (!window.isSecureContext || typeof navigator.geolocation?.getCurrentPosition !== "function") {
      setLocation({
        status: "denied",
        position: null,
        error:
          "La géolocalisation n’est pas disponible sur ce navigateur.",
      });

      return;
    }

    setLocation({
      status: "loading",
      position: null,
      error: null,
    });

    navigator.geolocation.getCurrentPosition(
      (value) => {
        if (id !== locationRequest.current) return;
        const position = { lat: value.coords.latitude, lng: value.coords.longitude };
        setLocation(isValidPosition(position) ? { status: "granted", position, error: null } : {
          status: "denied", position: null, error: "La position reçue n’est pas exploitable. Vous pouvez continuer sans localisation.",
        });
      },
      (error) => {
        if (id !== locationRequest.current) return;
        setLocation({ status: "denied", position: null, error: error.code === 1
          ? "Position non autorisée. La carte reste utilisable sans votre localisation."
          : "Position indisponible pour le moment. Vous pouvez continuer sans localisation." });
      },
      {
        enableHighAccuracy: false,
        timeout: 8000,
        maximumAge: 15 * 60 * 1000,
      },
    );
  }

  if (!results.length) return null;

  return (
    <section
      className="ce-map"
      aria-label="Carte des premières destinations"
    >
      <style>{MAP_STYLES}</style>

      <header className="ce-map-header">
        <div>
          <h3>Vos premières pistes sur la carte</h3>
          <p>
            Un repère géographique, pas un itinéraire de transport.
          </p>
        </div>

        {mapConfigured && mappable.length > 0 && (
          <div className="ce-map-actions"><button
            type="button"
            className="ce-map-button"
            disabled={location.status === "loading"}
            onClick={requestLocation}
          >
            {location.status === "loading"
              ? "Localisation…"
              : location.status === "granted"
                ? "Actualiser ma position"
                : "Utiliser ma position"}
          </button>
          {(location.status === "loading" || location.position) && <button type="button" className="ce-map-button" onClick={() => {
            locationRequest.current += 1;
            setLocation({ status: "idle", position: null, error: null });
          }}>{location.status === "loading" ? "Annuler" : "Retirer ma position"}</button>}
          </div>
        )}
      </header>

      {mapConfigured && mappable.length > 0 && (
        <p className="ce-map-privacy">
          Facultatif : votre position sert à cadrer la carte et à calculer
          ici les distances. Elle n’est pas envoyée à notre API. Le fournisseur
          du fond peut connaître la zone consultée. Vous pouvez retirer le repère.
        </p>
      )}

      {location.error && (
        <p className="ce-map-alert" role="status">
          {location.error}
        </p>
      )}

      <div className="ce-map-layout">
        <div className="ce-map-left">
          {!mappable.length ? (
            <MapFallback
              title="Coordonnées indisponibles"
              description="Les premières destinations n’ont pas encore de coordonnées exploitables. Leurs fiches restent accessibles."
            />
          ) : (
            <DecisionMap points={points} selectedId={selected?.destinationId ?? null}
              userPosition={location.position} connectFromUser zoom={12}
              onSelect={select} label="Carte des trois premières recommandations" />
          )}

          <p className="ce-map-note">
            Les numéros correspondent au classement des destinations.
            Les scores restent affichés dans la liste.
            Les distances sont approximatives, à vol d’oiseau.
            Elles ne donnent ni la durée du trajet, ni son prix.
          </p>

          {mappable.length > 0 &&
            mappable.length < topResults.length && (
              <p className="ce-map-note">
                {mappable.length} des {topResults.length} premières
                pistes peuvent être situées sur la carte ; les
                autres coordonnées ne sont pas disponibles.
              </p>
            )}
        </div>

        <aside
          className="ce-map-sidebar"
          aria-label="Destinations de la carte"
        >
          <div
            className="ce-map-options"
            aria-label="Choisir une destination"
          >
            {topResults.map((result, index) => !hasCoordinates(result) ? (
              <Link key={result.destinationId} className="ce-map-option" href={destinationHref(result, sessionId)}>
                <span className="ce-map-option-name"><span className="ce-map-rank">#{index + 1}</span>{result.destinationName}</span>
                <span>Sans coordonnées · Fiche →</span>
              </Link>
            ) : (
              <button
                key={result.destinationId}
                type="button"
                className="ce-map-option"
                aria-pressed={
                  selected?.destinationId === result.destinationId
                }
                disabled={!hasCoordinates(result)}
                onClick={() => select(result.destinationId)}
              >
                <span className="ce-map-option-name">
                  <span className="ce-map-rank">
                    #{index + 1}
                  </span>

                  {result.destinationName}
                </span>

                <span>
                  {hasCoordinates(result)
                    ? `${result.score}/100`
                    : "Sans coordonnées"}
                </span>
              </button>
            ))}
          </div>

          {selected && (
            <SelectedDestination
              result={selected}
              rank={rankOf(selected)}
              userPosition={location.position}
              sessionId={sessionId}
            />
          )}

          {!selected &&
            topResults.map((result) => (
              <Link
                className="ce-map-button"
                href={destinationHref(result, sessionId)}
                key={result.destinationId}
              >
                Explorer {result.destinationName} →
              </Link>
            ))}
        </aside>
      </div>
    </section>
  );
}

function SelectedDestination({
  result,
  rank,
  userPosition,
  sessionId,
}: {
  result: RecommendationResult;
  rank: number;
  userPosition: LatLng | null;
  sessionId?: string;
}) {
  const distance = userPosition
    ? new Intl.NumberFormat("fr-FR").format(
        distanceKm(userPosition, positionOf(result)),
      )
    : null;

  const audience = /^(solo|family|couple|friends)(-friendly)?$/i;

  const tags = result.matchedTags
    .filter((tag) => !audience.test(tag))
    .slice(0, 4);

  return (
    <article
      className="ce-map-selected"
      aria-label={`Destination sélectionnée : ${result.destinationName}`}
    >
      <RecommendationPhoto
        image={result.presentationImage}
        destinationName={result.destinationName}
        variant="map"
      />
      <div className="ce-map-selected-top">
        <span className="ce-map-rank">#{rank}</span>

        <span>
          <strong>{result.score}/100</strong> ·{" "}
          {scoreLabel(result.score)}
        </span>
      </div>

      <h4>{result.destinationName}</h4>

      <p className="ce-map-muted">
        {result.countryName ?? result.continent}
      </p>

      {/* {result.shortTagline && <p className="ce-map-summary">{result.shortTagline}</p>}
      <div className="ce-map-budget">
        <p>Budget sur place estimé</p>
        <strong>{formatBudget(result)}</strong>
      </div> */}

      {distance !== null && (
        <p className="ce-map-distance">
          Environ {distance} km depuis votre position, à vol
          d’oiseau.
        </p>
      )}

      {tags.length > 0 && (
        <div className="ce-map-tags">
          {tags.map((tag) => (
            <span key={tag}>{tag}</span>
          ))}
        </div>
      )}

      {result.reasons.length > 0 && <div className="ce-map-explanation"><strong>Ce qui vous correspond</strong><ul>{result.reasons.slice(0, 2).map((reason, index) => <li key={`${index}-${reason}`}>{reason}</li>)}</ul></div>}
      {/* {result.tradeoffs.length > 0 && <div className="ce-map-explanation ce-map-tradeoffs"><strong>À garder en tête</strong><ul>{result.tradeoffs.slice(0, 2).map((tradeoff, index) => <li key={`${index}-${tradeoff}`}>{tradeoff}</li>)}</ul></div>} */}
      <Link
        className="ce-map-button ce-map-primary"
        href={destinationHref(result, sessionId)}
      >
        Explorer la fiche →
      </Link>
    </article>
  );
}

function MapFallback({
  title,
  description,
}: {
  title: string;
  description: string;
}) {
  return (
    <div className="ce-map-fallback" role="status">
      <strong>{title}</strong>
      <p>{description}</p>
    </div>
  );
}

const MAP_STYLES = `
.ce-map-tools,.ce-map{
  font-size:16px;
  line-height:1.5;
  color:#371847;
  min-width:0;
}
.ce-map-tools *,.ce-map *{box-sizing:border-box}
.ce-map-tools h2,.ce-map h3,.ce-map h4,.ce-map p,.ce-map-tools p{margin:0}
.ce-map-tools{margin-top:24px}
.ce-tools-bar{
  display:flex;
  align-items:center;
  justify-content:space-between;
  gap:20px;
  padding:20px;
  border:1px solid #CDBFD4;
  border-radius:12px;
  background:#FFFDFC;
}
.ce-tools-bar h2{
  font-size:18px!important;
  line-height:1.4!important;
  font-weight:600!important;
  font-family:inherit!important;
}
.ce-tools-bar p{font-size:14px;color:#68576F;margin-top:4px}
.ce-tools-buttons{display:flex;flex-wrap:wrap;gap:8px;flex-shrink:0}
.ce-tools-buttons button,.ce-map-button{
  display:inline-flex;
  justify-content:center;
  align-items:center;
  min-height:44px;
  border:1px solid #927E9B;
  border-radius:8px;
  padding:10px 14px;
  background:#fff;
  color:#371847;
  font-family:inherit;
  font-size:14px;
  line-height:1.4;
  font-weight:600;
  cursor:pointer;
  text-decoration:none;
  text-align:center;
}
.ce-tools-buttons button{
  font-family:inherit;
  font-size:14px;
  line-height:1.4;
  font-weight:600;
}
.ce-tools-buttons button[aria-expanded=true],.ce-map-primary{
  background:#371847!important;
  color:#fff!important;
  border-color:#371847!important;
}
.ce-tools-buttons button:hover,.ce-map-button:hover{background:#F1E9F7}
.ce-map-primary:hover{background:#512364!important}
.ce-tools-panel{margin-top:16px;min-width:0}
.ce-map{
  background:#fff;
  border:1px solid #CDBFD4;
  border-radius:12px;
  padding:20px;
}
.ce-map-header{
  display:flex;
  align-items:flex-start;
  justify-content:space-between;
  gap:16px;
  margin-bottom:12px;
}
.ce-map-header h3{
  font-family:var(--font-playfair), Georgia, serif;
  font-size:26px;
  font-weight:600;
  line-height:1.2;
}
.ce-map-header p{font-size:14px;color:#68576F;margin-top:6px}
.ce-map-button{
  font-family:inherit;
  font-size:14px;
  line-height:1.4;
  font-weight:600;
  flex-shrink:0;
}
.ce-map-button:disabled{cursor:wait;opacity:.6}
.ce-map-privacy{
  font-size:14px;
  color:#68576F;
  margin-bottom:16px!important;
  max-width:760px;
}
.ce-map-alert{
  font-size:14px;
  background:#FFF4E6;
  color:#663916;
  padding:12px;
  border:1px solid #F4D4AB;
  border-radius:8px;
  margin-bottom:16px!important;
}
.ce-map-layout{
  display:grid;
  grid-template-columns:minmax(0,1.7fr) minmax(280px,1fr);
  gap:20px;
  align-items:start;
}
.ce-map-left,.ce-map-sidebar{min-width:0}
.ce-map-sidebar{display:grid;gap:16px}
.ce-map-actions{display:flex;flex-wrap:wrap;gap:8px}
.ce-map-explanation{font-size:14px;line-height:1.5}
.ce-map-explanation ul{margin:6px 0 0;padding-left:20px}
.ce-map-explanation li+li{margin-top:4px}
.ce-map-tradeoffs{padding:12px;background:#FFF4E6;border:1px solid #D8B790;border-radius:8px;color:#663916}
.ce-map-summary{font-size:14px;color:#68576F}
a.ce-map-option{text-decoration:none}
.ce-map-canvas{
  height:420px;
  width:100%;
  overflow:hidden;
  border:1px solid #CDBFD4;
  border-radius:8px;
}
.ce-map-note{font-size:14px;color:#68576F;margin-top:12px!important}
.ce-map-options{display:grid;gap:8px}
.ce-map-option{
  min-height:48px;
  display:flex;
  align-items:center;
  justify-content:space-between;
  gap:12px;
  padding:10px 12px;
  border:1px solid #CDBFD4;
  border-radius:8px;
  background:#fff;
  font:inherit;
  font-size:14px;
  color:#371847;
  text-align:left;
  cursor:pointer;
}
.ce-map-option-name{
  display:flex;
  align-items:center;
  gap:8px;
  min-width:0;
  overflow-wrap:anywhere;
}
.ce-map-option>span:last-child{flex-shrink:0;font-size:14px}
.ce-map-option[aria-pressed=true]{background:#F4EDF9;border-color:#784E90}
.ce-map-option:disabled{cursor:not-allowed;color:#68576F;background:#F8F6F9}
.ce-map-rank{
  display:inline-flex;
  align-items:center;
  justify-content:center;
  min-width:30px;
  min-height:26px;
  border:1px solid #CDBFD4;
  border-radius:999px;
  padding:2px 7px;
  font-size:14px;
  flex-shrink:0;
}
.ce-map-selected{
  padding:20px;
  border:1px solid #CDBFD4;
  border-radius:8px;
  display:grid;
  gap:12px;
}
.ce-map-selected-top{
  display:flex;
  align-items:center;
  justify-content:space-between;
  gap:10px;
  font-size:14px;
}
.ce-map-selected h4{
  font-family:var(--font-playfair), Georgia, serif;
  font-size:30px;
  font-weight:600;
  line-height:1.15;
  overflow-wrap:anywhere;
}
.ce-map-muted{color:#68576F;font-size:14px;margin-top:-8px!important}
.ce-map-budget{
  padding:12px;
  background:#F8F4FA;
  border-radius:8px;
  font-size:14px;
  display:grid;
  gap:4px;
}
.ce-map-budget p{color:#68576F}
.ce-map-budget strong{font-weight:500}
.ce-map-distance{font-size:14px}
.ce-map-tags{display:flex;flex-wrap:wrap;gap:6px}
.ce-map-tags span{
  background:#EEE4F9;
  border-radius:999px;
  font-size:14px;
  padding:3px 10px;
}
.ce-map-fallback,.ce-map-loading{
  min-height:320px;
  display:flex;
  flex-direction:column;
  align-items:flex-start;
  justify-content:center;
  gap:8px;
  border:1px dashed #B7A4C1;
  border-radius:8px;
  padding:24px;
  background:#FAF7FC;
}
.ce-map-fallback p,.ce-map-loading p{
  color:#68576F;
  max-width:520px;
  font-size:14px;
}
.ce-map-info{
  color:#371847;
  max-width:240px;
  display:grid;
  gap:8px;
  font:14px/1.5 Arial,sans-serif;
}
.ce-map-info>strong{font-size:18px}
.ce-map-info a{
  display:inline-flex;
  align-items:center;
  min-height:44px;
  font-weight:600;
  color:#371847;
  text-decoration:underline;
}
.ce-map-tools :is(button,a,[tabindex]):focus-visible,
.ce-map :is(button,a,[tabindex]):focus-visible{
  outline:3px solid #7843CF;
  outline-offset:3px;
}
@media(max-width:899px){
  .ce-tools-bar{align-items:flex-start;flex-direction:column}
  .ce-map-layout{grid-template-columns:1fr}
  .ce-map-canvas{height:360px}
  .ce-map-header{flex-direction:column}
}
@media(max-width:599px){
  .ce-map{padding:16px}
  .ce-tools-bar{padding:16px}
  .ce-tools-buttons{width:100%}
  .ce-tools-buttons button{flex:1}
  .ce-map-header h3{font-size:24px}
  .ce-map-canvas{height:320px}
  .ce-map-selected{padding:16px}
  .ce-map-selected-top{align-items:flex-start}
  .ce-map-selected-top>span:last-child{text-align:right}
  .ce-map-fallback,.ce-map-loading{min-height:240px;padding:20px}
  .ce-map-option{flex-wrap:wrap}
  .ce-map-header .ce-map-button{width:100%}
}
`;
