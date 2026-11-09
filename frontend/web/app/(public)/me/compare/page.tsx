"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import {
  getPublicDestinations,
  type PublicDestinationListItem,
} from "@/lib/api/public";
import { getMyWishlist, type WishlistItem } from "@/lib/api/me";
import { clearAuthToken, getAuthToken } from "@/lib/auth/session";
import { formatDailyBudgetExcludingTransport } from "@/lib/format/budget";
import { PageLoader } from "@/components/public/page-loader";

type ComparedDestination = {
  wishlistItem: WishlistItem;
  destination: PublicDestinationListItem | null;
};

const LOGIN_HREF = "/login?next=/me/compare";
const MAX_SELECTION = 3;

const CONTINENTS: Record<string, string> = {
  Europe: "Europe",
  Asia: "Asie",
  Africa: "Afrique",
  "North America": "Amérique du Nord",
  "South America": "Amérique du Sud",
  Oceania: "Océanie",
};

function formatSafety(value: string | null | undefined) {
  const labels: Record<string, string> = {
    low: "À préparer avec soin",
    medium: "Rassurant",
    high: "Très rassurant",
  };

  return labels[value ?? ""] ?? value ?? "À préciser";
}

function formatPlace(item: ComparedDestination) {
  const country =
    item.wishlistItem.countryName ?? item.destination?.countryName;
  const continent = item.destination?.continent;

  return (
    country ??
    (continent
      ? (CONTINENTS[continent] ?? continent)
      : "Destination à découvrir")
  );
}

function formatBudget(item: ComparedDestination) {
  return item.destination
    ? formatDailyBudgetExcludingTransport(
        item.destination.averageDailyCost,
        item.destination.currencyCode,
        item.destination.budgetLevel,
      )
    : "À préciser";
}

function Signal({
  value,
}: {
  value: number | null | undefined;
}) {
  if (typeof value !== "number" || !Number.isFinite(value)) {
    return <span className="cp-muted">Non disponible</span>;
  }

  const width = Math.max(0, Math.min(100, value));

  return (
    <div className="cp-signal">
      <p>
        <strong>{Math.round(value)}</strong>
        <span className="cp-muted">/100</span>
      </p>

      <div className="cp-meter" aria-hidden="true">
        <span style={{ width: `${width}%` }} />
      </div>
    </div>
  );
}

export default function MeComparePage() {
  const router = useRouter();

  const [wishlist, setWishlist] = useState<WishlistItem[]>([]);
  const [destinations, setDestinations] = useState<
    PublicDestinationListItem[]
  >([]);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState(false);
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    let active = true;

    async function load() {
      const token = getAuthToken();

      if (!token) {
        router.push(LOGIN_HREF);
        return;
      }

      setIsLoading(true);
      setLoadError(false);

      try {
        const [items, publicDestinations] = await Promise.all([
          getMyWishlist(token),
          getPublicDestinations(),
        ]);

        if (active) {
          setWishlist(items);
          setDestinations(publicDestinations);
          setSelectedIds(
            items
              .slice(0, MAX_SELECTION)
              .map((item) => item.destinationId),
          );
        }
      } catch {
        if (active) setLoadError(true);
      } finally {
        if (active) setIsLoading(false);
      }
    }

    void load();

    return () => {
      active = false;
    };
  }, [router, reloadKey]);

  const available = useMemo<ComparedDestination[]>(
    () =>
      wishlist.map((wishlistItem) => ({
        wishlistItem,
        destination:
          destinations.find(
            (entry) => entry.id === wishlistItem.destinationId,
          ) ??
          destinations.find(
            (entry) => entry.slug === wishlistItem.destinationSlug,
          ) ??
          null,
      })),
    [wishlist, destinations],
  );

  const compared = useMemo(
    () =>
      available.filter((item) =>
        selectedIds.includes(item.wishlistItem.destinationId),
      ),
    [available, selectedIds],
  );

  function toggleDestination(id: string) {
    setSelectedIds((current) =>
      current.includes(id)
        ? current.filter((entry) => entry !== id)
        : current.length < MAX_SELECTION
          ? [...current, id]
          : current,
    );
  }

  function reconnect() {
    clearAuthToken();
    router.push(LOGIN_HREF);
  }

  if (isLoading) {
    return <PageLoader label="Chargement de votre comparateur..." />;
  }

  return (
    <main className="cp-page">
      <style>{STYLES}</style>

      <div className="cp-container">
        <Link className="cp-back" href="/me">
          ← Retour à mon espace
        </Link>

        <header className="cp-header">
          <div>
            <p className="cp-eyebrow">
              Votre espace · Comparateur
            </p>

            <h1>Vos destinations, côte à côte.</h1>

            <p className="cp-intro cp-muted">
              Budget, période, ambiance : mettez vos envies en perspective
              et trouvez les différences qui comptent pour vous.
            </p>
          </div>

          <Link className="cp-button" href="/me/wishlist">
            Gérer ma shortlist
            <span aria-hidden="true">→</span>
          </Link>
        </header>

        {loadError ? (
          <section
            className="cp-empty"
            aria-labelledby="cp-error-title"
          >
            <p className="cp-eyebrow">Chargement interrompu</p>

            <h2 id="cp-error-title">
              Le comparateur n’a pas pu être chargé.
            </h2>

            <p className="cp-muted">
              Réessayez dans un instant. Si votre session a expiré,
              reconnectez-vous pour retrouver vos sauvegardes.
            </p>

            <div className="cp-actions">
              <button
                className="cp-button cp-primary"
                type="button"
                onClick={() => setReloadKey((key) => key + 1)}
              >
                Réessayer
              </button>

              <button
                className="cp-button"
                type="button"
                onClick={reconnect}
              >
                Me reconnecter
              </button>
            </div>
          </section>
        ) : wishlist.length < 2 ? (
          <section
            className="cp-empty"
            aria-labelledby="cp-empty-title"
          >
            <p className="cp-eyebrow">
              Une sélection à faire grandir
            </p>

            <h2 id="cp-empty-title">
              Deux idées, c’est le début d’un choix.
            </h2>

            <p className="cp-muted">
              {wishlist.length === 1
                ? "Vous avez une destination sauvegardée."
                : "Vous n’avez encore aucune destination sauvegardée."}{" "}
              Gardez au moins deux destinations dans votre shortlist pour
              les comparer ici.
            </p>

            <div className="cp-actions">
              <Link
                className="cp-button cp-primary"
                href="/destinations"
              >
                Explorer les destinations
                <span aria-hidden="true">→</span>
              </Link>

              <Link className="cp-button" href="/trip-intent">
                Trouver où partir
              </Link>
            </div>
          </section>
        ) : (
          <>
            <section
              className="cp-picker"
              aria-labelledby="cp-picker-title"
            >
              <div className="cp-picker-heading">
                <div>
                  <h2 id="cp-picker-title">
                    Quelles pistes souhaitez-vous départager ?
                  </h2>

                  <p className="cp-small cp-muted">
                    {wishlist.length} destination
                    {wishlist.length > 1 ? "s" : ""} dans votre
                    shortlist.
                  </p>
                </div>

                <p
                  className="cp-count"
                  role="status"
                  aria-live="polite"
                >
                  {selectedIds.length} / {MAX_SELECTION} sélectionnée
                  {selectedIds.length > 1 ? "s" : ""}
                </p>
              </div>

              <div
                className="cp-choices"
                role="group"
                aria-labelledby="cp-picker-title"
                aria-describedby="cp-selection-help"
              >
                {available.map(({ wishlistItem }) => {
                  const selected = selectedIds.includes(
                    wishlistItem.destinationId,
                  );

                  const full =
                    !selected &&
                    selectedIds.length >= MAX_SELECTION;

                  return (
                    <button
                      className="cp-choice"
                      key={wishlistItem.id}
                      type="button"
                      aria-pressed={selected}
                      disabled={full}
                      onClick={() =>
                        toggleDestination(wishlistItem.destinationId)
                      }
                    >
                      <span
                        className="cp-check"
                        aria-hidden="true"
                      >
                        {selected ? "✓" : "+"}
                      </span>

                      {wishlistItem.destinationName}
                    </button>
                  );
                })}
              </div>

              <p
                className="cp-small cp-muted"
                id="cp-selection-help"
              >
                {selectedIds.length >= MAX_SELECTION
                  ? "Trois destinations maximum : désélectionnez-en une pour en choisir une autre."
                  : "Sélectionnez jusqu’à trois destinations. Cliquez sur un choix actif pour le retirer du comparatif."}
              </p>
            </section>

            {compared.length === 0 ? (
              <section
                className="cp-empty"
                aria-labelledby="cp-none-title"
              >
                <h2 id="cp-none-title">
                  À vous de choisir vos pistes.
                </h2>

                <p className="cp-muted">
                  Sélectionnez deux ou trois destinations ci-dessus pour
                  les comparer côte à côte.
                </p>
              </section>
            ) : (
              <>
                <div className="cp-table-heading">
                  <div>
                    <p className="cp-eyebrow">
                      Les repères pour décider
                    </p>
                    <h2>Ce qui les distingue</h2>
                  </div>

                  <p className="cp-small cp-muted">
                    {compared.length === 1
                      ? "Ajoutez une deuxième destination pour comparer."
                      : "Pas de classement automatique : le choix vous appartient."}
                  </p>
                </div>

                <p className="cp-budget-note cp-small cp-muted">
                  Budgets moyens généraux sur place, hors transport international
                  aller-retour. Ils ne reprennent pas le profil budgétaire
                  de votre dernière recherche. Les équivalents en euros
                  sont indicatifs.
                </p>

                <ComparisonTable items={compared} />

                <footer className="cp-end">
                  <div>
                    <h2>Besoin d’affiner avec vos envies ?</h2>

                    <p className="cp-muted">
                      La shortlist garde vos idées. Une nouvelle recherche
                      les remet en perspective avec votre budget, votre
                      période et votre style de voyage.
                    </p>
                  </div>

                  <Link
                    className="cp-button cp-primary"
                    href="/trip-intent"
                  >
                    Trouver où partir
                    <span aria-hidden="true">→</span>
                  </Link>
                </footer>

                <p className="cp-footnote cp-small cp-muted">
                  Informations indicatives : vérifiez les prix, les
                  formalités et les conditions locales avant de réserver.
                </p>
              </>
            )}
          </>
        )}
      </div>
    </main>
  );
}

function ComparisonTable({
  items,
}: {
  items: ComparedDestination[];
}) {
  return (
    <div
      className="cp-table-scroll"
      role="region"
      aria-label="Tableau comparatif des destinations"
      tabIndex={0}
    >
      <table className="cp-table">
        <caption className="cp-sr-only">
          Comparaison de{" "}
          {items
            .map((item) => item.wishlistItem.destinationName)
            .join(", ")}
          . Budgets moyens généraux hors transport aller-retour.
        </caption>

        <colgroup>
          <col className="cp-label-col" />
          {items.map((item) => (
            <col key={item.wishlistItem.id} />
          ))}
        </colgroup>

        <thead>
          <tr>
            <th scope="col">
              <span className="cp-small cp-muted">
                Vos critères
              </span>
            </th>

            {items.map((item) => (
              <th scope="col" key={item.wishlistItem.id}>
                <p className="cp-place">{formatPlace(item)}</p>

                <Link
                  className="cp-destination-name"
                  href={`/destinations/${encodeURIComponent(
                    item.wishlistItem.destinationSlug,
                  )}`}
                >
                  {item.wishlistItem.destinationName}
                </Link>

                {item.destination?.shortTagline && (
                  <p className="cp-tagline">
                    {item.destination.shortTagline}
                  </p>
                )}

                {!item.destination && (
                  <p className="cp-tagline">
                    Informations détaillées indisponibles. Votre
                    sauvegarde et votre note restent visibles.
                  </p>
                )}
              </th>
            ))}
          </tr>
        </thead>

        <tbody>
          <ComparisonRow
            label="Budget moyen général"
            items={items}
            render={(item) => (
              <strong className="cp-budget">
                {formatBudget(item)}
              </strong>
            )}
          />

          <ComparisonRow
            label="Période conseillée"
            items={items}
            render={(item) =>
              item.destination?.bestPeriod ?? "À préciser"
            }
          />

          <ComparisonRow
            label="Repère de sérénité"
            items={items}
            render={(item) =>
              formatSafety(item.destination?.safetyLevel)
            }
          />

          <ComparisonRow
            label="Ce qui la caractérise"
            items={items}
            render={(item) =>
              item.destination?.tags.length ? (
                <div className="cp-tags">
                  {item.destination.tags.slice(0, 4).map((tag) => (
                    <span className="cp-tag" key={tag.id}>
                      {tag.name}
                    </span>
                  ))}
                </div>
              ) : (
                <span className="cp-muted">À préciser</span>
              )
            }
          />

          <tr className="cp-group-row">
            <th colSpan={items.length + 1}>
              <strong>Le regard des voyageurs</strong>
              <p>
                Scores issus des avis analysés, pas un score de match ni
                une note globale. Un signal absent n’est pas un score nul.
              </p>
            </th>
          </tr>

          <ComparisonRow
            label="Avis analysés"
            items={items}
            render={(item) =>
              item.destination?.aiSignalsReviewCount ? (
                `${item.destination.aiSignalsReviewCount} avis`
              ) : (
                <span className="cp-muted">Non disponible</span>
              )
            }
          />

          <ComparisonRow
            label="Ambiance"
            items={items}
            render={(item) => (
              <Signal value={item.destination?.aiScoreVibe} />
            )}
          />

          <ComparisonRow
            label="Prix perçu"
            items={items}
            render={(item) => (
              <Signal value={item.destination?.aiScorePrice} />
            )}
          />

          <ComparisonRow
            label="Propreté"
            items={items}
            render={(item) => (
              <Signal value={item.destination?.aiScoreCleanliness} />
            )}
          />

          <ComparisonRow
            label="Votre note personnelle"
            items={items}
            render={(item) =>
              item.wishlistItem.note?.trim() ? (
                <p className="cp-personal-note">
                  {item.wishlistItem.note}
                </p>
              ) : (
                <span className="cp-muted">
                  Aucune note personnelle.
                </span>
              )
            }
          />

          <ComparisonRow
            label="Pour aller plus loin"
            items={items}
            render={(item) => (
              <Link
                className="cp-button cp-open"
                href={`/destinations/${encodeURIComponent(
                  item.wishlistItem.destinationSlug,
                )}`}
                aria-label={`Voir la fiche de ${item.wishlistItem.destinationName}`}
              >
                Voir la fiche
                <span aria-hidden="true">→</span>
              </Link>
            )}
          />
        </tbody>
      </table>
    </div>
  );
}

function ComparisonRow({
  label,
  items,
  render,
}: {
  label: string;
  items: ComparedDestination[];
  render: (item: ComparedDestination) => ReactNode;
}) {
  return (
    <tr>
      <th scope="row">{label}</th>
      {items.map((item) => (
        <td key={item.wishlistItem.id}>{render(item)}</td>
      ))}
    </tr>
  );
}

const STYLES = `
.cp-page {
  min-height: 100vh;
  color: #371847;
  font-family: var(--font-inter, Arial), sans-serif;
  font-size: 16px;
  line-height: 1.6;
}

.cp-page * {
  box-sizing: border-box;
}

:where(.cp-page) :where(h1, h2, p) {
  margin: 0;
}

.cp-page :is(h1, h2) {
  font-family: var(--font-playfair, Georgia), serif;
  font-weight: 600;
  line-height: 1.2;
}

.cp-page a {
  color: inherit;
  text-decoration: none;
}

:where(.cp-page) button {
  font: inherit;
  color: inherit;
}

.cp-container {
  max-width: 1280px;
  margin: auto;
  padding: 24px 32px 64px;
}

.cp-page .cp-muted {
  color: #68576F;
}

.cp-page .cp-small {
  font-size: 14px;
  line-height: 1.5;
}

.cp-eyebrow {
  font-size: 14px;
  font-weight: 600;
  color: #68576F;
}

.cp-back {
  display: inline-flex;
  align-items: center;
  min-height: 44px;
  font-size: 14px;
}

.cp-header {
  display: flex;
  align-items: flex-end;
  justify-content: space-between;
  gap: 32px;
  padding: 24px 0 32px;
}

.cp-header > div {
  display: grid;
  gap: 16px;
  max-width: 820px;
}

.cp-header h1 {
  font-size: clamp(40px, 4.5vw, 56px);
  letter-spacing: -.025em;
  overflow-wrap: anywhere;
}

.cp-intro {
  font-size: 18px;
  line-height: 1.6;
  max-width: 760px;
}

.cp-header > .cp-button {
  flex-shrink: 0;
  margin-bottom: 4px;
}

.cp-button {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 12px;
  min-height: 44px;
  padding: 12px 16px;
  border: 1px solid #927E9B;
  border-radius: 8px;
  background: #fff;
  font-size: 14px;
  font-weight: 600;
  line-height: 1.4;
  text-align: center;
  cursor: pointer;
  transition: background-color .15s;
}

.cp-button:hover {
  background: #F2EAF8;
}

.cp-primary {
  background: #371847;
  border-color: #371847;
  color: #fff !important;
}

.cp-primary:hover {
  background: #512364;
}

.cp-actions {
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
  margin-top: 8px;
}

.cp-picker {
  padding: 24px;
  border: 1px solid #D8CBDD;
  border-radius: 12px;
  background: #FFFFFFBF;
  margin-bottom: 32px;
}

.cp-picker-heading {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 24px;
}

.cp-picker-heading > div {
  display: grid;
  gap: 8px;
}

.cp-picker h2 {
  font-size: 24px;
}

.cp-count {
  font-size: 14px;
  font-weight: 600;
  flex-shrink: 0;
}

.cp-choices {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
  margin: 20px 0 16px;
}

.cp-choice {
  display: inline-flex;
  align-items: center;
  gap: 10px;
  min-height: 44px;
  padding: 10px 14px;
  border: 1px solid #927E9B;
  border-radius: 8px;
  background: #fff;
  color: #371847;
  font-size: 14px !important;
  line-height: 1.4 !important;
  cursor: pointer;
  transition: background-color .15s;
  overflow-wrap: anywhere;
}

.cp-choice[aria-pressed="true"] {
  background: #EEE4F9;
  border-color: #7843CF;
}

.cp-choice:hover:not(:disabled) {
  background: #F2EAF8;
}

.cp-choice:disabled {
  background: #FAF7FC;
  border-color: #D8CBDD;
  color: #68576F;
  cursor: not-allowed;
}

.cp-check {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 20px;
  flex-shrink: 0;
  font-weight: 600;
}

.cp-table-heading {
  display: flex;
  align-items: flex-end;
  justify-content: space-between;
  gap: 24px;
  margin-bottom: 16px;
}

.cp-table-heading > div {
  display: grid;
  gap: 8px;
}

.cp-table-heading h2 {
  font-size: 30px;
}

.cp-table-heading > p {
  max-width: 340px;
}

.cp-budget-note {
  max-width: 920px;
  margin-bottom: 24px !important;
}

.cp-table-scroll {
  overflow: auto;
  border: 1px solid #D8CBDD;
  border-radius: 12px;
  background: #fff;
}

.cp-table {
  width: 100%;
  min-width: 760px;
  table-layout: fixed;
  border-collapse: separate;
  border-spacing: 0;
  font-size: 14px;
  line-height: 1.6;
}

.cp-label-col {
  width: 190px;
}

.cp-table th,
.cp-table td {
  padding: 20px;
  vertical-align: top;
  text-align: left;
  border-bottom: 1px solid #E7DFEB;
  overflow-wrap: anywhere;
}

.cp-table thead th {
  padding-top: 24px;
  padding-bottom: 24px;
  background: #FAF6FC;
  font-weight: 400;
}

.cp-table thead th + th,
.cp-table td {
  border-left: 1px solid #E7DFEB;
}

.cp-table tbody th[scope="row"] {
  font-weight: 500;
  color: #68576F;
  background: #FFFDFC;
}

.cp-table tbody tr:last-child :is(th, td) {
  border-bottom: 0;
}

.cp-place {
  font-size: 14px;
  color: #68576F;
  margin-bottom: 8px !important;
}

.cp-destination-name {
  display: inline-block;
  min-height: 44px;
  font-family: var(--font-playfair, Georgia), serif;
  font-size: 26px;
  font-weight: 600;
  line-height: 1.2;
}

.cp-destination-name:hover {
  text-decoration: underline !important;
  text-underline-offset: 4px;
}

.cp-tagline {
  font-size: 14px;
  color: #68576F;
  margin-top: 12px !important;
  font-weight: 400;
}

.cp-budget {
  font-size: 16px;
  line-height: 1.6;
  font-weight: 600;
}

.cp-tags {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
}

.cp-tag {
  display: inline-flex;
  align-items: center;
  border-radius: 999px;
  padding: 4px 10px;
  background: #EEE4F9;
  color: #371847;
  font-size: 14px;
  line-height: 1.4;
}

.cp-group-row th {
  background: #F6F0FA;
  padding: 16px 20px;
  font-weight: 400;
}

.cp-group-row strong {
  font-size: 16px;
  font-weight: 600;
}

.cp-group-row p {
  font-size: 14px;
  color: #68576F;
  margin-top: 6px !important;
  max-width: 900px;
}

.cp-signal {
  display: grid;
  gap: 8px;
  max-width: 200px;
}

.cp-signal strong {
  font-size: 18px;
  font-weight: 600;
}

.cp-meter {
  height: 6px;
  border-radius: 99px;
  overflow: hidden;
  background: #EEE7F3;
}

.cp-meter > span {
  display: block;
  height: 100%;
  background: #9470C6;
  border-radius: 99px;
}

.cp-personal-note {
  white-space: pre-wrap;
}

.cp-open {
  width: 100%;
  justify-content: space-between;
}

.cp-end {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 24px;
  padding: 24px;
  border: 1px solid #CDBFD4;
  border-radius: 12px;
  background: #FFFFFFBF;
  margin-top: 32px;
}

.cp-end > div {
  max-width: 760px;
}

.cp-end h2 {
  font-size: 26px;
  margin-bottom: 8px;
}

.cp-end > .cp-button {
  flex-shrink: 0;
}

.cp-footnote {
  margin-top: 24px !important;
  max-width: 800px;
}

.cp-empty {
  display: grid;
  gap: 16px;
  padding: 32px;
  border: 1px dashed #C2AECD;
  border-radius: 12px;
  background: #FFFFFFBF;
}

.cp-empty h2 {
  font-size: 32px;
  max-width: 800px;
}

.cp-empty > p {
  max-width: 740px;
}

.cp-sr-only {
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

.cp-page :is(a, button, [tabindex]):focus-visible {
  outline: 3px solid #7843CF;
  outline-offset: 3px;
}

.cp-page :is(a, button) {
  touch-action: manipulation;
}

@media (max-width: 1099px) {
  .cp-header {
    align-items: flex-start;
    flex-direction: column;
    gap: 24px;
  }

  .cp-table :is(th, td) {
    padding: 16px;
  }

  .cp-label-col {
    width: 170px;
  }

  .cp-end {
    align-items: flex-start;
    flex-direction: column;
  }
}

@media (max-width: 799px) {
  .cp-picker-heading,
  .cp-table-heading {
    align-items: flex-start;
    flex-direction: column;
    gap: 12px;
  }

  .cp-table-heading > p {
    max-width: none;
  }
}

@media (max-width: 599px) {
  .cp-container {
    padding: 16px 20px 48px;
  }

  .cp-header {
    padding-top: 20px;
  }

  .cp-header h1 {
    font-size: 40px;
  }

  .cp-picker {
    padding: 20px;
  }

  .cp-picker h2 {
    font-size: 23px;
  }

  .cp-table-heading h2 {
    font-size: 26px;
  }

  .cp-table {
    min-width: 760px;
  }

  .cp-empty {
    padding: 24px;
  }

  .cp-empty h2 {
    font-size: 28px;
  }

  .cp-actions {
    flex-direction: column;
  }

  .cp-end {
    padding: 20px;
  }

  .cp-end h2 {
    font-size: 24px;
  }

  .cp-end > .cp-button {
    width: 100%;
  }
}

@media (prefers-reduced-motion: reduce) {
  .cp-page * {
    transition: none !important;
    animation: none !important;
  }
}
`;
