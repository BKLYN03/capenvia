"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { deleteWishlistItem, getMyWishlist, type WishlistItem } from "@/lib/api/me";
import { clearAuthToken, getAuthToken } from "@/lib/auth/session";
import { PageLoader } from "@/components/public/page-loader";

const LOGIN_HREF = "/login?next=/me/wishlist";

export default function MeWishlistPage() {
  const router = useRouter();
  const [wishlist, setWishlist] = useState<WishlistItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState(false);
  const [reloadKey, setReloadKey] = useState(0);
  const [removingId, setRemovingId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [announcement, setAnnouncement] = useState("");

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
        const items = await getMyWishlist(token);
        if (active) setWishlist(items);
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

  const sortedWishlist = useMemo(
    () =>
      [...wishlist].sort(
        (a, b) =>
          (new Date(b.createdAt).getTime() || 0) -
          (new Date(a.createdAt).getTime() || 0),
      ),
    [wishlist],
  );

  const notesCount = sortedWishlist.filter((item) =>
    Boolean(item.note?.trim()),
  ).length;

  const canCompare = sortedWishlist.length >= 2;

  function reconnect() {
    clearAuthToken();
    router.push(LOGIN_HREF);
  }

  async function handleRemove(item: WishlistItem) {
    if (removingId) return;

    const token = getAuthToken();

    if (!token) {
      router.push(LOGIN_HREF);
      return;
    }

    setError(null);
    setAnnouncement("");
    setRemovingId(item.destinationId);

    try {
      await deleteWishlistItem(token, item.destinationId);

      setWishlist((current) =>
        current.filter(
          (entry) => entry.destinationId !== item.destinationId,
        ),
      );

      setAnnouncement(
        `${item.destinationName} a été retirée de votre shortlist.`,
      );
    } catch {
      setError(
        `Impossible de retirer ${item.destinationName}. La destination reste dans votre shortlist. Réessayez dans un instant.`,
      );
    } finally {
      setRemovingId(null);
    }
  }

  if (isLoading) {
    return <PageLoader label="Chargement de votre shortlist..." />;
  }

  return (
    <main className="wl-page">
      <style>{STYLES}</style>

      <div className="wl-container">
        <Link className="wl-back" href="/me">
          ← Retour à mon espace
        </Link>

        <header className="wl-header">
          <div>
            <p className="wl-eyebrow">Votre espace · Ma shortlist</p>

            <h1>Vos destinations sauvegardées.</h1>

            <p className="wl-intro wl-muted">
              Des idées à garder sous la main, le temps de trouver celle qui
              vous donne vraiment envie de partir.
            </p>

            {!loadError && (
              <p className="wl-count">
                {sortedWishlist.length} destination
                {sortedWishlist.length > 1 ? "s" : ""} sauvegardée
                {sortedWishlist.length > 1 ? "s" : ""}
                {notesCount > 0 && (
                  <> · {notesCount} avec une note personnelle</>
                )}
              </p>
            )}
          </div>

          {!loadError && sortedWishlist.length > 0 && (
            <div className="wl-header-actions">
              {canCompare ? (
                <Link
                  className="wl-button wl-primary"
                  href="/me/compare"
                >
                  Comparer mes destinations
                  <span aria-hidden="true">→</span>
                </Link>
              ) : (
                <p className="wl-small wl-muted">
                  Encore une destination sauvegardée et vous pourrez
                  comparer vos pistes.
                </p>
              )}

              <Link className="wl-button" href="/destinations">
                Explorer d’autres destinations
                <span aria-hidden="true">→</span>
              </Link>
            </div>
          )}
        </header>

        {loadError ? (
          <section
            className="wl-empty"
            aria-labelledby="wl-error-title"
          >
            <p className="wl-eyebrow">Chargement interrompu</p>

            <h2 id="wl-error-title">
              Votre shortlist n’a pas pu être chargée.
            </h2>

            <p className="wl-muted">
              Réessayez dans un instant. Si votre session a expiré,
              reconnectez-vous pour retrouver vos sauvegardes.
            </p>

            <div className="wl-actions">
              <button
                className="wl-button wl-primary"
                type="button"
                onClick={() => setReloadKey((key) => key + 1)}
              >
                Réessayer
              </button>

              <button
                className="wl-button"
                type="button"
                onClick={reconnect}
              >
                Me reconnecter
              </button>
            </div>
          </section>
        ) : sortedWishlist.length > 0 ? (
          <section aria-labelledby="wl-list-title">
            <div className="wl-list-heading">
              <h2 id="wl-list-title">Vos idées de voyage</h2>

              <p className="wl-small wl-muted">
                Les plus récentes en premier
              </p>
            </div>

            {error && (
              <p className="wl-error" role="alert">
                {error}
              </p>
            )}

            <div className="wl-grid">
              {sortedWishlist.map((item) => (
                <article
                  className="wl-card"
                  key={item.id}
                  aria-labelledby={`wl-${item.id}`}
                >
                  <p className="wl-small wl-muted">
                    {item.countryName ?? "Destination à découvrir"}
                  </p>

                  <h3 id={`wl-${item.id}`}>
                    {item.destinationName}
                  </h3>

                  <p className="wl-date wl-small wl-muted">
                    Ajoutée {formatRelativeDate(item.createdAt)}
                  </p>

                  {item.note?.trim() ? (
                    <div className="wl-note">
                      <p className="wl-note-label">
                        Votre note personnelle
                      </p>
                      <p>{item.note}</p>
                    </div>
                  ) : (
                    <p className="wl-no-note wl-small wl-muted">
                      Aucune note personnelle.
                    </p>
                  )}

                  <div className="wl-card-actions">
                    <Link
                      className="wl-button wl-primary"
                      href={`/destinations/${encodeURIComponent(
                        item.destinationSlug,
                      )}`}
                      aria-label={`Voir la fiche de ${item.destinationName}`}
                    >
                      Voir la fiche
                      <span aria-hidden="true">→</span>
                    </Link>

                    <button
                      className="wl-remove"
                      type="button"
                      disabled={removingId !== null}
                      aria-label={`Retirer ${item.destinationName} de la shortlist`}
                      onClick={() => void handleRemove(item)}
                    >
                      {removingId === item.destinationId
                        ? "Retrait…"
                        : "Retirer"}
                    </button>
                  </div>
                </article>
              ))}
            </div>

            <p className="wl-footnote wl-small wl-muted">
              Une sauvegarde garde simplement une idée de côté. Elle ne
              réserve rien et ne vous engage pas.
            </p>
          </section>
        ) : (
          <section
            className="wl-empty"
            aria-labelledby="wl-empty-title"
          >
            <p className="wl-eyebrow">
              Tout commence par une envie
            </p>

            <h2 id="wl-empty-title">
              Votre prochaine idée de voyage vous attend.
            </h2>

            <p className="wl-muted">
              Sauvegardez les destinations qui vous attirent depuis leurs
              fiches ou vos résultats. Vous les retrouverez ici, puis
              pourrez en comparer jusqu’à trois.
            </p>

            <div className="wl-actions">
              <Link
                className="wl-button wl-primary"
                href="/trip-intent"
              >
                Trouver où partir
                <span aria-hidden="true">→</span>
              </Link>

              <Link className="wl-button" href="/destinations">
                Explorer les destinations
              </Link>
            </div>
          </section>
        )}

        <p
          className="wl-sr-only"
          role="status"
          aria-live="polite"
        >
          {announcement}
        </p>
      </div>
    </main>
  );
}

function formatRelativeDate(value: string | null | undefined) {
  if (!value) return "à une date inconnue";

  const date = new Date(value);

  if (!Number.isFinite(date.getTime())) {
    return "à une date inconnue";
  }

  const elapsed = Date.now() - date.getTime();
  const minutes = Math.floor(elapsed / 60000);

  if (elapsed >= 0 && minutes < 1) return "à l’instant";
  if (elapsed >= 0 && minutes < 60) return `il y a ${minutes} min`;

  if (elapsed >= 0 && minutes < 1440) {
    return `il y a ${Math.floor(minutes / 60)} h`;
  }

  if (elapsed >= 0 && minutes < 10080) {
    return `il y a ${Math.floor(minutes / 1440)} j`;
  }

  return `le ${date.toLocaleDateString("fr-FR", {
    day: "numeric",
    month: "short",
    year: "numeric",
  })}`;
}

const STYLES = `
.wl-page {
  min-height: 100vh;
  color: #371847;
  font-family: var(--font-inter, Arial), sans-serif;
  font-size: 16px;
  line-height: 1.6;
}

.wl-page * {
  box-sizing: border-box;
}

:where(.wl-page) :where(h1, h2, h3, p) {
  margin: 0;
}

.wl-page :is(h1, h2, h3) {
  font-family: var(--font-playfair, Georgia), serif;
  font-weight: 600;
  line-height: 1.2;
}

.wl-page a {
  color: inherit;
  text-decoration: none;
}

:where(.wl-page) button {
  font: inherit;
  color: inherit;
}

.wl-container {
  max-width: 1280px;
  margin: auto;
  padding: 24px 32px 64px;
}

.wl-page .wl-muted {
  color: #68576F;
}

.wl-page .wl-small {
  font-size: 14px;
  line-height: 1.5;
}

.wl-eyebrow {
  font-size: 14px;
  font-weight: 600;
  color: #68576F;
}

.wl-back {
  display: inline-flex;
  align-items: center;
  min-height: 44px;
  font-size: 14px;
}

.wl-header {
  display: grid;
  grid-template-columns: minmax(0, 1fr) 290px;
  align-items: end;
  gap: 40px;
  padding: 24px 0 36px;
  border-bottom: 1px solid #D8CBDD;
  margin-bottom: 32px;
}

.wl-header > div:first-child {
  display: grid;
  gap: 16px;
}

.wl-header h1 {
  font-size: clamp(40px, 4.5vw, 56px);
  letter-spacing: -.025em;
  max-width: 840px;
  overflow-wrap: anywhere;
}

.wl-intro {
  max-width: 740px;
  font-size: 18px;
  line-height: 1.6;
}

.wl-count {
  font-size: 14px;
  font-weight: 500;
}

.wl-header-actions {
  display: grid;
  gap: 12px;
}

.wl-header-actions .wl-button {
  width: 100%;
  justify-content: space-between;
}

.wl-button {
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

.wl-button:hover {
  background: #F2EAF8;
}

.wl-primary {
  background: #371847;
  border-color: #371847;
  color: #fff !important;
}

.wl-primary:hover {
  background: #512364;
}

.wl-actions {
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
  margin-top: 8px;
}

.wl-list-heading {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 24px;
  margin-bottom: 24px;
}

.wl-list-heading h2 {
  font-size: 28px;
}

.wl-grid {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 20px;
}

.wl-card {
  display: flex;
  flex-direction: column;
  min-width: 0;
  padding: 24px;
  background: #fff;
  border: 1px solid #D8CBDD;
  border-radius: 12px;
}

.wl-card h3 {
  font-size: 28px;
  margin-top: 8px;
  overflow-wrap: anywhere;
}

.wl-date {
  margin-top: 12px !important;
}

.wl-note {
  margin: 24px 0;
  border-left: 3px solid #CDB7E8;
  padding-left: 14px;
  font-size: 14px;
  line-height: 1.65;
  overflow-wrap: anywhere;
  white-space: pre-wrap;
}

.wl-note-label {
  font-weight: 600;
  margin-bottom: 8px !important;
  white-space: normal;
}

.wl-no-note {
  padding: 24px 0;
}

.wl-card-actions {
  display: flex;
  align-items: center;
  gap: 12px;
  border-top: 1px solid #E7DFEB;
  padding-top: 20px;
  margin-top: auto;
}

.wl-card-actions > .wl-button {
  flex: 1;
  justify-content: space-between;
}

.wl-remove {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-height: 44px;
  min-width: 64px;
  border: 0;
  border-radius: 8px;
  padding: 10px 8px;
  background: transparent;
  color: #68576F;
  font-size: 14px !important;
  cursor: pointer;
}

.wl-remove:hover:not(:disabled) {
  background: #FCEFEB;
  color: #943C39;
}

.wl-remove:disabled {
  cursor: wait;
  color: #85768B;
}

.wl-footnote {
  margin-top: 24px !important;
  max-width: 780px;
}

.wl-empty {
  display: grid;
  gap: 16px;
  padding: 32px;
  border: 1px dashed #C2AECD;
  border-radius: 12px;
  background: #FFFFFFBF;
}

.wl-empty h2 {
  font-size: 32px;
  max-width: 800px;
}

.wl-empty > p {
  max-width: 740px;
}

.wl-error {
  padding: 16px;
  background: #FCEFEB;
  color: #943C39;
  border: 1px solid #D7A3A0;
  border-radius: 8px;
  margin-bottom: 24px !important;
  font-size: 14px;
}

.wl-sr-only {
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

.wl-page :is(a, button):focus-visible {
  outline: 3px solid #7843CF;
  outline-offset: 3px;
}

.wl-page :is(a, button) {
  touch-action: manipulation;
}

@media (max-width: 1099px) {
  .wl-header {
    grid-template-columns: minmax(0, 1fr) 270px;
    gap: 24px;
  }

  .wl-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}

@media (max-width: 799px) {
  .wl-header {
    grid-template-columns: 1fr;
  }

  .wl-header-actions {
    max-width: 360px;
  }

  .wl-list-heading {
    align-items: flex-start;
    flex-direction: column;
    gap: 8px;
  }
}

@media (max-width: 599px) {
  .wl-container {
    padding: 16px 20px 48px;
  }

  .wl-header {
    padding-top: 20px;
  }

  .wl-header h1 {
    font-size: 40px;
  }

  .wl-grid {
    grid-template-columns: 1fr;
  }

  .wl-card {
    padding: 20px;
  }

  .wl-empty {
    padding: 24px;
  }

  .wl-empty h2 {
    font-size: 28px;
  }

  .wl-actions {
    flex-direction: column;
  }

  .wl-header-actions {
    max-width: none;
  }
}

@media (prefers-reduced-motion: reduce) {
  .wl-page * {
    transition: none !important;
    animation: none !important;
  }
}
`;
