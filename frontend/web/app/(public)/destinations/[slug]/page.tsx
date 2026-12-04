import type { Metadata } from "next";
import { TransportSearchDialog } from "@/components/public/transport-search-dialog";
import type { ReactNode } from "react";
import Link from "next/link";
import { LocationMap } from "@/components/maps/location-map";
import { notFound } from "next/navigation";

import {
  formatApproxEuroAmount,
  formatApproxEuroRange,
  formatDailyBudgetExcludingTransport,
  formatMoney,
} from "@/lib/format/budget";

import {
  getDestinationContext,
  getDestinationReviews,
  getPublicDestination,
  type PublicDestination,
  type PublicDestinationBudgetProfile,
  type PublicDestinationContentSource,
} from "@/lib/api/public";

import { SaveDestinationButton } from "@/components/public/save-destination-button";
import { TagHoverBadge } from "@/components/public/tag-hover-badge";

import { DestinationHighlights } from "./_components/destination-highlights";
import { DestinationContentSource } from "./_components/destination-content-source";
import { DestinationArrivalPoints } from "./_components/destination-arrival-points";
import { DestinationImageCarousel } from "./_components/destination-image-carousel";
import { DestinationMonthlyContextCard } from "./_components/destination-monthly-context-card";
import { DestinationReviewForm } from "./_components/destination-review-form";
import { RecommendationFeedbackActions } from "../../recommendations/[sessionId]/_components/recommendation-feedback-actions";

export const dynamic = "force-dynamic";

type PageProps = {
  params: Promise<{ slug: string }>;
  searchParams?: Promise<{ fromSession?: string; returnTo?: string }>;
};

const CONTINENTS: Record<string, string> = {
  Europe: "Europe",
  Asia: "Asie",
  Africa: "Afrique",
  "North America": "Amérique du Nord",
  "South America": "Amérique du Sud",
  Oceania: "Océanie",
};

const BUDGET_LABELS: Record<string, string> = {
  low: "Petit budget",
  medium: "Budget intermédiaire",
  high: "Budget confortable",
  premium: "Budget premium",
};

const BUDGET_DESCRIPTIONS: Record<string, string> = {
  low: "Auberges, transports locaux, cuisine de rue.",
  medium: "Hôtels 3★, restaurants locaux, activités principales.",
  high: "Hôtels 4★, bonnes tables, expériences guidées.",
  premium: "Hôtels 5★ ou boutique, gastronomie, expériences privées.",
};

const BUDGET_ORDER: Record<string, number> = {
  low: 0,
  medium: 1,
  high: 2,
  premium: 3,
};

function formatSafety(value: string | null) {
  const labels: Record<string, string> = {
    low: "À préparer avec soin",
    medium: "Rassurant",
    high: "Très rassurant",
  };

  return labels[value ?? ""] ?? value ?? "À préciser";
}

function formatVisa(value: boolean | null) {
  return value === null
    ? "À vérifier"
    : value
      ? "Visa requis"
      : "Pas de visa requis";
}

function formatReviewDate(value: string) {
  const date = new Date(value);

  return Number.isFinite(date.getTime())
    ? new Intl.DateTimeFormat("fr-FR", {
        day: "numeric",
        month: "long",
        year: "numeric",
      }).format(date)
    : "Date non précisée";
}

function formatBudgetAmount(
  amount: number | null,
  currency: string
) {
  if (amount === null || !Number.isFinite(amount)) {
    return null;
  }

  try {
    return formatMoney(amount, currency);
  } catch {
    return `${Math.round(amount)} ${currency}`;
  }
}

function formatBudgetRange(
  min: number | null,
  max: number | null,
  currency: string
) {
  const from = formatBudgetAmount(min, currency);
  const to = formatBudgetAmount(max, currency);

  if (from && to) {
    return `${from} – ${to}`;
  }

  if (from) {
    return `À partir de ${from}`;
  }

  if (to) {
    return `Jusqu’à ${to}`;
  }

  return null;
}

function sortBudgetProfiles(
  profiles: PublicDestinationBudgetProfile[]
) {
  return [...profiles].sort(
    (a, b) =>
      a.position - b.position ||
      (BUDGET_ORDER[a.level] ?? 99) -
        (BUDGET_ORDER[b.level] ?? 99)
  );
}

function SectionHeading({
  eyebrow,
  title,
  description,
}: {
  eyebrow?: string;
  title: string;
  description?: string;
}) {
  return (
    <header className="dd-section-heading">
      {eyebrow && (
        <p className="dd-eyebrow">{eyebrow}</p>
      )}

      <h2>{title}</h2>

      {description && (
        <p className="dd-muted">{description}</p>
      )}
    </header>
  );
}

function InfoRow({
  label,
  value,
}: {
  label: string;
  value: ReactNode;
}) {
  return (
    <div className="dd-info-row">
      <dt>{label}</dt>
      <dd>{value}</dd>
    </div>
  );
}

function QuickFact({
  label,
  value,
  note,
  source,
}: {
  label: string;
  value: string;
  note?: string;
  source?: PublicDestinationContentSource | null;
}) {
  return (
    <div className="dd-quick-fact">
      <dt>{label}</dt>
      <dd>{value}</dd>
      {note && <p>{note}</p>}
      {source && (
        <DestinationContentSource
          sourceName={source.sourceName}
          sourceUrl={source.sourceUrl}
          verifiedOn={source.verifiedOn}
        />
      )}
    </div>
  );
}

function BudgetProfiles({
  profiles,
}: {
  profiles: PublicDestinationBudgetProfile[];
}) {
  if (!profiles.length) {
    return (
      <div className="dd-empty">
        <strong>
          Les budgets par style de voyage arrivent bientôt.
        </strong>

        <p>
          Utilisez le budget moyen général comme premier repère,
          puis vérifiez les prix pour vos dates.
        </p>
      </div>
    );
  }

  return (
    <div className="dd-budget-grid">
      {profiles.map((profile) => {
        const typical = formatBudgetAmount(
          profile.typicalDailyCost,
          profile.currencyCode
        );

        const euro = formatApproxEuroAmount(
          profile.typicalDailyCost,
          profile.currencyCode
        );

        const range = formatBudgetRange(
          profile.minDailyCost,
          profile.maxDailyCost,
          profile.currencyCode
        );

        const euroRange = formatApproxEuroRange(
          profile.minDailyCost,
          profile.maxDailyCost,
          profile.currencyCode
        );

        return (
          <article
            className="dd-budget-card"
            key={profile.id}
          >
            <div className="dd-budget-card-top">
              <h3>
                {BUDGET_LABELS[profile.level] ?? profile.level}
              </h3>

              <span className="dd-currency">
                {profile.currencyCode}
              </span>
            </div>

            {typical ? (
              <p className="dd-budget-price">
                {typical}
                <span> / jour</span>
              </p>
            ) : (
              <p className="dd-small dd-muted dd-budget-price-missing">
                Montant type à préciser
              </p>
            )}

            {euro && (
              <p className="dd-budget-euro">
                {euro} / jour
              </p>
            )}

            {(range || euroRange) && (
              <div className="dd-budget-range">
                {range && (
                  <p>Fourchette locale : {range}</p>
                )}

                {euroRange && (
                  <p>Équivalent : {euroRange}</p>
                )}
              </div>
            )}

            {(profile.assumptions ||
              BUDGET_DESCRIPTIONS[profile.level]) && (
              <p className="dd-small dd-muted dd-budget-assumptions">
                {profile.assumptions ??
                  BUDGET_DESCRIPTIONS[profile.level]}
              </p>
            )}

            {profile.geographicScope === "country_or_territory" && (
              <p className="dd-small dd-muted dd-budget-assumptions">
                Repère national ou territorial, non spécifique à cette ville.
              </p>
            )}

            <DestinationContentSource
              sourceName={profile.sourceName}
              sourceUrl={profile.sourceUrl}
              verifiedOn={profile.verifiedOn}
            />
          </article>
        );
      })}
    </div>
  );
}

function TravelerSignals({
  destination,
}: {
  destination: PublicDestination;
}) {
  const count = destination.aiSignalsReviewCount ?? 0;

  if (count <= 0) {
    return null;
  }

  const items = [
    {
      label: "Ambiance",
      value: destination.aiScoreVibe,
    },
    {
      label: "Prix perçu",
      value: destination.aiScorePrice,
    },
    {
      label: "Propreté",
      value: destination.aiScoreCleanliness,
    },
  ];

  return (
    <div className="dd-signals">
      <div>
        <h3>Ce qui ressort des avis</h3>

        <p className="dd-small dd-muted">
          Synthèse de {count} avis analysé
          {count > 1 ? "s" : ""}, limitée aux aspects
          mentionnés par les voyageurs.
        </p>
      </div>

      <dl className="dd-signal-grid">
        {items.map(({ label, value }) => (
          <div key={label}>
            <dt>{label}</dt>

            <dd>
              {value !== null &&
              Number.isFinite(value) ? (
                <>
                  {Math.round(value)}
                  <span>/100</span>
                </>
              ) : (
                <span>Non disponible</span>
              )}
            </dd>
          </div>
        ))}
      </dl>
    </div>
  );
}

export async function generateMetadata({
  params,
}: PageProps): Promise<Metadata> {
  const { slug } = await params;

  try {
    const destination = await getPublicDestination(slug);

    return {
      title: destination.name,
      description:
        destination.shortTagline ??
        destination.description ??
        "Destination CapEnvia",
    };
  } catch {
    return {
      title: "Destination - CapEnvia",
    };
  }
}

export default async function PublicDestinationDetailPage({
  params,
  searchParams,
}: Readonly<PageProps>) {
  const { slug } = await params;
  const resolvedSearchParams = (await searchParams) ?? {};
  const fromSession =
    resolvedSearchParams.fromSession?.trim() || null;

  let destination: PublicDestination;

  try {
    destination = await getPublicDestination(slug);
  } catch {
    notFound();
  }

  // Une panne d’un service secondaire ne doit pas masquer toute la fiche.
  const [reviewsResponse, contextResponse] =
    await Promise.allSettled([
      getDestinationReviews(slug),
      getDestinationContext(slug),
    ]);

  const reviews =
    reviewsResponse.status === "fulfilled"
      ? reviewsResponse.value
      : [];

  const monthlyContext =
    contextResponse.status === "fulfilled"
      ? contextResponse.value
      : [];

  const reviewsUnavailable =
    reviewsResponse.status === "rejected";

  const contextUnavailable =
    contextResponse.status === "rejected";

  const resultsHref = fromSession
    ? `/recommendations/${encodeURIComponent(fromSession)}`
    : null;

  // Never redirect to an arbitrary URL supplied in the query string.
  let catalogHref = "/destinations/all";
  try {
    const origin = "https://capenvia.invalid";
    const requested = new URL(resolvedSearchParams.returnTo ?? "", origin);
    if (requested.origin === origin && requested.pathname === "/destinations/all") {
      catalogHref = `${requested.pathname}${requested.search}`;
    }
  } catch {
    // A malformed return URL falls back to the catalogue.
  }
  const backHref = resultsHref ?? catalogHref;

  const actionHref =
    resultsHref ?? "/trip-intent";

  const actionLabel = resultsHref
    ? "Continuer ma comparaison"
    : "Voir si elle me correspond";

  const hasCoordinates =
    typeof destination.latitude === "number" &&
    Number.isFinite(destination.latitude) &&
    Math.abs(destination.latitude) <= 90 &&
    typeof destination.longitude === "number" &&
    Number.isFinite(destination.longitude) &&
    Math.abs(destination.longitude) <= 180;

  const budgetProfiles = sortBudgetProfiles(
    destination.budgetProfiles ?? []
  );

  const images = destination.images?.length
    ? destination.images
    : destination.heroImageUrl
      ? [
          {
            id: `${destination.id}-hero`,
            imageUrl: destination.heroImageUrl,
            altText: `Vue de ${destination.name}`,
            creditLabel: null,
            creditUrl: null,
            position: 0,
            isHero: true,
          },
        ]
      : [];

  const paragraphs = (destination.description ?? "")
    .split(/\n+/)
    .map((text) => text.trim())
    .filter(Boolean);

  const place = [
    destination.countryName,
    destination.continent
      ? CONTINENTS[destination.continent] ??
        destination.continent
      : null,
  ]
    .filter(Boolean)
    .join(" · ");

  const rating = destination.ratingAverage;

  return (
    <main
      className="dd-destination"
      id="dd-top"
    >
      <style>{DESTINATION_STYLES}</style>

      <div className="dd-container">
        <Link
          className="dd-back"
          href={backHref}
        >
          {resultsHref
            ? "← Retour à mes résultats"
            : "← Retour aux destinations"}
        </Link>

        <header className="dd-title-block">
          <p className="dd-eyebrow">
            {place || "À découvrir avec CapEnvia"}
          </p>

          <h1>{destination.name}</h1>

          {destination.shortTagline && (
            <p className="dd-tagline dd-muted">
              {destination.shortTagline}
            </p>
          )}

          <DestinationContentSource
            sourceName={destination.sourceName}
            sourceUrl={destination.sourceUrl}
            verifiedOn={destination.verifiedOn}
          />
        </header>

        <div className="dd-hero">
          <div
            className="dd-gallery"
            role="region"
            aria-label={`Photos de ${destination.name}`}
          >
            <DestinationImageCarousel
              destinationName={destination.name}
              images={images}
              tags={[]}
            />
          </div>

          <aside
            className="dd-choice"
            aria-labelledby="dd-choice-title"
          >
            <p className="dd-eyebrow">
              Pour la suite de votre voyage
            </p>

            <h2 id="dd-choice-title">
              Cette idée vous parle ?
            </h2>

            <p className="dd-muted">
              {resultsHref
                ? "Gardez cette destination en mémoire, puis retrouvez vos autres pistes pour faire votre choix."
                : "Gardez cette destination en mémoire ou confrontez-la à vos envies, votre budget et votre période."}
            </p>

            <div className="dd-choice-actions">
              <Link
                className="dd-button dd-button-primary"
                href={actionHref}
              >
                {actionLabel}
                <span aria-hidden="true">→</span>
              </Link>

              <TransportSearchDialog
                destination={{ id: destination.id, name: destination.name, countryName: destination.countryName }}
                sessionId={fromSession}
              />

              <div className="dd-save dd-embedded">
                <SaveDestinationButton
                  destinationId={destination.id}
                  destinationName={destination.name}
                />
              </div>
            </div>

            <p className="dd-small dd-muted">
              La sauvegarde permet de retrouver cette idée
              dans votre espace.
            </p>

            {fromSession && (
              <details className="dd-disclosure dd-feedback">
                <summary>
                  Donner mon avis sur cette suggestion
                  <span aria-hidden="true">+</span>
                </summary>

                <div className="dd-disclosure-content dd-embedded">
                  <RecommendationFeedbackActions
                    destinationId={destination.id}
                    sessionId={fromSession}
                  />

                  <p className="dd-small dd-muted">
                    Vos retours aident CapEnvia à ajuster vos
                    prochaines recommandations.
                  </p>
                </div>
              </details>
            )}
          </aside>
        </div>

        <dl className="dd-quick-facts">
          <QuickFact
            label="Budget moyen général"
            value={formatDailyBudgetExcludingTransport(
              destination.averageDailyCost,
              destination.currencyCode,
              destination.budgetLevel
            )}
            note="Repère non personnalisé. Hors transport aller-retour."
          />

          <QuickFact
            label="Période conseillée"
            value={destination.bestPeriod ?? "À préciser"}
            note="À affiner selon vos dates et vos envies."
          />

          <QuickFact
            label="Repère de sérénité"
            value={formatSafety(destination.safetyLevel)}
            note="Niveau issu du zonage officiel de vigilance, pas d’un indice de criminalité; vérifiez les conditions avant le départ."
            source={destination.safetySource}
          />
        </dl>

        <nav
          className="dd-jump-nav"
          aria-label="Dans cette fiche"
        >
          <a href="#dd-overview">L’essentiel</a>
          <a href="#dd-highlights">À découvrir</a>
          <a href="#dd-budget">Budget</a>
          <a href="#dd-period">Quand partir</a>
          <a href="#dd-arrival">Arriver à destination</a>
          <a href="#dd-practical">Infos pratiques</a>
          <a href="#dd-reviews">Avis voyageurs</a>
        </nav>

        <section
          className="dd-section dd-overview"
          id="dd-overview"
          aria-labelledby="dd-overview-title"
        >
          <div>
            <p className="dd-eyebrow">
              Prendre le temps de se projeter
            </p>

            <h2 id="dd-overview-title">
              L’essentiel de {destination.name}
            </h2>
          </div>

          <div className="dd-overview-content">
            {paragraphs.length ? (
              <div className="dd-description">
                {paragraphs.map((paragraph, index) => (
                  <p
                    key={`${index}-${paragraph.slice(0, 24)}`}
                  >
                    {paragraph}
                  </p>
                ))}
              </div>
            ) : (
              <p className="dd-muted">
                La présentation détaillée est en cours de
                préparation. Les repères ci-dessous vous
                permettent déjà de découvrir la destination.
              </p>
            )}

            {destination.tags.length > 0 && (
              <div className="dd-character">
                <h3>Ce qui la caractérise</h3>

                <div className="dd-tags dd-tag-tooltips">
                  {destination.tags.map((tag) => (
                    <TagHoverBadge
                      key={tag.id}
                      {...tag}
                    />
                  ))}
                </div>
              </div>
            )}
          </div>
        </section>

        <section
          className="dd-section"
          id="dd-highlights"
        >
          <SectionHeading
            eyebrow="Imaginer votre séjour"
            title="Quelques lieux pour vous projeter"
            description={`Des quartiers, des lieux et des expériences pour donner du relief à votre voyage à ${destination.name}.`}
          />

          <DestinationHighlights
            key={destination.id}
            highlights={destination.highlights ?? []}
            destinationName={destination.name}
          />
        </section>

        <section
          className="dd-section"
          id="dd-budget"
        >
          <SectionHeading
            eyebrow="Préparer sans mauvaise surprise"
            title="Combien prévoir sur place ?"
            description="Hébergement, repas, transports locaux et activités : les estimations varient selon votre style de voyage. Le transport aller-retour n’est pas inclus."
          />

          <p className="dd-budget-note dd-small dd-muted">
            Le budget moyen en haut de page est général. Dans
            vos résultats, l’estimation peut utiliser le profil
            correspondant au style choisi.
          </p>

          <BudgetProfiles profiles={budgetProfiles} />

          <p className="dd-small dd-muted dd-budget-footnote">
            Montants indicatifs, à vérifier pour vos dates. Les
            équivalents en euros sont approximatifs.
          </p>
        </section>

        <section
          className="dd-section dd-period"
          id="dd-period"
        >
          <SectionHeading
            eyebrow="Trouver le bon moment"
            title={`Quand partir à ${destination.name} ?`}
          />

          <div className="dd-period-summary">
            <span className="dd-small dd-muted">
              Période conseillée dans la fiche
            </span>

            <strong>
              {destination.bestPeriod ??
                "Période à préciser"}
            </strong>

            <p className="dd-small dd-muted">
              Le climat, l’affluence et les conditions locales
              peuvent varier. Ces repères ne remplacent pas une
              vérification avant votre départ.
            </p>
          </div>

          {monthlyContext.length > 0 ? (
            <details className="dd-disclosure dd-months">
              <summary>
                Comparer les mois : météo, affluence et sécurité
                <span aria-hidden="true">+</span>
              </summary>

              <div className="dd-months-content">
                <DestinationMonthlyContextCard
                  destinationName={destination.name}
                  context={monthlyContext}
                />
              </div>
            </details>
          ) : (
            <p
              className="dd-inline-note"
              role={
                contextUnavailable ? "status" : undefined
              }
            >
              {contextUnavailable
                ? "Le détail mensuel est temporairement indisponible. Les autres informations de la fiche restent consultables."
                : "Le détail mois par mois est en cours de préparation."}
            </p>
          )}
        </section>

        <section
          className="dd-section"
          id="dd-arrival"
          aria-labelledby="dd-arrival-title"
        >
          <header className="dd-section-heading">
            <p className="dd-eyebrow">Préparer votre arrivée</p>
            <h2 id="dd-arrival-title">Arriver à destination</h2>
          </header>
          <DestinationArrivalPoints points={destination.arrivalPoints} />
        </section>

        <section
          className="dd-section"
          id="dd-practical"
        >
          <SectionHeading
            eyebrow="Les repères avant de partir"
            title="Informations pratiques"
          />

          <div className="dd-practical-grid">
            <div className="dd-practical-card">
              <h3>Sur place</h3>

              <dl className="dd-info-list">
                <InfoRow
                  label="Ville"
                  value={destination.city ?? "À préciser"}
                />

                <InfoRow
                  label="Pays"
                  value={
                    destination.countryName ?? "À préciser"
                  }
                />

                <InfoRow
                  label="Langues"
                  value={
                    destination.spokenLanguages ??
                    destination.primaryLanguage ??
                    "À préciser"
                  }
                />

                <InfoRow
                  label="Anglais"
                  value={
                    destination.englishProficiency ??
                    "À préciser"
                  }
                />

                <InfoRow
                  label="Devise"
                  value={
                    destination.currencyCode ?? "À préciser"
                  }
                />

                <InfoRow
                  label="Fuseau horaire"
                  value={
                    destination.timeZone ?? "À préciser"
                  }
                />
              </dl>

              <div className="dd-formalities">
                <h4>
                  Formalités pour les voyageurs français
                </h4>

                <p className="dd-visa-value">
                  {formatVisa(
                    destination.visaRequiredForFr
                  )}
                </p>

                {destination.visaInfo && (
                  <p>{destination.visaInfo}</p>
                )}

                <p className="dd-small dd-muted">
                  Les formalités dépendent notamment de votre
                  nationalité, de la durée et du motif du
                  séjour. Vérifiez les conditions à jour avant
                  de réserver.
                </p>
              </div>
            </div>

            <div className="dd-practical-card dd-location">
              <h3>Situer {destination.name}</h3>

              <p className="dd-muted">
                {[
                  destination.city,
                  destination.countryName,
                ]
                  .filter(Boolean)
                  .join(", ") ||
                  "Localisation à préciser"}
              </p>

              {hasCoordinates ? (
                <>
                  <p className="dd-small dd-muted">Repérez la destination et ses environs avant d’organiser vos déplacements.</p>
                  <LocationMap latitude={destination.latitude!} longitude={destination.longitude!} name={destination.name} lazy={false} />
                  <p className="dd-coordinates dd-small dd-muted">Coordonnées : {destination.latitude}, {destination.longitude}</p>
                  <DestinationContentSource
                    sourceName={destination.coordinatesSource?.sourceName}
                    sourceUrl={destination.coordinatesSource?.sourceUrl}
                    verifiedOn={destination.coordinatesSource?.verifiedOn}
                  />
                </>
              ) : (
                <div className="dd-empty">
                  <p>
                    La localisation précise n’est pas encore
                    disponible pour cette destination.
                  </p>
                </div>
              )}
            </div>
          </div>
        </section>

        <section
          className="dd-section"
          id="dd-reviews"
        >
          <div className="dd-reviews-heading">
            <SectionHeading
              eyebrow="Le regard des voyageurs"
              title="Retours d’expérience"
            />

            <div className="dd-embedded dd-review-trigger">
              <DestinationReviewForm
                slug={destination.slug}
                destinationName={destination.name}
              />
            </div>
          </div>

          {destination.reviewCount > 0 &&
            rating !== null &&
            Number.isFinite(rating) && (
              <p className="dd-rating">
                <strong>{rating}/5</strong>

                <span>
                  {destination.reviewCount} avis publié
                  {destination.reviewCount > 1 ? "s" : ""}
                </span>
              </p>
            )}

          <TravelerSignals destination={destination} />

          {reviewsUnavailable ? (
            <div
              className="dd-empty"
              role="status"
            >
              <strong>
                Les avis sont temporairement indisponibles.
              </strong>

              <p>
                Ils n’ont pas pu être chargés. Les autres
                informations de la fiche restent disponibles.
              </p>
            </div>
          ) : reviews.length > 0 ? (
            <div className="dd-reviews-grid">
              {reviews.slice(0, 3).map((review) => (
                <article
                  className="dd-review"
                  key={review.id}
                >
                  <div className="dd-review-top">
                    <strong>{review.rating}/5</strong>

                    <span>
                      {formatReviewDate(review.createdAt)}
                    </span>
                  </div>

                  {review.content ? (
                    <p>{review.content}</p>
                  ) : (
                    <p className="dd-small dd-muted">
                      Note publiée sans commentaire.
                    </p>
                  )}
                </article>
              ))}
            </div>
          ) : (
            <div className="dd-empty">
              <strong>
                {destination.reviewCount > 0
                  ? "Les avis publiés ne sont pas affichés pour le moment."
                  : "Aucun avis publié pour le moment."}
              </strong>

              <p>
                Les informations pratiques et le contexte de
                la destination restent disponibles pour vous
                aider à préparer votre choix.
              </p>
            </div>
          )}
        </section>

        <footer className="dd-end">
          <div>
            <h2>
              {resultsHref
                ? "Prêt à comparer vos pistes ?"
                : "Et si c’était votre prochaine destination ?"}
            </h2>

            <p className="dd-muted">
              {resultsHref
                ? "Retrouvez votre sélection pour mettre cette idée en perspective."
                : "Lancez votre sélection pour découvrir les destinations qui correspondent à votre voyage."}
            </p>
          </div>

          <Link
            className="dd-button dd-button-primary"
            href={actionHref}
          >
            {actionLabel}
            <span aria-hidden="true">→</span>
          </Link>
        </footer>

        <p className="dd-footnote dd-small dd-muted">
          Les informations et budgets sont indicatifs.
          Vérifiez les prix, les formalités et les conditions
          locales avant de réserver.
        </p>
      </div>
    </main>
  );
}

const DESTINATION_STYLES = `
.dd-destination {
  color: #371847;
  font-family: var(--font-inter, Arial), sans-serif;
  font-size: 16px;
  line-height: 1.6;
  min-height: 100vh;
}

.dd-destination * {
  box-sizing: border-box;
}

:where(.dd-destination) :where(h1, h2, h3, h4, p, dl, dd) {
  margin: 0;
}

.dd-destination :is(h1, h2, h3) {
  font-family: var(--font-playfair), Georgia, serif;
  font-weight: 600;
  line-height: 1.2;
}

.dd-destination a {
  color: inherit;
  text-decoration: none;
}

.dd-destination button,
.dd-destination summary {
  font: inherit;
}

.dd-container {
  max-width: 1280px;
  padding: 24px 32px 64px;
  margin: auto;
}

.dd-destination .dd-muted {
  color: #68576F;
}

.dd-destination .dd-small {
  font-size: 14px;
  line-height: 1.5;
}

.dd-eyebrow {
  font-size: 14px;
  font-weight: 600;
  color: #68576F;
  line-height: 1.5;
}

.dd-back {
  display: inline-flex;
  align-items: center;
  min-height: 44px;
  font-size: 14px;
}

.dd-title-block {
  padding: 20px 0 28px;
  display: grid;
  gap: 12px;
}

.dd-title-block h1 {
  font-size: clamp(40px, 4.5vw, 56px);
  letter-spacing: -.025em;
  line-height: 1.08;
}

.dd-tagline {
  font-size: 20px;
  line-height: 1.5;
  max-width: 860px;
}

.dd-hero {
  display: grid;
  grid-template-columns: minmax(0, 1.9fr) minmax(320px, 1fr);
  gap: 24px;
  align-items: stretch;
}

.dd-gallery {
  display: flex;
  min-width: 0;
}

.dd-gallery > div {
  display: flex;
  flex: 1;
  min-height: 420px;
  width: 100%;
  overflow: hidden;
  border: 1px solid #CDBFD4;
  border-radius: 12px;
  box-shadow: none;
}

.dd-gallery > div > div:first-child {
  display: flex;
  flex: 1;
  flex-direction: column;
  height: 100%;
  min-height: inherit;
}

.dd-gallery > div > div:first-child > div:first-child {
  flex: 1;
  min-height: 0;
}

.dd-gallery [data-slot="carousel-content"],
.dd-gallery [data-slot="carousel-item"] {
  height: 100%;
}

.dd-gallery > div > div:first-child > [class*="from-amber-"] {
  height: auto;
  min-height: 100%;
}

.dd-gallery button {
  min-height: 44px;
  min-width: 44px;
}

.dd-gallery p {
  font-size: 14px !important;
}

.dd-gallery h3 {
  font-size: 32px !important;
  color: #371847 !important;
}

.dd-gallery [class*="from-amber-"] {
  background: linear-gradient(140deg, #FFF1DD, #F3EAF9) !important;
  color: #371847;
}

.dd-gallery [class*="from-amber-"] p {
  color: #68576F !important;
}

.dd-choice {
  border: 1px solid #CDBFD4;
  border-radius: 12px;
  background: #FFFDFC;
  padding: 24px;
  display: grid;
  gap: 16px;
}

.dd-choice h2 {
  font-size: 28px;
}

.dd-choice-actions {
  display: grid;
  gap: 10px;
}

.dd-button {
  position: relative;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 12px;
  border: 1px solid #927E9B;
  border-radius: 8px;
  min-height: 44px;
  padding: 12px 16px;
  background: #fff;
  font-size: 14px;
  font-weight: 600;
  line-height: 1.4;
  text-align: center;
  transition: background-color .15s;
}

.dd-button:hover {
  background: #F2EAF8;
}

.dd-button-primary {
  color: white !important;
  background: #371847;
  border-color: #371847;
}

.dd-button-primary:hover {
  background: #512364;
}

.dd-choice .dd-button {
  width: 100%;
  justify-content: space-between;
}

.dd-embedded :is(button, a) {
  min-height: 44px !important;
  height: auto !important;
  font-size: 14px !important;
  line-height: 1.4 !important;
  white-space: normal !important;
}

.dd-embedded p {
  font-size: 14px !important;
}

.dd-save button {
  width: 100%;
  border-radius: 8px !important;
  padding: 12px !important;
}

.dd-save button[data-variant="default"] {
  background: #371847 !important;
  color: #fff !important;
}

.dd-embedded svg {
  flex-shrink: 0;
}

.dd-quick-facts {
  display: grid;
  grid-template-columns: 1.4fr 1fr 1fr;
  gap: 16px;
  margin: 24px 0 0 !important;
}

.dd-quick-fact {
  padding: 20px;
  border: 1px solid #D8CBDD;
  border-radius: 12px;
  background: #FFFFFFB8;
}

.dd-quick-fact dt {
  font-size: 14px;
  color: #68576F;
}

.dd-quick-fact dd {
  font-size: 18px;
  font-weight: 600;
  line-height: 1.5;
  margin-top: 8px;
}

.dd-quick-fact p {
  font-size: 14px;
  color: #68576F;
  line-height: 1.5;
  margin-top: 8px;
}

.dd-jump-nav {
  display: flex;
  flex-wrap: wrap;
  gap: 4px 20px;
  border-bottom: 1px solid #D8CBDD;
  margin-top: 24px;
  padding-bottom: 4px;
}

.dd-jump-nav a {
  display: inline-flex;
  align-items: center;
  min-height: 44px;
  font-size: 14px;
  color: #68576F;
  border-bottom: 2px solid transparent;
}

.dd-jump-nav a:hover {
  color: #371847;
  border-color: #7843CF;
}

.dd-section {
  margin-top: 48px;
  scroll-margin-top: 112px;
}

.dd-section-heading {
  display: grid;
  gap: 8px;
  margin-bottom: 24px;
}

.dd-section-heading h2,
.dd-overview h2 {
  font-size: 30px;
  letter-spacing: -.015em;
}

.dd-section-heading > p:last-child {
  max-width: 780px;
}

.dd-overview {
  display: grid;
  grid-template-columns: minmax(220px, .65fr) minmax(0, 1.35fr);
  gap: 40px;
}

.dd-overview > div:first-child {
  display: grid;
  align-content: start;
  gap: 8px;
}

.dd-description {
  display: grid;
  gap: 16px;
  max-width: 780px;
}

.dd-character {
  margin-top: 24px;
}

.dd-character h3 {
  font-family: inherit;
  font-size: 16px;
  font-weight: 600;
  margin-bottom: 12px;
}

.dd-tags {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.dd-tag,
.dd-tag-tooltips [data-slot="badge"] {
  display: inline-flex;
  align-items: center;
  border: 1px solid transparent;
  border-radius: 999px;
  padding: 4px 10px;
  background: #EEE4F9;
  color: #371847;
  font-size: 14px;
  line-height: 1.4;
}

.dd-highlights-grid {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 16px;
}

.dd-highlight {
  display: flex;
  flex-direction: column;
  gap: 14px;
  padding: 24px;
  background: #fff;
  border: 1px solid #D8CBDD;
  border-radius: 12px;
  min-width: 0;
}

.dd-highlight-top {
  display: flex;
  align-items: center;
  gap: 12px;
  justify-content: space-between;
}

.dd-highlight-number {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-width: 36px;
  min-height: 36px;
  border-radius: 8px;
  background: #EEE4F9;
  font-size: 14px;
  font-weight: 600;
}

.dd-highlight h3 {
  font-size: 24px;
  overflow-wrap: anywhere;
}

.dd-highlight-meta {
  margin-top: auto !important;
  padding-top: 12px;
  border-top: 1px solid #E7DFEB;
  display: flex;
  flex-wrap: wrap;
  gap: 8px 24px;
  font-size: 14px;
}

.dd-highlight-meta > div {
  display: flex;
  gap: 6px;
}

.dd-highlight-meta dt {
  color: #68576F;
}

.dd-highlight-meta dd {
  font-weight: 500;
}

.dd-budget-note {
  max-width: 820px;
  margin-top: -12px !important;
  margin-bottom: 24px !important;
}

.dd-budget-grid {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 16px;
}

.dd-budget-card {
  background: #fff;
  border: 1px solid #D8CBDD;
  border-radius: 12px;
  padding: 20px;
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.dd-budget-card-top {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 10px;
}

.dd-budget-card h3 {
  font-size: 21px;
  line-height: 1.3;
}

.dd-currency {
  font-size: 14px;
  color: #68576F;
  flex-shrink: 0;
}

.dd-budget-price {
  font-size: 26px;
  font-weight: 600;
  line-height: 1.2;
  overflow-wrap: anywhere;
}

.dd-budget-price span {
  font-size: 14px;
  font-weight: 400;
  color: #68576F;
  white-space: nowrap;
}

.dd-budget-euro {
  font-size: 14px;
  color: #68576F;
  margin-top: -6px !important;
}

.dd-budget-range {
  font-size: 14px;
  color: #68576F;
  display: grid;
  gap: 4px;
}

.dd-budget-assumptions {
  padding-top: 12px;
  border-top: 1px solid #E7DFEB;
  margin-top: auto !important;
}

/* Shared rows keep corresponding fields aligned within each row of cards. */
@supports (grid-template-rows: subgrid) {
  @media (min-width: 600px) {
  .dd-highlights-grid > .dd-highlight {
    display: grid;
    grid-row: span 7;
    grid-template-rows: subgrid;
    align-items: start;
  }
  .dd-highlights-grid .dd-highlight-top { grid-row: 1; }
  .dd-highlights-grid .dd-highlight h3 { grid-row: 2; }
  .dd-highlights-grid .dd-highlight-description { grid-row: 3; }
  .dd-highlights-grid .dd-highlight-tags { grid-row: 4; }
  .dd-highlights-grid .dd-highlight-meta { grid-row: 5; margin-top: 0 !important; }
  .dd-highlights-grid .dd-highlight-note { grid-row: 6; }
  .dd-highlights-grid .dd-highlight-link { grid-row: 7; }
  .dd-budget-grid > .dd-budget-card {
    display: grid;
    grid-row: span 5;
    grid-template-rows: subgrid;
    align-items: start;
  }
  .dd-budget-card-top { grid-row: 1; }
  .dd-budget-price, .dd-budget-price-missing { grid-row: 2; }
  .dd-budget-euro { grid-row: 3; margin-top: 0 !important; }
  .dd-budget-range { grid-row: 4; }
  .dd-budget-assumptions { grid-row: 5; margin-top: 0 !important; }
  }
}

.dd-budget-footnote {
  margin-top: 16px !important;
}

.dd-period-summary {
  border-left: 3px solid #CDB7E8;
  padding: 4px 0 4px 20px;
  display: grid;
  gap: 8px;
  max-width: 820px;
}

.dd-period-summary strong {
  font-size: 20px;
  font-weight: 600;
}

.dd-disclosure {
  border-top: 1px solid #DED1E4;
}

.dd-disclosure > summary {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  padding: 14px 0;
  min-height: 48px;
  cursor: pointer;
  font-size: 14px;
  font-weight: 500;
  list-style: none;
}

.dd-disclosure > summary::-webkit-details-marker {
  display: none;
}

.dd-disclosure > summary::marker {
  content: "";
}

.dd-disclosure > summary > span:last-child {
  font-size: 22px;
  line-height: 1;
  flex-shrink: 0;
}

.dd-disclosure[open] > summary > span:last-child {
  transform: rotate(45deg);
}

.dd-disclosure-content {
  padding: 8px 0 0;
  display: grid;
  gap: 12px;
}

.dd-feedback {
  margin-top: 4px;
}

.dd-months {
  margin-top: 24px;
}

.dd-months-content {
  padding-top: 8px;
}

.dd-months-content > [data-slot="card"] {
  margin: 0 !important;
  border: 1px solid #D8CBDD;
  box-shadow: none;
  border-radius: 12px;
  padding: 20px 0;
  gap: 20px;
}

.dd-months-content [data-slot="card-title"] {
  font-family: var(--font-playfair), Georgia, serif;
  font-size: 24px;
  line-height: 1.3;
}

.dd-months-content [data-slot="card-header"],
.dd-months-content [data-slot="card-content"] {
  padding-left: 20px;
  padding-right: 20px;
}

.dd-months-content p,
.dd-months-content span {
  font-size: 14px;
}

.dd-months-content [data-slot="card-content"] > div {
  grid-template-columns: repeat(3, minmax(0, 1fr));
}

.dd-months-content [data-slot="card-content"] > div > div {
  border-radius: 8px;
  box-shadow: none;
}

.dd-inline-note {
  font-size: 14px;
  color: #68576F;
  background: #F6F0FA;
  border-radius: 8px;
  padding: 16px;
  margin-top: 20px !important;
}

.dd-practical-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 24px;
  align-items: stretch;
}

.dd-practical-card {
  background: #fff;
  border: 1px solid #D8CBDD;
  border-radius: 12px;
  padding: 24px;
  min-width: 0;
}

.dd-practical-card h3 {
  font-size: 24px;
  margin-bottom: 16px;
}

.dd-info-row {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  gap: 24px;
  padding: 12px 0;
  border-bottom: 1px solid #E7DFEB;
  font-size: 14px;
}

.dd-info-row:first-child {
  padding-top: 0;
}

.dd-info-row:last-child {
  border-bottom: 0;
}

.dd-info-row dt {
  color: #68576F;
  flex-shrink: 0;
}

.dd-info-row dd {
  text-align: right;
  max-width: 65%;
  overflow-wrap: anywhere;
  font-weight: 500;
}

.dd-formalities {
  display: grid;
  gap: 10px;
  border-top: 1px solid #D8CBDD;
  padding-top: 20px;
  margin-top: 20px;
}

.dd-formalities h4 {
  font-size: 16px;
  font-weight: 600;
  line-height: 1.4;
}

.dd-visa-value {
  font-size: 16px;
  font-weight: 500;
}

.dd-formalities > p:not(.dd-visa-value) {
  font-size: 14px;
}

.dd-location > p {
  margin-bottom: 16px;
}

.dd-location > .dd-button {
  width: 100%;
  justify-content: space-between;
}

.dd-map-details {
  margin-top: 16px;
}

.dd-map-frame {
  overflow: hidden;
  border: 1px solid #D8CBDD;
  border-radius: 8px;
  margin: 4px 0 8px;
}

.dd-map-frame iframe {
  width: 100%;
  height: 300px;
  display: block;
  border: 0;
}

.dd-coordinates {
  margin-top: 16px !important;
  margin-bottom: 0 !important;
  overflow-wrap: anywhere;
}

.dd-reviews-heading {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 24px;
  margin-bottom: 20px;
}

.dd-reviews-heading .dd-section-heading {
  margin-bottom: 0;
}

.dd-review-trigger {
  flex-shrink: 0;
}

.dd-rating {
  display: flex;
  align-items: baseline;
  gap: 12px;
  font-size: 14px;
  color: #68576F;
  margin-bottom: 24px !important;
}

.dd-rating strong {
  font-size: 24px;
  color: #371847;
}

.dd-signals {
  padding: 24px;
  background: #F6F0FA;
  border-radius: 12px;
  margin-bottom: 24px;
  display: grid;
  gap: 20px;
}

.dd-signals h3 {
  font-size: 22px;
  margin-bottom: 6px;
}

.dd-signal-grid {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 16px;
}

.dd-signal-grid > div {
  padding: 16px;
  background: #FFFFFFC9;
  border: 1px solid #DED1E4;
  border-radius: 8px;
}

.dd-signal-grid dt {
  font-size: 14px;
  color: #68576F;
}

.dd-signal-grid dd {
  font-size: 24px;
  font-weight: 600;
  line-height: 1.4;
  margin-top: 6px;
}

.dd-signal-grid dd span {
  font-size: 14px;
  font-weight: 400;
}

.dd-reviews-grid {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 16px;
}

.dd-review {
  border: 1px solid #D8CBDD;
  border-radius: 12px;
  background: #fff;
  padding: 20px;
  min-width: 0;
}

.dd-review-top {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  margin-bottom: 12px;
}

.dd-review-top > span {
  font-size: 14px;
  color: #68576F;
}

.dd-review > p {
  font-size: 14px;
  line-height: 1.7;
  overflow-wrap: anywhere;
}

.dd-empty {
  padding: 24px;
  border: 1px dashed #C2AECD;
  border-radius: 12px;
  background: #FFFFFFA6;
  font-size: 14px;
  display: grid;
  gap: 8px;
}

.dd-empty p {
  color: #68576F;
}

.dd-end {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 24px;
  padding: 24px;
  border: 1px solid #CDBFD4;
  border-radius: 12px;
  background: #FFFFFFBF;
  margin-top: 48px;
}

.dd-end h2 {
  font-size: 26px;
  margin-bottom: 8px;
}

.dd-end > div {
  max-width: 760px;
}

.dd-end > .dd-button {
  flex-shrink: 0;
}

.dd-footnote {
  max-width: 800px;
  margin-top: 24px !important;
}

.dd-sr-only {
  position: absolute;
  width: 1px;
  height: 1px;
  padding: 0;
  margin: -1px;
  overflow: hidden;
  clip: rect(0, 0, 0, 0);
  white-space: nowrap;
  border: 0;
}

.dd-destination :is(a, button, summary, [tabindex]):focus-visible {
  outline: 3px solid #7843CF;
  outline-offset: 3px;
}

.dd-destination :is(a, button, summary) {
  touch-action: manipulation;
}

@media (max-width: 1099px) {
  .dd-hero {
    grid-template-columns: minmax(0, 1.6fr) minmax(300px, 1fr);
  }

  .dd-budget-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }

  .dd-highlights-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }

  .dd-overview {
    grid-template-columns: .65fr 1.35fr;
    gap: 24px;
  }

  .dd-quick-facts {
    grid-template-columns: repeat(3, minmax(0, 1fr));
  }

  .dd-reviews-grid {
    grid-template-columns: 1fr;
  }

  .dd-end {
    align-items: flex-start;
    flex-direction: column;
  }
}

@media (max-width: 899px) {
  .dd-hero {
    grid-template-columns: 1fr;
  }

  .dd-gallery > div > div:first-child {
    min-height: 380px;
  }

  .dd-choice {
    gap: 14px;
  }

  .dd-quick-facts {
    grid-template-columns: 1fr;
  }

  .dd-overview {
    grid-template-columns: 1fr;
  }

  .dd-practical-grid {
    grid-template-columns: 1fr;
  }

  .dd-months-content [data-slot="card-content"] > div {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}

@media (max-width: 599px) {
  .dd-container {
    padding: 16px 20px 48px;
  }

  .dd-title-block {
    padding: 16px 0 24px;
  }

  .dd-title-block h1 {
    font-size: 40px;
  }

  .dd-tagline {
    font-size: 18px;
  }

  .dd-gallery > div > div:first-child {
    min-height: 300px;
  }

  .dd-gallery button[aria-label^="Voir"] {
    height: 56px;
  }

  .dd-choice {
    padding: 20px;
  }

  .dd-choice h2 {
    font-size: 26px;
  }

  .dd-quick-fact {
    padding: 16px;
  }

  .dd-quick-fact dd {
    font-size: 16px;
  }

  .dd-jump-nav {
    gap: 4px 16px;
  }

  .dd-section {
    margin-top: 36px;
  }

  .dd-section-heading h2,
  .dd-overview h2 {
    font-size: 26px;
  }

  .dd-section-heading {
    margin-bottom: 20px;
  }

  .dd-overview {
    gap: 20px;
  }

  .dd-highlights-grid,
  .dd-budget-grid {
    grid-template-columns: 1fr;
  }

  .dd-highlight,
  .dd-practical-card {
    padding: 20px;
  }

  .dd-budget-card {
    padding: 20px;
  }

  .dd-highlight h3 {
    font-size: 23px;
  }

  .dd-reviews-heading {
    flex-direction: column;
    align-items: flex-start;
    gap: 16px;
  }

  .dd-signals {
    padding: 20px;
  }

  .dd-signal-grid {
    grid-template-columns: 1fr;
    gap: 8px;
  }

  .dd-signal-grid > div {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 12px;
    padding: 12px 16px;
  }

  .dd-signal-grid dd {
    margin-top: 0;
  }

  .dd-months-content [data-slot="card-content"] > div {
    grid-template-columns: 1fr;
  }

  .dd-months-content [data-slot="card-title"] {
    font-size: 23px;
  }

  .dd-map-frame iframe {
    height: 260px;
  }

  .dd-end {
    padding: 20px;
  }

  .dd-end h2 {
    font-size: 24px;
  }

  .dd-end > .dd-button {
    width: 100%;
  }

  .dd-rating {
    flex-wrap: wrap;
  }
}

@media (prefers-reduced-motion: reduce) {
  .dd-destination * {
    transition: none !important;
    animation: none !important;
  }
}
`;
