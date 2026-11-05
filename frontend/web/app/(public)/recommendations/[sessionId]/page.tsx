import type { ReactNode } from "react";
import { TransportSearchDialog } from "@/components/public/transport-search-dialog";
import { readTransportDeparture, type TransportDeparture } from "@/lib/transport-search";
import { DepartureGeography } from "./_components/departure-geography";
import { classifyRecommendationReasons } from "@/lib/format/recommendation-reasons";
import { presentRecommendationDuration } from "@/lib/format/recommendation-duration";
import { formatDepartureLabel } from "@/lib/format/departure";
import Link from "next/link";
import { RecommendationPhoto } from "@/components/public/recommendation-photo";
import { notFound } from "next/navigation";
import { formatDailyBudgetExcludingTransport } from "@/lib/format/budget";
import {
  getRecommendationSession,
  getTripIntent,
  type RecommendationResponse,
  type RecommendationResult,
  type TripIntentResponse,
} from "@/lib/api/public";
import { SaveDestinationButton } from "@/components/public/save-destination-button";
import { PersonalizedProfileBanner } from "./_components/personalized-profile-banner";
import { RecommendationTools } from "./_components/recommendation-map";
import { RecommendationFeedbackActions } from "./_components/recommendation-feedback-actions";
import { RecommendationDetailsDialog } from "./_components/recommendation-details-dialog";

type PageProps = {
  params: Promise<{ sessionId: string }>;
};

const AUDIENCE_LABELS: Record<string, string> = {
  solo: "Adapté au voyage solo",
  "solo-friendly": "Adapté au voyage solo",
  family: "Adapté aux familles",
  "family-friendly": "Adapté aux familles",
  couple: "Adapté aux couples",
  "couple-friendly": "Adapté aux couples",
  friends: "Adapté aux voyages entre amis",
  "friends-friendly": "Adapté aux voyages entre amis",
};

const CONTINENTS: Record<string, string> = {
  Europe: "Europe",
  Asia: "Asie",
  Africa: "Afrique",
  "North America": "Amérique du Nord",
  "South America": "Amérique du Sud",
  Oceania: "Océanie",
};

const PERIODS: Record<string, string> = {
  flexible: "Période flexible",
  spring: "Printemps",
  summer: "Été",
  autumn: "Automne",
  fall: "Automne",
  winter: "Hiver",
  january: "Janvier",
  february: "Février",
  march: "Mars",
  april: "Avril",
  may: "Mai",
  june: "Juin",
  july: "Juillet",
  august: "Août",
  september: "Septembre",
  october: "Octobre",
  november: "Novembre",
  december: "Décembre",
};

function formatRecommendationBudget(result: RecommendationResult) {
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

function getScoreLabel(score: number) {
  if (score >= 90) return "Excellent match";
  if (score >= 80) return "Très bon match";
  if (score >= 65) return "Bon match";
  if (score >= 50) return "Match à explorer";
  return "Match fragile";
}

function formatSafety(value: string | null) {
  const labels: Record<string, string> = {
    low: "À préparer avec soin",
    medium: "Rassurant",
    high: "Très rassurant",
  };

  return labels[value ?? ""] ?? value ?? "À préciser";
}

function getTradeoffs(result: RecommendationResult) {
  const unique = [
    ...new Set(
      (result.tradeoffs ?? [])
        .map((text) => text.trim())
        .filter(Boolean),
    ),
  ];

  // Prioriser les avertissements du moteur, sans recalculer l'abordabilité.
  return [
    ...unique.filter((text) => /budget/i.test(text)),
    ...unique.filter((text) => !/budget/i.test(text)),
  ];
}

function getKeyReasons(result: RecommendationResult) {
  const excluded = [
    "peu ou pas d’avis",
    "peu ou pas d'avis",
    "premiers avis",
    "plusieurs avis",
    "données destination",
    "les retours disponibles",
    "présente dans votre shortlist",
    "alignée avec les destinations que vous avez sauvegardées",
  ];

  return result.reasons
    .filter(
      (reason) =>
        !excluded.some((text) => reason.toLowerCase().includes(text)),
    )
    .slice(0, 5);
}

function getSearchContext(
  recommendations: RecommendationResponse,
  intent: TripIntentResponse | null,
) {
  const context = recommendations.searchContext;

  const saved = (context?.preferredContinents ?? [])
    .map((value) => value.trim())
    .filter(Boolean);

  const preferredContinents = saved.length
    ? saved
    : (intent?.preferredContinents ?? []).filter(Boolean);

  return {
    preferredContinents,
    eligibleCount: context?.eligibleDestinationCount ?? null,
    publishedCount: context?.publishedDestinationCount ?? null,
  };
}

function destinationHref(
  result: RecommendationResult,
  sessionId: string,
) {
  return `/destinations/${result.slug}?fromSession=${encodeURIComponent(sessionId)}`;
}

function MatchedTags({
  tags,
  all = false,
}: {
  tags: string[];
  all?: boolean;
}) {
  const desires = tags.filter(
    (tag) => !AUDIENCE_LABELS[tag.toLowerCase()],
  );

  const visible = all ? desires : desires.slice(0, 3);

  const audiences = all
    ? [
        ...new Set(
          tags
            .map((tag) => AUDIENCE_LABELS[tag.toLowerCase()])
            .filter(Boolean),
        ),
      ]
    : [];

  if (!visible.length && !audiences.length) {
    return (
      <p className="ce-muted ce-small">
        Aucune envie précise retrouvée dans les tags.
      </p>
    );
  }

  return (
    <div className="ce-tags">
      {visible.map((tag) => (
        <span className="ce-tag" key={tag}>
          {tag}
        </span>
      ))}

      {audiences.map((tag) => (
        <span className="ce-tag ce-tag-outline" key={tag}>
          {tag}
        </span>
      ))}

      {!all && desires.length > visible.length && (
        <span className="ce-tag ce-tag-outline">
          +{desires.length - visible.length}
        </span>
      )}
    </div>
  );
}

function TradeoffNotice({
  result,
}: {
  result: RecommendationResult;
}) {
  const tradeoffs = getTradeoffs(result).slice(0, 2);

  if (!tradeoffs.length) return null;

  return (
    <aside
      className="ce-warning"
      aria-label={`Points à vérifier pour ${result.destinationName}`}
    >
      <p>À garder en tête</p>

      <ul>
        {tradeoffs.map((text) => (
          <li key={text}>{text}</li>
        ))}
      </ul>
    </aside>
  );
}

function ScoreBreakdown({
  result,
}: {
  result: RecommendationResult;
}) {
  const breakdown = result.scoreBreakdown;

  const items = [
    {
      label: "Correspondance avec vos envies",
      value: breakdown.tagAffinity,
      max: 60,
      always: true,
    },
    {
      label: "Période et contexte de voyage",
      value: breakdown.contextFit,
      max: 25,
      always: true,
    },
    {
      label: "Fiabilité des informations",
      value: breakdown.dataConfidence,
      max: 15,
      always: true,
    },
    {
      label: "Signaux d’avis vérifiés",
      value: breakdown.evidenceScore,
      max: 100,
      always: false,
    },
    {
      label: "Ajustement lié au profil",
      value: breakdown.profileFit,
      max: null,
      always: false,
    },
    {
      label: "Ajustement lié à vos retours",
      value: breakdown.feedbackFit,
      max: null,
      always: false,
    },
    {
      label: "Signal de vos sauvegardes",
      value: breakdown.wishlistFit,
      max: 8,
      always: false,
    },
  ].filter((item) => item.always || (item.value ?? 0) !== 0);

  return (
    <section>
      <h4 className="ce-label">Les indicateurs du moteur</h4>

      <dl className="ce-metrics">
        {items.map((item) => (
          <div key={item.label}>
            <dt>{item.label}</dt>

            <dd>
              {item.max !== null
                ? `${Math.max(0, item.value ?? 0)}/${item.max}`
                : `${(item.value ?? 0) > 0 ? "+" : ""}${item.value ?? 0}`}
            </dd>
          </div>
        ))}
      </dl>

      <p className="ce-small ce-muted">
        Le score global sert à comparer cette sélection. Ce n’est pas une
        probabilité de satisfaction.
      </p>
    </section>
  );
}

function TravelerSignals({
  result,
}: {
  result: RecommendationResult;
}) {
  const signals = result.travelerSignals;
  const count = signals?.analyzedReviewCount ?? 0;

  if (!signals || count <= 0) return null;

  const items = [
    { label: "Ambiance", value: signals.vibeScore },
    { label: "Prix perçu", value: signals.priceScore },
    { label: "Propreté", value: signals.cleanlinessScore },
  ];

  return (
    <section>
      <h4 className="ce-label">Retours voyageurs</h4>

      <p className="ce-small ce-muted">
        {count} avis analysé{count > 1 ? "s" : ""} · signal d’avis :{" "}
        {result.scoreBreakdown.evidenceScore}/100
      </p>

      <dl className="ce-metrics">
        {items.map(({ label, value }) => (
          <div key={label}>
            <dt>{label}</dt>

            <dd>
              {value !== null && Number.isFinite(value)
                ? `${Math.round(value)}/100`
                : "Non disponible"}
            </dd>
          </div>
        ))}
      </dl>
    </section>
  );
}

function ResultDetails({
  result,
  sessionId,
}: {
  result: RecommendationResult;
  sessionId: string;
}) {
  const reasons = getKeyReasons(result);
  const orderedReasons = [...new Set([
    ...reasons,
    ...result.reasons.filter((reason) => !reasons.includes(reason)),
  ])];
  const accessibility = result.accessibilitySummary;
  const tradeoffs = [...new Set([
    ...getTradeoffs(result),
    ...(accessibility?.tradeoffs ?? []),
  ])].filter((text) => text.trim().length > 0);
  const { favorableReasons, warnings } = classifyRecommendationReasons(orderedReasons, tradeoffs);

  return (
    <RecommendationDetailsDialog
      destinationName={result.destinationName}
      countryName={result.countryName ?? result.continent ?? "Destination"}
      score={result.score}
      scoreLabel={getScoreLabel(result.score)}
      destinationHref={destinationHref(result, sessionId)}
    >
      <div className="ce-match-columns">
        <section className="ce-match-panel">
          <h3 className="ce-label">Ce qui vous correspond</h3>
          <MatchedTags tags={result.matchedTags} all />
          {favorableReasons.length > 0 ? (
            <ul className="ce-reasons">
              {favorableReasons.map((reason, index) => (
                <li key={`${reason}-${index}`}>{reason}</li>
              ))}
            </ul>
          ) : (
            <p className="ce-small ce-muted">
              Aucun facteur favorable supplémentaire renseigné pour cette sélection.
            </p>
          )}
        </section>

        <section className="ce-match-panel ce-match-reserves">
          <h3 className="ce-label">Les points à anticiper</h3>
          {warnings.length > 0 ? (
            <ul className="ce-reasons">
              {warnings.map((text) => <li key={text}>{text}</li>)}
            </ul>
          ) : (
            <p className="ce-small">
              Aucune réserve signalée dans les données de cette sélection.
              Vérifiez les conditions de voyage avant de réserver.
            </p>
          )}
        </section>
      </div>

      <section className="ce-match-panel ce-match-context">
        <h3 className="ce-label">Votre départ et l’accessibilité</h3>
        <p className="ce-small">Sérénité : {formatSafety(result.safetyLevel)}</p>
        {accessibility ? (
          <>
            <p><strong>{accessibility.label}</strong></p>
            <p className="ce-small ce-muted">{accessibility.description}</p>
            <DepartureGeography context={accessibility.geographicContext} />
          </>
        ) : (
          <p className="ce-small ce-muted">
            Accessibilité à vérifier avant de réserver.
          </p>
        )}
      </section>

      <div className="ce-match-panel ce-match-columns ce-match-indicators">
        <ScoreBreakdown result={result} />
        <TravelerSignals result={result} />
      </div>

      <section className="ce-match-panel ce-embedded-actions">
        <RecommendationFeedbackActions
          destinationId={result.destinationId}
          sessionId={sessionId}
        />
      </section>
    </RecommendationDetailsDialog>
  );
}

function ResultCard({
  result,
  rank,
  sessionId,
  departure,
  compact = false,
}: {
  result: RecommendationResult;
  rank: number;
  sessionId: string;
  compact?: boolean;
  departure: TransportDeparture;
}) {
  return (
    <article
      className={`ce-result-card${rank === 1 ? " ce-result-first" : ""}${compact ? " ce-result-compact" : ""}`}
      aria-labelledby={`destination-${result.destinationId}`}
    >
      <div className="ce-card-photo">
        <RecommendationPhoto
          image={result.presentationImage}
          destinationName={result.destinationName}
          variant={compact ? "compact" : "card"}
          eager={rank === 1}
        />
      </div>
      <div className="ce-card-main">
        <div className="ce-card-top">
          <span
            className={`ce-rank${rank === 1 ? " ce-rank-first" : ""}`}
          >
            {rank === 1 ? "1 · En tête" : `#${rank}`}
          </span>

          <div className="ce-score">
            <strong>
              {result.score}
              <span>/100</span>
            </strong>

            <span>{getScoreLabel(result.score)}</span>
          </div>
        </div>

        <header>
          <h3 id={`destination-${result.destinationId}`}>
            {result.destinationName}
          </h3>

          <p className="ce-muted">
            {result.countryName ?? result.continent ?? "Destination"}
          </p>
        </header>

        {result.shortTagline && (
          <p className="ce-tagline ce-muted">
            {result.shortTagline}
          </p>
        )}

        <div className="ce-budget">
          <p className="ce-small ce-muted">
            Budget sur place estimé
          </p>

          <p>{formatRecommendationBudget(result)}</p>
        </div>

        <div className="ce-card-desires">
          <p className="ce-label ce-small">Envies retrouvées</p>
          <MatchedTags tags={result.matchedTags} />
        </div>

        <div className="ce-card-tradeoffs"><TradeoffNotice result={result} /></div>
      </div>

      <div className="ce-card-bottom">
        <Link
          className={`ce-button ce-view${rank === 1 ? " ce-button-primary" : ""}`}
          href={destinationHref(result, sessionId)}
        >
          Explorer {result.destinationName}
          <span aria-hidden="true">→</span>
        </Link>

        {!compact && (
          <div className="ce-save ce-embedded-actions">
            <SaveDestinationButton
              destinationId={result.destinationId}
              destinationName={result.destinationName}
            />
          </div>
        )}

        <TransportSearchDialog
          destination={{ id: result.destinationId, name: result.destinationName, countryName: result.countryName }}
          initialDeparture={departure}
        />
        <ResultDetails result={result} sessionId={sessionId} />
      </div>
    </article>
  );
}

function DestinationComparison({
  results,
  sessionId,
}: {
  results: RecommendationResult[];
  sessionId: string;
}) {
  const rows: {
    label: string;
    render: (result: RecommendationResult) => ReactNode;
  }[] = [
    {
      label: "Score de match",
      render: (result) => (
        <>
          <strong>{result.score}/100</strong>
          <p className="ce-small ce-muted">
            {getScoreLabel(result.score)}
          </p>
        </>
      ),
    },
    {
      label: "Budget sur place",
      render: formatRecommendationBudget,
    },
    {
      label: "Sérénité",
      render: (result) => formatSafety(result.safetyLevel),
    },
    {
      label: "Accessibilité",
      render: (result) => (
        <>
          <strong>
            {result.accessibilitySummary?.label ?? "À vérifier"}
          </strong>

          <p className="ce-small ce-muted">
            {result.accessibilitySummary?.description}
          </p>
        </>
      ),
    },
    {
      label: "Fiabilité des informations",
      render: (result) =>
        `${result.scoreBreakdown.dataConfidence}/15`,
    },
    {
      label: "Envies retrouvées",
      render: (result) => (
        <MatchedTags tags={result.matchedTags} all />
      ),
    },
    {
      label: "À garder en tête",
      render: (result) =>
        getTradeoffs(result).length ? (
          <ul className="ce-reasons ce-small">
            {getTradeoffs(result)
              .slice(0, 2)
              .map((text) => (
                <li key={text}>{text}</li>
              ))}
          </ul>
        ) : (
          "Aucun point signalé par le moteur."
        ),
    },
    {
      label: "En savoir plus",
      render: (result) => (
        <Link
          className="ce-button"
          href={destinationHref(result, sessionId)}
        >
          Voir la fiche
          <span className="ce-sr-only">
            {" "}
            de {result.destinationName}
          </span>
        </Link>
      ),
    },
  ];

  return (
    <div className="ce-comparison">
      <h3>Comparer les premières pistes</h3>

      <p className="ce-muted ce-small">
        Sur mobile, faites défiler le tableau horizontalement.
      </p>

      <div
        className="ce-table-scroll"
        role="region"
        aria-label="Comparaison des destinations, tableau défilant"
        tabIndex={0}
      >
        <table>
          <caption className="ce-sr-only">
            Scores, budgets et points à vérifier pour les premières
            destinations
          </caption>

          <thead>
            <tr>
              <th scope="col">Critère</th>

              {results.map((result, index) => (
                <th scope="col" key={result.destinationId}>
                  <span className="ce-small ce-muted">
                    #{index + 1}
                  </span>

                  <p>{result.destinationName}</p>

                  <span className="ce-small ce-muted">
                    {result.countryName}
                  </span>
                </th>
              ))}
            </tr>
          </thead>

          <tbody>
            {rows.map((row) => (
              <tr key={row.label}>
                <th scope="row">{row.label}</th>

                {results.map((result) => (
                  <td key={result.destinationId}>
                    {row.render(result)}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export async function generateMetadata({ params }: PageProps) {
  const { sessionId } = await params;

  return {
    title: "Vos idées de voyage | CapEnvia",
    description: `Vos recommandations de voyage pour la session ${sessionId}.`,
  };
}

export default async function RecommendationsPage({
  params,
}: PageProps) {
  const { sessionId } = await params;

  let recommendations: RecommendationResponse;

  try {
    recommendations = await getRecommendationSession(sessionId);
  } catch {
    notFound();
  }

  let tripIntent: TripIntentResponse | null = null;

  try {
    tripIntent = await getTripIntent(recommendations.tripIntentId);
  } catch {
    // Les résultats restent consultables.
  }

  const transportDeparture = readTransportDeparture(tripIntent);
  const results = recommendations.results.map(presentRecommendationDuration);
  const topResults = results.slice(0, 3);
  const alternatives = results.slice(3);
  const context = getSearchContext(recommendations, tripIntent);

  const editHref = `/trip-intent?intentId=${encodeURIComponent(
    tripIntent?.id ?? recommendations.tripIntentId,
  )}`;

  const personalized = results.some((result) =>
    result.reasons.some((reason) =>
      [
        "Tient compte de vos continents préférés",
        "Alignée avec votre profil budget",
        "Cohérente avec votre sensibilité à la sécurité",
      ].includes(reason),
    ),
  );

  const travelerLabels: Record<string, string> = {
    solo: "En solo",
    couple: "En couple",
    family: "En famille",
    friends: "Entre amis",
  };

  const budgetLabels: Record<string, string> = {
    low: "Budget doux",
    medium: "Budget modéré",
    high: "Budget confort",
    premium: "Budget premium",
  };

  const countryLabels: Record<string, string> = {
    FR: "France",
    BE: "Belgique",
    CH: "Suisse",
    CA: "Canada",
    US: "États-Unis",
    MA: "Maroc",
  };

  const traveler =
    travelerLabels[tripIntent?.travelerType ?? ""];

  const budget =
    budgetLabels[tripIntent?.budgetLevel ?? ""];

  const period = tripIntent?.preferredPeriod;
  const departureCode = tripIntent?.departureCountryCode;

  const departure = formatDepartureLabel(
    tripIntent?.departureCity,
    departureCode,
    countryLabels[departureCode ?? ""] ?? departureCode,
  );

  const summary = [
    traveler,
    budget,
    tripIntent?.durationDays
      ? `${tripIntent.durationDays} jours`
      : null,
    period
      ? PERIODS[period.toLowerCase()] ?? period
      : "Période flexible",
    departure ? `Départ : ${departure}` : null,
  ].filter(Boolean);

  return (
    <main className="ce-results">
      <style>{RESULTS_STYLES}</style>

      <div className="ce-results-inner">
        <Link className="ce-back" href={editHref}>
          ← Modifier mes préférences
        </Link>

        <header className="ce-intro">
          <p className="ce-eyebrow">
            {results.length
              ? "Vos idées sont prêtes"
              : "Votre recherche"}
          </p>

          <h1>
            {results.length
              ? "Vos prochaines escapades."
              : "Élargissons les possibilités."}
          </h1>

          <p className="ce-intro-text ce-muted">
            {results.length
              ? "Des destinations classées selon votre recherche, avec les points forts et les réserves pour choisir plus sereinement."
              : "Aucune destination n’est ressortie pour cette recherche. Vos préférences sont conservées."}
          </p>

          {tripIntent && (
            <p className="ce-trip-summary">
              {summary.join(" · ")}
            </p>
          )}

          {tripIntent && tripIntent.selectedTags.length > 0 && (
            <div className="ce-tags">
              {tripIntent.selectedTags
                .filter(
                  (tag) =>
                    !AUDIENCE_LABELS[tag.name.toLowerCase()],
                )
                .map((tag) => (
                  <span className="ce-tag" key={tag.id}>
                    {tag.name}
                  </span>
                ))}
            </div>
          )}
        </header>

        <aside
          className="ce-scope"
          aria-label="Périmètre de la recherche"
        >
          <p>
            <strong>
              {context.preferredContinents.length
                ? `Zones choisies : ${context.preferredContinents
                    .map((value) => CONTINENTS[value] ?? value)
                    .join(", ")}`
                : "Toutes les régions comparées"}
            </strong>

            {context.eligibleCount !== null && (
              <>
                {" "}
                · {context.eligibleCount} destination
                {context.eligibleCount > 1 ? "s" : ""} dans le
                périmètre
                {context.publishedCount !== null
                  ? ` sur ${context.publishedCount} publiées`
                  : ""}
              </>
            )}
          </p>

          <p className="ce-muted ce-small">
            {results.length === 0
              ? "Aucune piste proposée pour cette recherche."
              : `${results.length} piste${results.length === 1 ? "" : "s"} proposée${results.length === 1 ? "" : "s"} pour cette recherche.`}
            {" "}Le périmètre décrit les zones recherchées ; les
            résultats forment une sélection.
          </p>

          {context.preferredContinents.length > 0 && (
            <p className="ce-muted ce-small">
              Le classement respecte ces zones. Modifiez vos
              préférences pour chercher plus largement.
            </p>
          )}
        </aside>

        {results.length === 0 ? (
          <section className="ce-empty">
            <h2>Aucun résultat pour le moment</h2>

            <p className="ce-muted">
              Essayez moins de zones imposées ou assouplissez
              quelques envies, puis relancez votre sélection.
            </p>

            <div className="ce-empty-actions">
              <Link
                className="ce-button ce-button-primary"
                href={editHref}
              >
                Ajuster ma recherche
              </Link>

              <Link className="ce-button" href="/destinations">
                Explorer les destinations
              </Link>
            </div>
          </section>
        ) : (
          <>
            <section aria-labelledby="ce-shortlist-title">
              <div className="ce-section-heading">
                <h2 id="ce-shortlist-title">
                  {topResults.length === 1
                    ? "Une première piste à explorer"
                    : `${topResults.length} pistes à regarder en premier`}
                </h2>

                <p className="ce-small ce-muted">
                  Score comparatif sur 100 · transport non inclus
                  dans les budgets
                </p>
              </div>

              <div className="ce-results-grid">
                {topResults.map((result, index) => (
                  <ResultCard
                    key={result.destinationId}
                    result={result}
                    rank={index + 1}
                    departure={transportDeparture}
                    sessionId={recommendations.sessionId}
                  />
                ))}
              </div>
            </section>

            <RecommendationTools
              results={topResults}
              sessionId={recommendations.sessionId}
              comparison={
                <DestinationComparison
                  results={topResults}
                  sessionId={recommendations.sessionId}
                />
              }
            />

            {alternatives.length > 0 && (
              <details className="ce-disclosure ce-alternatives">
                <summary>
                  <span>
                    <strong>
                      {alternatives.length} autre
                      {alternatives.length > 1 ? "s" : ""} piste
                      {alternatives.length > 1 ? "s" : ""} à explorer
                    </strong>

                    <span className="ce-small ce-muted ce-summary-hint">
                      Pour comparer au-delà des premiers résultats.
                    </span>
                  </span>

                  <span className="ce-plus" aria-hidden="true">
                    +
                  </span>
                </summary>

                <div className="ce-results-grid">
                  {alternatives.map((result, index) => (
                    <ResultCard
                      key={result.destinationId}
                      result={result}
                      rank={index + 4}
                      departure={transportDeparture}
                      sessionId={recommendations.sessionId}
                      compact
                    />
                  ))}
                </div>
              </details>
            )}
          </>
        )}

        {personalized && (
          <details className="ce-disclosure ce-personalized">
            <summary>
              Personnalisation de cette sélection
              <span className="ce-plus" aria-hidden="true">
                +
              </span>
            </summary>

            <div className="ce-details-body">
              <PersonalizedProfileBanner enabled={personalized} />
            </div>
          </details>
        )}

        <p className="ce-footnote ce-small ce-muted">
          Les budgets sont indicatifs et hors transport aller-retour.
          Vérifiez les prix, les formalités et les conditions de
          voyage avant de réserver.
        </p>
      </div>
    </main>
  );
}

const RESULTS_STYLES = `
.ce-results{
  color:#371847;
  font-size:16px;
  line-height:1.5;
  min-height:100vh;
}
.ce-results *{box-sizing:border-box}
.ce-results h1,.ce-results h2,.ce-results h3,.ce-results h4,.ce-results p{margin:0}
.ce-results a{color:inherit;text-decoration:none}
.ce-results button,.ce-results summary{font:inherit}
.ce-results-inner{max-width:1280px;margin:auto;padding:24px 32px 64px}
.ce-results .ce-muted{color:#68576F}
.ce-results .ce-small{font-size:14px;line-height:1.5}
.ce-back{display:inline-flex;align-items:center;min-height:44px;font-size:14px;gap:8px}
.ce-intro{padding:20px 0 24px;display:grid;gap:12px}
.ce-eyebrow{font-size:14px;font-weight:600;color:#68576F}
.ce-intro h1{
  font-family:var(--font-playfair), Georgia, serif;
  font-size:clamp(32px,3.4vw,44px);
  font-weight:600;
  line-height:1.12;
  letter-spacing:-.025em;
}
.ce-intro-text{max-width:760px}
.ce-trip-summary{font-size:14px;font-weight:500}
.ce-tags{display:flex;flex-wrap:wrap;gap:6px}
.ce-tag{
  display:inline-flex;
  align-items:center;
  background:#EEE4F9;
  border:1px solid transparent;
  border-radius:999px;
  padding:3px 10px;
  font-size:14px;
  line-height:1.4;
}
.ce-tag-outline{background:transparent;border-color:#CABBD2}
.ce-scope{
  border-left:3px solid #CDB7E8;
  padding:4px 0 4px 16px;
  font-size:14px;
  margin-bottom:28px;
  display:grid;
  gap:4px;
}
.ce-section-heading{display:grid;gap:6px;margin-bottom:16px}
.ce-section-heading h2,.ce-empty h2{
  font-family:var(--font-playfair), Georgia, serif;
  font-size:26px;
  font-weight:600;
  line-height:1.2;
}
.ce-results-grid{
  display:grid;
  grid-template-columns:repeat(3,minmax(0,1fr));
  gap:16px;
  align-items:start;
}
.ce-result-card{
  min-width:0;
  border:1px solid #CDBFD4;
  border-radius:12px;
  background:#FFFEFF;
  overflow:hidden;
}
.ce-result-first{border-color:#784E90;box-shadow:0 0 0 1px #784E9020}
.ce-card-main{display:grid;gap:16px;padding:20px}
.ce-card-top{display:flex;align-items:flex-start;justify-content:space-between;gap:12px}
.ce-rank{
  display:inline-flex;
  align-items:center;
  min-height:28px;
  padding:2px 10px;
  border:1px solid #CDBFD4;
  border-radius:999px;
  font-size:14px;
  white-space:nowrap;
}
.ce-rank-first{color:#fff;background:#371847;border-color:#371847}
.ce-score{display:grid;text-align:right;gap:2px;flex-shrink:0}
.ce-score strong{font-size:24px;line-height:1.1;letter-spacing:-.03em}
.ce-score strong span{font-size:14px;font-weight:400;letter-spacing:0;margin-left:2px}
.ce-score>span{font-size:14px;color:#68576F}
.ce-result-card h3{
  font-family:var(--font-playfair), Georgia, serif;
  font-size:32px;
  font-weight:600;
  line-height:1.15;
  overflow-wrap:anywhere;
}
.ce-result-card header p{font-size:14px;margin-top:4px}
.ce-tagline{font-size:16px;line-height:1.5}
.ce-budget{background:#F8F4FA;border-radius:8px;padding:12px;display:grid;gap:4px}
.ce-budget>p:last-child{font-size:14px;font-weight:500;line-height:1.5}
.ce-label{font-size:16px;font-weight:600;margin-bottom:8px!important}
.ce-warning{
  background:#FFF4E6;
  border:1px solid #F4D4AB;
  border-radius:8px;
  padding:12px;
  color:#663916;
  font-size:14px;
}
.ce-warning>p{font-weight:600}
.ce-warning ul,.ce-reasons{padding-left:18px;margin:8px 0 0}
.ce-warning li+li,.ce-reasons li+li{margin-top:6px}
.ce-card-bottom{padding:0 20px 4px;display:grid;gap:10px}
.ce-button{
  display:inline-flex;
  align-items:center;
  justify-content:center;
  gap:10px;
  min-height:44px;
  border:1px solid #927E9B;
  border-radius:8px;
  padding:10px 14px;
  font-size:14px;
  font-weight:600;
  line-height:1.4;
  text-align:center;
  background:#FFFDFB;
  transition:background-color .15s;
}
.ce-button:hover{background:#F0E8F7}
.ce-button-primary{background:#371847!important;color:white!important;border-color:#371847}
.ce-button-primary:hover{background:#512364!important}
.ce-view{width:100%;justify-content:space-between}
.ce-embedded-actions button,.ce-embedded-actions a{
  min-height:44px!important;
  height:auto!important;
  font-size:14px!important;
  line-height:1.4!important;
  white-space:normal!important;
}
.ce-embedded-actions p,.ce-personalized p{font-size:14px!important}
.ce-save button{width:100%;padding:10px 12px!important;border-radius:8px!important}
.ce-save svg{flex-shrink:0}
.ce-disclosure>summary{
  display:flex;
  align-items:center;
  justify-content:space-between;
  gap:16px;
  list-style:none;
  cursor:pointer;
  min-height:48px;
  font-size:14px;
  font-weight:500;
  padding:12px 0;
}
.ce-disclosure>summary::-webkit-details-marker{display:none}
.ce-disclosure>summary::marker{content:""}
.ce-plus{font-size:22px;font-weight:400;line-height:1;flex-shrink:0}
.ce-disclosure[open]>summary>.ce-plus{transform:rotate(45deg)}
.ce-result-details-trigger{
  display:flex;align-items:center;justify-content:space-between;gap:12px;
  width:100%;min-height:48px;padding:12px 0;text-align:left;
  border:0;border-top:1px solid #E5DBE9;background:transparent;
  color:#371847;font-size:14px!important;font-weight:500;cursor:pointer;
}
.ce-result-details-trigger:hover{color:#784E90}
.ce-result-details-trigger>span{font-size:20px}
.ce-details-body{display:grid;gap:24px;padding:8px 0 16px}
.ce-details-body .ce-context{display:grid;gap:6px}
.ce-context .ce-label{margin-bottom:0!important}
.ce-reasons{font-size:14px}
.ce-details-body .ce-embedded-actions{margin-top:12px}
.ce-metrics{margin:0 0 10px;font-size:14px}
.ce-metrics>div{
  display:flex;
  align-items:flex-start;
  justify-content:space-between;
  gap:12px;
  padding:8px 0;
  border-bottom:1px solid #E8E0EC;
}
.ce-metrics dd{margin:0;white-space:nowrap;font-weight:600}
.ce-result-compact h3{font-size:26px}
.ce-alternatives,.ce-personalized{
  background:#FFFFFFA6;
  border:1px solid #CDBFD4;
  border-radius:12px;
  margin-top:24px;
  padding:8px 20px;
}
.ce-alternatives>.ce-results-grid{padding:12px 0}
.ce-summary-hint{display:block;font-weight:400;margin-top:4px}
.ce-comparison{
  padding:20px;
  background:white;
  border:1px solid #CDBFD4;
  border-radius:12px;
  min-width:0;
}
.ce-comparison>h3{
  font-family:var(--font-playfair), Georgia, serif;
  font-size:26px;
  margin-bottom:6px;
}
.ce-table-scroll{
  position:relative;
  overflow-x:auto;
  margin-top:16px;
  max-width:100%;
  border:1px solid #E5DBE9;
  border-radius:8px;
}
.ce-comparison table{
  width:100%;
  min-width:780px;
  border-collapse:collapse;
  font-size:14px;
  table-layout:fixed;
}
.ce-comparison th,.ce-comparison td{
  padding:16px;
  text-align:left;
  vertical-align:top;
  border-bottom:1px solid #E5DBE9;
  overflow-wrap:anywhere;
}
.ce-comparison thead{background:#F8F4FA}
.ce-comparison thead th:first-child{width:18%}
.ce-comparison thead th p{
  font-family:var(--font-playfair), Georgia, serif;
  font-size:22px;
  margin:4px 0;
}
.ce-comparison tbody th{font-weight:500;color:#68576F}
.ce-comparison tr:last-child>*{border-bottom:0}
.ce-comparison .ce-reasons{margin-top:0}
.ce-empty{
  display:grid;
  gap:16px;
  background:white;
  border:1px solid #CDBFD4;
  border-radius:12px;
  padding:32px;
}
.ce-empty-actions{display:flex;gap:12px;flex-wrap:wrap}
.ce-footnote{margin-top:28px!important;max-width:780px}
.ce-personalized .ce-details-body>div{margin:0!important}
.ce-sr-only{
  position:absolute;
  width:1px;
  height:1px;
  padding:0;
  margin:-1px;
  overflow:hidden;
  clip:rect(0,0,0,0);
  white-space:nowrap;
  border:0;
}
.ce-results :is(a,button,summary,[tabindex]):focus-visible{
  outline:3px solid #7843CF;
  outline-offset:3px;
}
.ce-results a,.ce-results summary{touch-action:manipulation}
@media(min-width:900px){
  .ce-results-grid{align-items:stretch}
  .ce-result-card{display:flex;flex-direction:column}
  .ce-card-bottom{margin-top:auto}
}
@supports (grid-template-rows: subgrid) {
  @media(min-width:900px) {
    .ce-results-grid > .ce-result-card { display:grid; grid-row:span 9; grid-template-rows:subgrid; }
    .ce-card-photo { grid-row:1; }
    .ce-card-main { grid-row:span 7; grid-template-rows:subgrid; align-items:start; }
    .ce-card-top { grid-row:1; }
    .ce-card-main > header { display:grid; grid-row:span 2; grid-template-rows:subgrid; row-gap:0; align-items:start; }
    .ce-card-main > header > h3 { grid-row:1; }
    .ce-card-main > header > p { grid-row:2; }
    .ce-card-main > .ce-tagline { grid-row:4; }
    .ce-card-main > .ce-budget { grid-row:5; }
    .ce-card-main > .ce-card-desires { grid-row:6; }
    .ce-card-main > .ce-card-tradeoffs { grid-row:7; }
    .ce-card-bottom { grid-row:9; margin-top:0; align-content:start; }
  }
}
@media(max-width:899px){
  .ce-results-grid{grid-template-columns:1fr}
  .ce-result-card h3{font-size:30px}
  .ce-intro-text{max-width:680px}
}
@media(max-width:599px){
  .ce-results-inner{padding:16px 20px 48px}
  .ce-intro{padding-top:16px}
  .ce-card-main{padding:20px;gap:16px}
  .ce-card-bottom{padding-left:20px;padding-right:20px}
  .ce-section-heading h2{font-size:24px}
  .ce-alternatives,.ce-personalized{padding:8px 16px}
  .ce-comparison{padding:16px}
  .ce-empty{padding:24px}
  .ce-empty-actions{flex-direction:column}
  .ce-tag{font-size:14px}
}
@media(prefers-reduced-motion:reduce){
  .ce-results *{transition:none!important}
}
`;
