import Link from "next/link";
import Image from "next/image";
import {
  getPublicDestinations,
  type PublicDestinationListItem,
} from "@/lib/api/public";
import { formatDailyBudgetExcludingTransport } from "@/lib/format/budget";
import { TagHoverBadge } from "@/components/public/tag-hover-badge";
import { TravelerSignalsSummary } from "@/components/public/traveler-signals-summary";

export default async function PublicDestinationsPage() {
  const destinations = await getPublicDestinations().catch(() => null);

  if (!destinations) {
    return <UnavailableCatalog retryHref="/destinations" />;
  }

  const featuredDestinations = destinations.slice(0, 3);

  return (
    <main className="catalog-page">
      <style>{catalogStyles}</style>

      <div className="catalog-container">
        <header className="catalog-header">
          <div className="catalog-header-copy">
            <p className="catalog-eyebrow">Explorer les destinations</p>

            <h1>Votre prochaine idée de voyage.</h1>

            <p className="catalog-intro">
              Comparez les ambiances et les budgets sur place. Ouvrez une fiche,
              découvrez ses particularités et gardez les pistes qui vous donnent
              envie.
            </p>

            <div className="catalog-actions">
              <Link href="/trip-intent" className="catalog-button">
                Trouver ma destination →
              </Link>

              <Link href="/guides" className="catalog-text-link">
                Explorer les guides
              </Link>
            </div>
          </div>
        </header>

        <section id="catalogue" aria-labelledby="catalog-title">
          <div className="catalog-section-header">
            <div>
              <p className="catalog-count">
                {destinations.length} destination
                {destinations.length !== 1 ? "s" : ""} dans le catalogue
              </p>

              <h2 id="catalog-title">Quelques idées pour commencer.</h2>
            </div>

            <Link
              href="/destinations/all"
              className="catalog-button catalog-button-outline"
            >
              Voir tout le catalogue →
            </Link>
          </div>

          {featuredDestinations.length > 0 ? (
            <div className="catalog-grid">
              {featuredDestinations.map((destination) => (
                <DestinationCard
                  key={destination.id}
                  destination={destination}
                  tagLimit={4}
                />
              ))}
            </div>
          ) : (
            <div className="catalog-empty">
              <h3>Le catalogue se prépare.</h3>

              <p>
                Aucune destination n’est disponible pour le moment. Revenez
                bientôt découvrir les nouvelles fiches.
              </p>
            </div>
          )}
        </section>

        <aside className="catalog-prompt">
          <div>
            <h2>Une sélection plus personnelle ?</h2>

            <p>
              Précisez vos envies pour trouver les destinations qui vous
              correspondent.
            </p>
          </div>

          <Link href="/trip-intent" className="catalog-button">
            Décrire mon voyage →
          </Link>
        </aside>
      </div>
    </main>
  );
}

const CONTINENT_LABELS: Record<string, string> = {
  Europe: "Europe",
  Asia: "Asie",
  Africa: "Afrique",
  "North America": "Amérique du Nord",
  "South America": "Amérique du Sud",
  Oceania: "Océanie",
};

function formatContinent(value: string | null) {
  return value ? CONTINENT_LABELS[value] ?? value : "Région à préciser";
}

function DestinationCard({
  destination,
  tagLimit = 3,
}: {
  destination: PublicDestinationListItem;
  tagLimit?: number;
}) {
  const href = `/destinations/${encodeURIComponent(destination.slug)}`;
  const visibleTags = destination.tags.slice(0, tagLimit);
  const hiddenTags = destination.tags.length - visibleTags.length;

  return (
    <article className="catalog-card">
      <header>
        <h3>
          <Link href={href}>{destination.name}</Link>
        </h3>

        <p className="catalog-meta">
          {[destination.countryName, formatContinent(destination.continent)]
            .filter(Boolean)
            .join(" · ")}
        </p>
      </header>

      <p className="catalog-tagline">
        {destination.shortTagline || "Description bientôt disponible."}
      </p>

      <div className="catalog-overview">
        <div className="catalog-budget">
          <p>Budget sur place</p>

          <strong>
            {formatDailyBudgetExcludingTransport(
              destination.averageDailyCost,
              destination.currencyCode,
              destination.budgetLevel,
            )}
          </strong>
        </div>

        <div className="catalog-image">
          {destination.heroImageUrl ? (
            <Image
              src={destination.heroImageUrl}
              alt={destination.name}
              fill
              sizes="(max-width: 699px) 42vw, (max-width: 1099px) 21vw, 170px"
              className="catalog-photo"
            />
          ) : (
            <span>Visuel non disponible</span>
          )}
        </div>
      </div>

      {(destination.aiSignalsReviewCount ?? 0) > 0 && (
        <div className="catalog-signals">
          <TravelerSignalsSummary
            analyzedReviewCount={destination.aiSignalsReviewCount}
            vibeScore={destination.aiScoreVibe}
            priceScore={destination.aiScorePrice}
            cleanlinessScore={destination.aiScoreCleanliness}
          />
        </div>
      )}

      <div className="catalog-tags" aria-label="Styles de voyage">
        {visibleTags.length > 0 ? (
          visibleTags.map((tag, index) => {
            const descriptionId = `tag-${destination.id}-${tag.id}`;
            const showCounter =
              hiddenTags > 0 && index === visibleTags.length - 1;

            return (
              <span
                key={tag.id}
                className="catalog-tag"
                tabIndex={0}
                role="note"
                aria-label={
                  showCounter
                    ? `${tag.name}, ${hiddenTags} autres tags sur la fiche`
                    : tag.name
                }
                aria-describedby={descriptionId}
              >
                <TagHoverBadge {...tag} />

                <span
                  id={descriptionId}
                  role="tooltip"
                  className="catalog-tag-description"
                >
                  {tag.description ||
                    "Ce tag précise le style de voyage associé à cette destination."}
                </span>

                {showCounter && (
                  <span
                    className="catalog-more-tags"
                    aria-label={`${hiddenTags} autres tags sur la fiche`}
                  >
                    +{hiddenTags}
                  </span>
                )}
              </span>
            );
          })
        ) : (
          <p className="catalog-muted">Styles non renseignés.</p>
        )}
      </div>

      <footer>
        <Link href={href} className="catalog-button catalog-button-outline">
          Voir la destination <span aria-hidden="true">→</span>
        </Link>
      </footer>
    </article>
  );
}

function UnavailableCatalog({ retryHref }: { retryHref: string }) {
  return (
    <main className="catalog-page">
      <style>{catalogStyles}</style>

      <div className="catalog-container">
        <section className="catalog-empty">
          <p className="catalog-eyebrow">Le catalogue</p>

          <h1>Les destinations ne sont pas disponibles pour le moment.</h1>

          <p>Le chargement a échoué. Réessayez dans quelques instants.</p>

          <div className="catalog-actions">
            <a href={retryHref} className="catalog-button">
              Réessayer
            </a>

            <Link href="/trip-intent" className="catalog-text-link">
              Trouver ma destination →
            </Link>
          </div>
        </section>
      </div>
    </main>
  );
}

const catalogStyles = `
  .catalog-page {
    min-height:100vh;
    color:#371847;
    font:16px/1.5 var(--font-inter,Arial),sans-serif;
  }

  .catalog-page *,
  .catalog-page *::before,
  .catalog-page *::after {
    box-sizing:border-box;
  }

  .catalog-page h1,
  .catalog-page h2,
  .catalog-page h3,
  .catalog-page p,
  .catalog-page ul {
    margin:0;
  }

  .catalog-page h1,
  .catalog-page h2,
  .catalog-page h3 {
    font-family:var(--font-playfair,Georgia),serif;
    font-weight:600;
    letter-spacing:-.025em;
    line-height:1.2;
  }

  .catalog-page h1 { font-size:clamp(36px,4vw,52px); max-width:900px; }
  .catalog-page h2 { font-size:30px; }
  .catalog-page h3 { font-size:28px; overflow-wrap:anywhere; }
  .catalog-page a { color:inherit; text-decoration:none; }

  .catalog-page a:focus-visible,
  .catalog-page select:focus-visible,
  .catalog-page button:focus-visible,
  .catalog-tag:focus-visible {
    outline:3px solid #7843CF;
    outline-offset:4px;
  }

  .catalog-container { max-width:1280px; margin:auto; padding:32px 32px 64px; }
  .catalog-header { display:flex; align-items:flex-end; justify-content:space-between; gap:32px; margin-bottom:32px; }
  .catalog-header-copy { min-width:0; }

  .catalog-eyebrow,
  .catalog-muted,
  .catalog-meta,
  .catalog-count {
    color:#68576F;
    font-size:14px;
  }

  .catalog-eyebrow { margin-bottom:12px!important; font-weight:600; }
  .catalog-intro { max-width:720px; margin-top:16px!important; color:#68576F; font-size:18px; line-height:1.7; }
  .catalog-actions { display:flex; align-items:center; flex-wrap:wrap; gap:12px; margin-top:24px; }

  .catalog-button,
  .catalog-text-link {
    display:inline-flex;
    min-height:44px;
    align-items:center;
    justify-content:center;
    gap:12px;
    font:600 14px/1.4 var(--font-inter,Arial),sans-serif;
  }

  .catalog-button { padding:12px 20px; border:1px solid #371847; border-radius:8px; background:#371847; color:white!important; cursor:pointer; text-align:center; }
  .catalog-button:hover { background:#4D285D; }
  .catalog-button-outline { background:white; border-color:#927E9B; color:#371847!important; }
  .catalog-button-outline:hover { background:#F6EFFA; }
  .catalog-text-link { text-decoration:underline!important; text-underline-offset:4px; }

  .catalog-section-header,
  .catalog-results-header {
    display:flex;
    align-items:flex-end;
    justify-content:space-between;
    flex-wrap:wrap;
    gap:16px;
    margin-bottom:24px;
  }

  .catalog-section-header .catalog-count { margin-bottom:8px; }
  .catalog-results-header { margin-top:32px; }
  .catalog-results-header .catalog-count { margin-top:8px; }
  .catalog-grid { display:grid; grid-template-columns:repeat(3,minmax(0,1fr)); gap:24px; }

  .catalog-card {
    display:flex;
    flex-direction:column;
    min-width:0;
    gap:16px;
    padding:24px;
    border:1px solid #D8CBDD;
    border-radius:12px;
    background:white;
  }

  @supports (grid-template-rows: subgrid) {
    @media (min-width: 700px) {
      .catalog-grid > .catalog-card { display:grid; grid-row:span 7; grid-template-rows:subgrid; align-items:start; }
      .catalog-card > header { display:grid; grid-row:span 2; grid-template-rows:subgrid; row-gap:0; align-items:start; }
      .catalog-card > header > h3 { grid-row:1; }
      .catalog-card > header > p { grid-row:2; }
      .catalog-card > .catalog-tagline { grid-row:3; }
      .catalog-card > .catalog-overview { grid-row:4; }
      .catalog-card > .catalog-signals { grid-row:5; }
      .catalog-card > .catalog-tags { grid-row:6; }
      .catalog-card > footer { grid-row:7; margin-top:0; }
    }
  }

  .catalog-card h3 a { display:inline-flex; align-items:center; min-height:44px; }
  .catalog-card h3 a:hover { text-decoration:underline; text-underline-offset:5px; }
  .catalog-meta { margin-top:4px!important; }
  .catalog-tagline { color:#68576F; font-size:14px; line-height:1.7; overflow-wrap:anywhere; }

  .catalog-overview { display:grid; grid-template-columns:minmax(0,1.1fr) minmax(0,1fr); gap:12px; }
  .catalog-budget { min-height:132px; padding:12px; border-radius:8px; background:#F8F4FA; }
  .catalog-budget p { color:#68576F; font-size:14px; margin-bottom:8px; }
  .catalog-budget strong { display:block; font-size:16px; line-height:1.6; overflow-wrap:anywhere; }

  .catalog-image {
    position:relative;
    min-height:132px;
    border-radius:8px;
    overflow:hidden;
    background:#F5EFE9;
    display:flex;
    align-items:center;
    justify-content:center;
  }

  .catalog-image>span { padding:16px; color:#68576F; text-align:center; font-size:14px; }
  .catalog-photo { object-fit:cover; }

  .catalog-signals>div { min-height:0; padding:12px; border:1px solid #E4D7E9; border-radius:8px; background:#F8F4FA; color:#371847; font-size:14px; }
  .catalog-signals>div>div:first-child { display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:8px; }
  .catalog-signals>div>div:first-child>div { display:flex; align-items:center; gap:6px; color:#371847; font-size:14px; font-weight:600; }
  .catalog-signals svg { width:16px; height:16px; flex-shrink:0; }
  .catalog-signals>div>div:first-child>span { padding:0; background:transparent; color:#68576F; font-size:14px; }
  .catalog-signals>div>div:last-child { display:grid; grid-template-columns:repeat(3,minmax(0,1fr)); gap:8px; margin-top:12px; }
  .catalog-signals>div>div:last-child>div { padding:0; background:transparent; text-align:center; }
  .catalog-signals p:first-child { font-size:14px; font-weight:400; line-height:1.5; text-transform:none; letter-spacing:normal; color:#68576F; }
  .catalog-signals p:last-child { margin-top:4px; font-size:16px; font-weight:600; color:#371847; }

  .catalog-tags {
    position:relative;
    display:flex;
    flex-wrap:wrap;
    gap:4px 8px;
    align-items:center;
  }

  .catalog-tag {
    position:static;
    display:inline-flex;
    align-items:center;
    gap:8px;
    min-width:0;
    min-height:44px;
    max-width:100%;
    border-radius:6px;
    cursor:help;
  }

  .catalog-tag>span:first-child {
    display:inline-flex;
    max-width:100%;
    min-width:0;
  }

  .catalog-tag [data-slot="badge"] {
    height:auto;
    max-width:100%;
    padding:4px 8px;
    border:0;
    border-radius:6px;
    background:#EEE4F9;
    color:#371847;
    white-space:normal;
    overflow:visible;
    overflow-wrap:anywhere;
    font-size:14px;
    line-height:1.5;
  }

  .catalog-tag-description {
    display:none;
    position:absolute;
    z-index:5;
    left:0;
    bottom:calc(100% + 8px);
    width:260px;
    max-width:100%;
    overflow-wrap:anywhere;
    padding:12px;
    border:1px solid #927E9B;
    border-radius:8px;
    background:white;
    font-size:14px;
    line-height:1.6;
    box-shadow:0 4px 12px #37184714;
  }

  .catalog-tag:focus-visible .catalog-tag-description { display:block; }

  .catalog-more-tags {
    flex-shrink:0;
    white-space:nowrap;
    padding:4px 8px;
    color:#68576F;
    font-size:14px;
  }

  .catalog-card footer { margin-top:auto; padding-top:4px; }
  .catalog-card footer a { width:100%; }

  .catalog-prompt { display:flex; align-items:center; justify-content:space-between; gap:24px; margin-top:40px; padding:24px; border:1px solid #D8CBDD; border-radius:12px; background:#F7F0FA; }
  .catalog-prompt h2 { font-size:26px; }
  .catalog-prompt p { color:#68576F; margin-top:8px; }
  .catalog-prompt .catalog-button,
  .catalog-header>.catalog-button { flex-shrink:0; }

  .catalog-empty { padding:32px; border:1px solid #D8CBDD; border-radius:12px; background:white; }
  .catalog-empty>p:not(.catalog-eyebrow) { margin-top:16px; color:#68576F; max-width:720px; }

  .catalog-back { margin-bottom:16px; justify-content:flex-start; }
  .catalog-filters { padding:24px; border:1px solid #D8CBDD; border-radius:12px; background:white; }
  .catalog-filter-heading { display:flex; justify-content:space-between; align-items:center; gap:16px; margin-bottom:16px; }
  .catalog-filter-heading h2 { font:600 16px/1.5 var(--font-inter,Arial),sans-serif; letter-spacing:normal; }
  .catalog-filter-grid { display:grid; grid-template-columns:repeat(5,minmax(0,1fr)); gap:16px; }
  .catalog-field { display:grid; gap:8px; min-width:0; font-size:14px; }
  .catalog-field select { width:100%; min-width:0; height:48px; padding:0 12px; border:1px solid #927E9B; border-radius:8px; background:white; color:#371847; font:14px var(--font-inter,Arial),sans-serif; }
  .catalog-filter-footer { display:flex; align-items:center; justify-content:space-between; flex-wrap:wrap; gap:16px; margin-top:20px; }

  .catalog-pagination { margin-top:32px; }
  .catalog-pagination ul { display:flex; align-items:center; justify-content:center; flex-wrap:wrap; gap:8px; padding:0; list-style:none; }
  .catalog-pagination a,
  .catalog-pagination span { display:inline-flex; align-items:center; justify-content:center; min-width:44px; min-height:44px; padding:8px 12px; font-size:14px; border-radius:8px; }
  .catalog-pagination a { border:1px solid #927E9B; background:white; }
  .catalog-pagination a:hover { background:#F6EFFA; }
  .catalog-pagination a[aria-current="page"] { background:#371847; border-color:#371847; color:white; }
  .catalog-pagination span[aria-disabled] { color:#68576F; }

  @media(max-width:1099px) {
    .catalog-grid { grid-template-columns:repeat(2,minmax(0,1fr)); }
    .catalog-filter-grid { grid-template-columns:repeat(3,minmax(0,1fr)); }
    .catalog-header { align-items:flex-start; flex-direction:column; gap:20px; }
  }

  @media(max-width:699px) {
    .catalog-container { padding:24px 20px 48px; }
    .catalog-grid { grid-template-columns:minmax(0,1fr); }
    .catalog-filter-grid { grid-template-columns:repeat(2,minmax(0,1fr)); }
    .catalog-card { padding:20px; }
    .catalog-prompt { align-items:flex-start; flex-direction:column; }
    .catalog-page h2 { font-size:28px; }
    .catalog-empty { padding:24px; }
  }

  @media(max-width:449px) {
    .catalog-filter-grid { grid-template-columns:minmax(0,1fr); }
    .catalog-filters { padding:20px; }
  }

  @media(prefers-reduced-motion:reduce) {
    .catalog-page *,
    .catalog-page *::before,
    .catalog-page *::after {
      transition:none!important;
      animation:none!important;
    }
  }
`;
