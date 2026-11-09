"use client";

import { useCallback, useId, useMemo, useState } from "react";
import {
  DecisionMap,
  type DecisionMapPoint,
} from "@/components/maps/decision-map";
import type { PublicDestinationHighlight } from "@/lib/api/public";
import { isValidPosition, openStreetMapUrl } from "@/lib/maps/geometry";
import styles from "./destination-highlights.module.css";
import { DestinationContentSource } from "./destination-content-source";

type Highlight = PublicDestinationHighlight;

type Props = {
  highlights: Highlight[];
  destinationName: string;
};

function isLocated(
  highlight: Highlight,
): highlight is Highlight & { latitude: number; longitude: number } {
  return (
    typeof highlight.latitude === "number" &&
    typeof highlight.longitude === "number" &&
    isValidPosition({ lat: highlight.latitude, lng: highlight.longitude })
  );
}

function HighlightCard({
  highlight,
  number,
}: {
  highlight: Highlight;
  number: number;
}) {
  const tags = [...new Set(
    (highlight.bestForTags ?? "")
      .split(",")
      .map((tag) => tag.trim())
      .filter(Boolean),
  )].slice(0, 4);

  const mapUrl = isLocated(highlight)
    ? openStreetMapUrl(
        { lat: highlight.latitude, lng: highlight.longitude },
        15,
      )
    : null;

  const note = highlight.locationNote?.trim() ||
    (!mapUrl
      ? "Localisation non renseignée : ce lieu reste consultable sans repère."
      : null);

  return (
    <article className="dd-highlight">
      <div className="dd-highlight-top">
        <span className="dd-highlight-number">
          {String(number).padStart(2, "0")}
        </span>
        {highlight.type && (
          <span className="dd-small dd-muted">{highlight.type}</span>
        )}
      </div>

      <h3>{highlight.name}</h3>

      {highlight.shortDescription && (
        <p className="dd-muted dd-highlight-description">{highlight.shortDescription}</p>
      )}

      {tags.length > 0 && (
        <div className="dd-tags dd-highlight-tags">
          {tags.map((tag) => (
            <span className="dd-tag" key={tag}>{tag}</span>
          ))}
        </div>
      )}

      {(highlight.visitDuration || highlight.costLevel) && (
        <dl className="dd-highlight-meta">
          {highlight.visitDuration && (
            <div><dt>Durée</dt><dd>{highlight.visitDuration}</dd></div>
          )}
          {highlight.costLevel && (
            <div><dt>Coût</dt><dd>{highlight.costLevel}</dd></div>
          )}
        </dl>
      )}

      {note && <p className={`${styles.note} dd-highlight-note`}>{note}</p>}

      <DestinationContentSource
        sourceName={highlight.sourceName}
        sourceUrl={highlight.sourceUrl}
        verifiedOn={highlight.verifiedOn}
      />

      {mapUrl && (
        <a
          className={`${styles.link} dd-highlight-link`}
          href={mapUrl}
          target="_blank"
          rel="noreferrer"
        >
          Voir le repère dans OpenStreetMap{" "}
          <span aria-hidden="true">↗</span>
          <span className={styles.srOnly}> — nouvel onglet</span>
        </a>
      )}
    </article>
  );
}

export function DestinationHighlights({
  highlights,
  destinationName,
}: Readonly<Props>) {
  const [open, setOpen] = useState(false);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const panelId = useId();
  const detailId = useId();

  const ordered = useMemo(
    () => [...highlights].sort((a, b) => a.position - b.position),
    [highlights],
  );

  const points = useMemo<DecisionMapPoint[]>(
    () => ordered.flatMap((highlight, index) =>
      isLocated(highlight) ? [{
        id: highlight.id,
        lat: highlight.latitude,
        lng: highlight.longitude,
        label: `${index + 1}. ${highlight.name}`,
        markerLabel: String(index + 1),
        color: "#371847",
      }] : [],
    ),
    [ordered],
  );

  const selected =
    ordered.find((highlight) => highlight.id === selectedId) ??
    ordered.find(isLocated) ??
    ordered[0];

  const select = useCallback((id: string) => setSelectedId(id), []);
  const showMap = open && points.length > 0;

  if (!ordered.length) {
    return (
      <div className="dd-empty">
        <strong>Les repères locaux sont en cours de préparation.</strong>
        <p>
          Nous enrichissons cette fiche avec des lieux et des expériences
          pour vous aider à imaginer votre séjour.
        </p>
      </div>
    );
  }

  return (
    <div className={styles.root}>
      <div className={styles.toolbar}>
        <p className={styles.count}>
          {points.length}{" "}
          {points.length === 1 ? "lieu situé" : "lieux situés"}{" "}
          sur {ordered.length}
          {points.length < ordered.length && " · Tous restent consultables"}
        </p>

        {points.length > 0 && (
          <button
            className={styles.toggle}
            type="button"
            aria-expanded={showMap}
            aria-controls={panelId}
            onClick={() => setOpen((value) => !value)}
          >
            {showMap ? "Masquer la carte" : "Voir les lieux sur la carte"}
          </button>
        )}
      </div>

      <div id={panelId} hidden={!showMap}>
        {showMap && (
          <div className={styles.layout}>
            <div className={styles.mapColumn}>
              <DecisionMap
                points={points}
                selectedId={selected?.id}
                onSelect={select}
                label={`Lieux à découvrir à ${destinationName}`}
                zoom={13}
                fill
                showMarkerNumbers={false}
              />

              <p className={styles.legend}>
                Les numéros renvoient aux lieux présentés, pas à un classement.
                Repères indicatifs : ni entrées garanties ni itinéraires.
              </p>
            </div>

            <div className={styles.side}>
              <ol
                className={styles.list}
                aria-label="Choisir un lieu à découvrir"
              >
                {ordered.map((highlight, index) => (
                  <li key={highlight.id}>
                    <button
                      type="button"
                      className={styles.choice}
                      aria-pressed={highlight.id === selected?.id}
                      aria-controls={detailId}
                      onClick={() => select(highlight.id)}
                    >
                      <span className={styles.number} aria-hidden="true">
                        {index + 1}
                      </span>
                      <span className={styles.name}>{highlight.name}</span>
                      {!isLocated(highlight) && (
                        <span className={styles.unlocated}>Sans repère</span>
                      )}
                    </button>
                  </li>
                ))}
              </ol>

              <div id={detailId} aria-live="polite" aria-atomic="true">
                {selected && (
                  <HighlightCard
                    highlight={selected}
                    number={
                      ordered.findIndex(
                        (highlight) => highlight.id === selected.id,
                      ) + 1
                    }
                  />
                )}
              </div>
            </div>
          </div>
        )}
      </div>

      {!showMap && (
        <div className="dd-highlights-grid">
          {ordered.map((highlight, index) => (
            <HighlightCard
              key={highlight.id}
              highlight={highlight}
              number={index + 1}
            />
          ))}
        </div>
      )}
    </div>
  );
}
