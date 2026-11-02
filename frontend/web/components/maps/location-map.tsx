"use client";

import { useMemo, useState } from "react";
import styles from "./location-map.module.css";
import { DecisionMap } from "./decision-map";
import { isValidPosition, openStreetMapUrl } from "@/lib/maps/geometry";

export function LocationMap({
  latitude,
  longitude,
  name,
  lazy = true,
}: Readonly<{
  latitude: number;
  longitude: number;
  name: string;
  lazy?: boolean;
}>) {
  const [open, setOpen] = useState(false);
  const points = useMemo(
    () => [
      {
        id: "destination",
        lat: latitude,
        lng: longitude,
        label: name,
        markerLabel: "●",
        color: "#371847",
      },
    ],
    [latitude, longitude, name],
  );
  if (!isValidPosition(points[0]))
    return <p>La localisation précise n’est pas disponible.</p>;
  const external = openStreetMapUrl(points[0]);
  return (
    <div>
      {external && (
        <a
          className={styles.external}
          href={external}
          target="_blank"
          rel="noreferrer"
        >
          Ouvrir dans OpenStreetMap <span aria-hidden="true">↗</span>
          <span className={styles.srOnly}> — nouvel onglet</span>
        </a>
      )}
      {lazy ? (
        <details
          className={styles.details}
          onToggle={(event) => setOpen(event.currentTarget.open)}
        >
          <summary>
            Afficher la carte intégrée{" "}
            <span aria-hidden="true" className={styles.indicator}>
              +
            </span>
          </summary>
          {open && (
            <div style={{ marginTop: 12 }}>
              <DecisionMap points={points} label={`Carte de ${name}`} compact />
            </div>
          )}
        </details>
      ) : (
        <div style={{ marginTop: 12 }}>
          <DecisionMap points={points} label={`Carte de ${name}`} compact />
        </div>
      )}
    </div>
  );
}
