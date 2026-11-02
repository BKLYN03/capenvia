import type { PublicDestinationArrivalPoint } from "@/lib/api/public";
import { arrivalDateLabel, arrivalKindLabel, arrivalSourceUrl, visibleArrivalPoints } from "@/lib/format/arrival";

export function DestinationArrivalPoints({ points }: {
  points: readonly PublicDestinationArrivalPoint[] | null | undefined;
}) {
  const visible = visibleArrivalPoints(points);
  if (visible.length === 0) {
    return (
      <p className="dd-inline-note">
        Les points d’arrivée et l’accès à la destination ne sont pas encore documentés ici.
        Cela ne signifie pas qu’aucune liaison n’existe.
      </p>
    );
  }
  return (
    <div className="dd-arrival">
      <p className="dd-small dd-muted">
        Des repères pour préparer votre arrivée sur place, pas un trajet calculé depuis votre ville de départ.
      </p>
      <ul className="dd-arrival-list">
        {visible.map((point) => (
          <li key={point.id} className="dd-arrival-card">
            <p className="dd-small dd-muted">
              {arrivalKindLabel(point.kind)}{point.code ? ` · ${point.code}` : ""}
            </p>
            <h3>{point.name}</h3>
            <p>{point.accessNote?.trim() || "Consultez la source officielle pour préparer votre accès à la destination."}</p>
            <p className="dd-small">
              <a href={arrivalSourceUrl(point.sourceUrl)!} target="_blank" rel="noopener noreferrer">
                {point.sourceName} — source officielle <span aria-hidden="true">↗</span>
                <span className="dd-arrival-sr"> (nouvel onglet)</span>
              </a>
            </p>
            <p className="dd-small dd-muted">
              Source consultée le <time dateTime={point.verifiedOn}>{arrivalDateLabel(point.verifiedOn)}</time>.
            </p>
          </li>
        ))}
      </ul>
      <p className="dd-small dd-muted">
        Informations éditoriales, sans vérification en temps réel des dessertes, horaires ou tarifs.
        La présence d’un point d’arrivée ne confirme pas une liaison depuis votre origine.
        Vérifiez les conditions auprès des opérateurs avant de réserver.
        Le transport aller-retour reste exclu des budgets sur place affichés.
      </p>
      <style>{`
        .dd-arrival { display: grid; gap: 16px; }
        .dd-arrival-list { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr));
          align-items: start; gap: 16px; padding: 0; margin: 0; list-style: none; }
        .dd-arrival-card { display: grid; gap: 12px; min-width: 0; padding: 24px;
          border: 1px solid #e5d9ec; border-radius: 16px; background: #fff; overflow-wrap: anywhere; }
        .dd-arrival-card h3, .dd-arrival-card p { margin: 0; }
        .dd-arrival-card a { color: #381747; text-decoration: underline; text-underline-offset: 3px; }
        .dd-arrival-card a:focus-visible { outline: 2px solid #381747; outline-offset: 4px; }
        .dd-arrival-sr { position: absolute; width: 1px; height: 1px; padding: 0; margin: -1px;
          overflow: hidden; clip: rect(0, 0, 0, 0); white-space: nowrap; border: 0; }
        @media (max-width: 800px) { .dd-arrival-list { grid-template-columns: 1fr; } }
      `}</style>
    </div>
  );
}
