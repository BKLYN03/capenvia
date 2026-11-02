import type { RecommendationGeographicContext } from "@/lib/api/public";

const COUNTRIES: Record<string, string> = {
  FR: "France", BE: "Belgique", CH: "Suisse",
  CA: "Canada", US: "États-Unis", MA: "Maroc",
};

export function DepartureGeography({ context }: {
  context: RecommendationGeographicContext | null | undefined;
}) {
  // An older backend may not yet supply this additive field.
  if (!context) return null;
  const country = COUNTRIES[context.countryCode ?? ""];
  const selectedCity = context.originMode === "selected_city" && Boolean(context.cityName);
  const place = [context.cityName, context.regionName, country].filter(Boolean).join(", ");
  const distance = context.approximateDistanceKm;
  const hasDistance = typeof distance === "number" && Number.isFinite(distance) && distance >= 0;

  return (
    <div className="ce-small">
      <p className="ce-label">Origine et distance</p>
      <p>
        {selectedCity
          ? `Origine utilisée : ${place}.`
          : context.originMode === "legacy_country_reference"
            ? `Ancienne session : analyse à partir d’une référence du pays${country ? ` (${country})` : ""}, pas de la ville.`
            : context.originMode === "country_reference"
              ? `Analyse générale à partir du pays de départ${country ? ` (${country})` : ""}, sans origine urbaine précise.`
              : "Origine prévue non exploitable : analyse générale avec une référence par défaut."}
      </p>
      {selectedCity && (
        <p>
          {hasDistance
            ? distance === 0
              ? "Moins de 50 km à vol d’oiseau."
              : `Environ ${new Intl.NumberFormat("fr-FR").format(distance)} km à vol d’oiseau.`
            : "Distance non disponible pour cette destination."}
        </p>
      )}
      <p className="ce-muted">
        Repère géographique uniquement : ni itinéraire, ni durée de trajet.
        Vols, trains et correspondances non vérifiés. Transport aller-retour
        non inclus dans les budgets affichés.
      </p>
    </div>
  );
}
