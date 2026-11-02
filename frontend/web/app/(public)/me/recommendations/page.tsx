"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import {
  getMyRecommendationSessions,
  type UserRecommendationSession,
} from "@/lib/api/me";
import { clearAuthToken, getAuthToken } from "@/lib/auth/session";
import { PageLoader } from "@/components/public/page-loader";

const LOGIN_HREF = "/login?next=/me/recommendations";

export default function MeRecommendationsPage() {
  const router = useRouter();
  const [sessions, setSessions] = useState<UserRecommendationSession[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState(false);
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    let active = true;
    async function loadSessions() {
      const token = getAuthToken();
      if (!token) {
        router.push(LOGIN_HREF);
        return;
      }
      setIsLoading(true);
      setLoadError(false);
      try {
        const loadedSessions = await getMyRecommendationSessions(token);
        if (!active) return;
        setSessions(
          [...loadedSessions].sort((first, second) => {
            const firstTime = getTimestamp(first.createdAt);
            const secondTime = getTimestamp(second.createdAt);
            return firstTime === secondTime ? 0 : secondTime - firstTime;
          }),
        );
      } catch {
        if (active) setLoadError(true);
      } finally {
        if (active) setIsLoading(false);
      }
    }
    void loadSessions();
    return () => {
      active = false;
    };
  }, [router, reloadKey]);

  const stats = useMemo(
    () => ({
      total: sessions.length,
      withSuggestion: sessions.filter((session) => hasSuggestion(session))
        .length,
      personalized: sessions.filter(
        (session) =>
          session.usedProfile || session.usedFeedback || session.usedWishlist,
      ).length,
    }),
    [sessions],
  );
  const latestSession = sessions[0] ?? null;

  if (isLoading) return <PageLoader label="Chargement de vos recherches..." />;

  return (
    <main className="history-page">
      <style>{HISTORY_STYLES}</style>
      <div className="history-container">
        <Link href="/me" className="history-back">
          <span aria-hidden="true">←</span> Retour à mon espace
        </Link>

        <header className="history-header">
          <div>
            <p className="history-eyebrow">Votre historique</p>
            <h1>Vos recherches de voyage.</h1>
            <p className="history-intro">
              Retrouvez vos pistes, revoyez les résultats et ajustez une
              recherche sans repartir de zéro.
            </p>
          </div>
          {!loadError && sessions.length > 0 && (
            <Link
              href="/trip-intent"
              className="history-button history-primary"
            >
              Nouvelle recherche <span aria-hidden="true">→</span>
            </Link>
          )}
        </header>

        {loadError ? (
          <section
            className="history-state"
            aria-labelledby="history-error-title"
          >
            <p className="history-eyebrow">Chargement interrompu</p>
            <h2 id="history-error-title">
              Votre historique n’a pas pu être chargé.
            </h2>
            <p className="history-muted">
              Cela ne signifie pas que vos recherches ont disparu. Réessayez
              dans un instant ou reconnectez-vous si votre session a expiré.
            </p>
            <div className="history-actions">
              <button
                type="button"
                className="history-button history-primary"
                onClick={() => setReloadKey((key) => key + 1)}
              >
                Réessayer
              </button>
              <button
                type="button"
                className="history-button"
                onClick={() => {
                  clearAuthToken();
                  router.push(LOGIN_HREF);
                }}
              >
                Me reconnecter
              </button>
            </div>
          </section>
        ) : (
          <>
            <dl
              className="history-stats"
              aria-label="Vue d’ensemble de votre historique"
            >
              <Stat value={stats.total} label="Recherches enregistrées" />
              <Stat
                value={stats.withSuggestion}
                label="Avec une première suggestion"
              />
              <Stat value={stats.personalized} label="Avec personnalisation" />
            </dl>

            {latestSession ? (
              <>
                <LatestSession session={latestSession} />
                <section
                  className="history-list-section"
                  aria-labelledby="history-list-title"
                >
                  <header className="history-section-header">
                    <div>
                      <p className="history-eyebrow">Recherches enregistrées</p>
                      <h2 id="history-list-title">Tout votre historique</h2>
                    </div>
                    <p className="history-count">
                      {sessions.length.toLocaleString("fr-FR")} recherche
                      {sessions.length > 1 ? "s" : ""}
                    </p>
                  </header>
                  <ul className="history-list">
                    {sessions.map((session, index) => (
                      <SessionRow
                        key={session.sessionId}
                        session={session}
                        isLatest={index === 0}
                      />
                    ))}
                  </ul>
                </section>
              </>
            ) : (
              <EmptyHistory />
            )}
          </>
        )}
      </div>
    </main>
  );
}

function Stat({ value, label }: { value: number; label: string }) {
  return (
    <div className="history-stat">
      <dt>{label}</dt>
      <dd>{value.toLocaleString("fr-FR")}</dd>
    </div>
  );
}

function LatestSession({ session }: { session: UserRecommendationSession }) {
  const score = getScore(session);
  const suggestion = hasSuggestion(session);
  return (
    <section className="history-latest" aria-labelledby="history-latest-title">
      <div className="history-latest-main">
        <div className="history-latest-heading">
          <p className="history-eyebrow">Reprendre le fil</p>
          <p className="history-small history-muted">
            <SessionDate value={session.createdAt} />
          </p>
        </div>
        <h2 id="history-latest-title">Votre dernière recherche vous attend.</h2>
        <SearchCriteria session={session} />
        <p className="history-small history-muted">
          Période : {formatPeriod(session.preferredPeriod)}
        </p>
        <Personalization session={session} />
        <div className="history-actions">
          <Link
            href={resultsHref(session)}
            className="history-button history-primary"
          >
            Revoir les résultats <span aria-hidden="true">→</span>
          </Link>
          <Link href={resumeHref(session)} className="history-button">
            Ajuster cette recherche
          </Link>
        </div>
      </div>
      <div className="history-latest-aside">
        <p className="history-small history-muted">
          Première suggestion de cette recherche
        </p>
        <h3 className="history-top-destination">
          {suggestion
            ? session.topDestinationName
            : "Suggestion non renseignée"}
        </h3>
        {score !== null ? (
          <>
            <p className="history-small">
              Correspondance avec la recherche :{" "}
              <strong>{formatScore(score)} / 100</strong>
            </p>
            <p className="history-small history-muted">
              Un repère lié à cette recherche, pas une note de la destination.
            </p>
          </>
        ) : (
          <p className="history-small history-muted">
            {suggestion
              ? "Score non renseigné. Retrouvez le détail dans les résultats de cette recherche."
              : "Ouvrez les résultats pour consulter le détail de cette recherche."}
          </p>
        )}
      </div>
    </section>
  );
}

function SessionRow({
  session,
  isLatest,
}: {
  session: UserRecommendationSession;
  isLatest: boolean;
}) {
  const score = getScore(session);
  return (
    <li className="history-row">
      <div className="history-row-main">
        <div className="history-row-heading">
          <p className="history-eyebrow">
            {hasSuggestion(session)
              ? "Première suggestion"
              : "Recherche enregistrée"}
          </p>
          {isLatest && <span className="history-latest-tag">Plus récente</span>}
        </div>
        <h3>
          <Link className="history-name-link" href={resultsHref(session)}>
            {hasSuggestion(session)
              ? session.topDestinationName
              : "Suggestion non renseignée"}
          </Link>
        </h3>
        <SearchCriteria session={session} compact />
        <p className="history-small history-muted history-row-date">
          <SessionDate value={session.createdAt} />
          <span aria-hidden="true"> · </span>
          <span>Période : {formatPeriod(session.preferredPeriod)}</span>
        </p>
        <Personalization session={session} />
      </div>
      <div className="history-row-aside">
        {score !== null && (
          <p className="history-row-score">
            <span className="history-muted">Correspondance</span>
            <strong>{formatScore(score)} / 100</strong>
          </p>
        )}
        <div className="history-actions">
          <Link
            href={resumeHref(session)}
            className="history-text-link"
            aria-label={`Reprendre la recherche${hasSuggestion(session) ? ` : ${session.topDestinationName}` : ""}`}
          >
            Reprendre
          </Link>
          <Link
            href={resultsHref(session)}
            className="history-button"
            aria-label={`Revoir les résultats${hasSuggestion(session) ? ` : ${session.topDestinationName}` : ""}`}
          >
            Revoir les résultats <span aria-hidden="true">→</span>
          </Link>
        </div>
      </div>
    </li>
  );
}

function SearchCriteria({
  session,
  compact = false,
}: {
  session: UserRecommendationSession;
  compact?: boolean;
}) {
  const items = [
    formatTravelerType(session.travelerType),
    formatBudgetLevel(session.budgetLevel),
    formatDuration(session.durationDays),
  ];
  if (compact)
    return <p className="history-small history-muted">{items.join(" · ")}</p>;
  return (
    <ul className="history-criteria" aria-label="Critères de la recherche">
      {items.map((item) => (
        <li key={item}>{item}</li>
      ))}
    </ul>
  );
}

function Personalization({ session }: { session: UserRecommendationSession }) {
  const labels = [
    session.usedProfile ? "Profil utilisé" : null,
    session.usedFeedback ? "Retours utilisés" : null,
    session.usedWishlist ? "Shortlist utilisée" : null,
  ].filter((item): item is string => item !== null);
  if (labels.length === 0) return null;
  return (
    <ul
      className="history-personalization"
      aria-label="Repères de personnalisation"
    >
      {labels.map((label) => (
        <li key={label}>{label}</li>
      ))}
    </ul>
  );
}

function EmptyHistory() {
  return (
    <section className="history-state" aria-labelledby="history-empty-title">
      <p className="history-eyebrow">Vos premières pistes</p>
      <h2 id="history-empty-title">
        Votre prochaine idée de voyage commence ici.
      </h2>
      <p className="history-muted">
        Vous n’avez pas encore de recherche enregistrée. Après une première
        recherche, retrouvez ici vos résultats et les critères utilisés pour les
        ajuster plus tard.
      </p>
      <div className="history-actions">
        <Link href="/trip-intent" className="history-button history-primary">
          Trouver où partir <span aria-hidden="true">→</span>
        </Link>
        <Link href="/destinations" className="history-button">
          Explorer les destinations
        </Link>
      </div>
    </section>
  );
}

function resultsHref(session: UserRecommendationSession) {
  return `/recommendations/${encodeURIComponent(session.sessionId)}`;
}
function resumeHref(session: UserRecommendationSession) {
  return `/trip-intent?intentId=${encodeURIComponent(session.tripIntentId)}`;
}
function hasSuggestion(session: UserRecommendationSession) {
  return Boolean(session.topDestinationName?.trim());
}
function getScore(session: UserRecommendationSession) {
  return hasSuggestion(session) &&
    typeof session.topScore === "number" &&
    Number.isFinite(session.topScore)
    ? session.topScore
    : null;
}
function formatScore(value: number) {
  return value.toLocaleString("fr-FR", { maximumFractionDigits: 2 });
}
function getTimestamp(value: string) {
  const timestamp = value ? Date.parse(value) : NaN;
  return Number.isFinite(timestamp) ? timestamp : Number.NEGATIVE_INFINITY;
}
function formatTravelerType(value: string | null) {
  const labels: Record<string, string> = {
    solo: "Voyage solo",
    couple: "Voyage en couple",
    family: "Voyage en famille",
    friends: "Voyage entre amis",
  };
  return value ? (labels[value] ?? value) : "Style de voyage à préciser";
}
function formatBudgetLevel(value: string | null) {
  const labels: Record<string, string> = {
    low: "Budget doux",
    medium: "Budget modéré",
    high: "Budget confort",
    premium: "Budget premium",
  };
  return value ? (labels[value] ?? value) : "Budget à préciser";
}
function formatDuration(value: number | null) {
  return typeof value === "number" && Number.isFinite(value) && value > 0
    ? `${value.toLocaleString("fr-FR")} jour${value > 1 ? "s" : ""}`
    : "Durée à préciser";
}
function formatPeriod(value: string | null) {
  return value?.trim() || "flexible";
}
function formatRelativeDate(value: string) {
  const timestamp = getTimestamp(value);
  if (!Number.isFinite(timestamp)) return "Date inconnue";
  const date = new Date(timestamp);
  const diff = Date.now() - timestamp;
  if (diff < 0)
    return date.toLocaleDateString("fr-FR", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });
  const minutes = Math.floor(diff / 60000);
  if (minutes < 1) return "À l’instant";
  if (minutes < 60) return `il y a ${minutes} min`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `il y a ${hours} h`;
  const days = Math.floor(hours / 24);
  if (days < 7) return `il y a ${days} j`;
  return date.toLocaleDateString("fr-FR", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}
function SessionDate({ value }: { value: string }) {
  const timestamp = getTimestamp(value);
  if (!Number.isFinite(timestamp)) return <span>Date inconnue</span>;
  const date = new Date(timestamp);
  return (
    <time
      dateTime={date.toISOString()}
      title={date.toLocaleString("fr-FR", {
        dateStyle: "long",
        timeStyle: "short",
      })}
    >
      {formatRelativeDate(value)}
    </time>
  );
}

const HISTORY_STYLES = `
.history-page{min-height:100vh;color:#371847;font-family:var(--font-inter,Arial),sans-serif;font-size:16px;line-height:1.6}
.history-page *{box-sizing:border-box}
:where(.history-page) :where(h1,h2,h3,p,ul,dl,dd){margin:0}
.history-page :is(h1,h2,h3){font-family:var(--font-playfair,Georgia),serif;font-weight:600;line-height:1.2}
.history-page a{color:inherit;text-decoration:none}
.history-page button{font:inherit;color:inherit}
.history-container{max-width:1280px;margin:auto;padding:32px 32px 64px}
.history-back{display:inline-flex;align-items:center;gap:12px;min-height:44px;font-size:14px;font-weight:500;margin-bottom:24px}
.history-back:hover,.history-name-link:hover,.history-text-link:hover{text-decoration:underline;text-underline-offset:4px}
.history-header{display:flex;align-items:flex-end;justify-content:space-between;gap:32px;margin-bottom:32px}
.history-header>div{display:grid;gap:16px;min-width:0}
.history-header h1{font-size:clamp(40px,4.5vw,56px);letter-spacing:-.025em;overflow-wrap:anywhere}
.history-header>.history-button{flex-shrink:0;margin-bottom:4px}
.history-intro{font-size:18px;max-width:760px}
.history-eyebrow{font-size:14px;font-weight:600;color:#68576F}
.history-page .history-muted{color:#68576F}
.history-small{font-size:14px;line-height:1.6}
.history-actions{display:flex;align-items:center;flex-wrap:wrap;gap:12px}
.history-button{display:inline-flex;align-items:center;justify-content:center;gap:12px;min-height:44px;border:1px solid #927E9B;border-radius:8px;background:#fff;padding:12px 16px;font-size:14px!important;font-weight:600!important;line-height:1.4;text-align:center;cursor:pointer}
.history-button:hover{background:#F2EAF8}
.history-page .history-primary{background:#371847;border-color:#371847;color:#fff}
.history-page .history-primary:hover{background:#512364}
.history-text-link{display:inline-flex;align-items:center;justify-content:center;min-height:44px;padding:8px 4px;font-size:14px;font-weight:600}
.history-stats{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));border-top:1px solid #D8CBDD;border-bottom:1px solid #D8CBDD;margin-bottom:32px}
.history-stat{display:flex;align-items:center;gap:16px;min-width:0;min-height:92px;padding:20px 24px}
.history-stat:first-child{padding-left:0}
.history-stat+.history-stat{border-left:1px solid #D8CBDD}
.history-stat dd{order:-1;font-size:28px;font-weight:600;line-height:1.2;flex-shrink:0}
.history-stat dt{font-size:14px;color:#68576F}
.history-latest{display:grid;grid-template-columns:minmax(0,1.65fr) minmax(0,1fr);align-items:center;gap:32px;border:1px solid #D8CBDD;border-radius:12px;background:#F8F2FA;padding:32px;margin-bottom:32px}
.history-latest-main{display:grid;gap:16px;min-width:0}
.history-latest-heading{display:flex;align-items:center;justify-content:space-between;gap:16px;flex-wrap:wrap}
.history-latest h2{font-size:32px;letter-spacing:-.015em;max-width:680px}
.history-latest-aside{display:grid;gap:12px;border-left:1px solid #D8CBDD;padding-left:32px;min-width:0}
.history-top-destination{font-size:28px;overflow-wrap:anywhere}
.history-criteria{display:flex;flex-wrap:wrap;gap:8px;list-style:none;padding:0}
.history-criteria li{font-size:14px;background:#EEE4F9;border-radius:999px;padding:4px 10px}
.history-personalization{display:flex;flex-wrap:wrap;gap:8px;list-style:none;padding:0}
.history-personalization li{font-size:14px;color:#68576F;border:1px solid #D8CBDD;border-radius:6px;padding:3px 8px;background:#FFFFFF80}
.history-list-section{min-width:0;border:1px solid #D8CBDD;border-radius:12px;background:#fff;padding:28px}
.history-section-header{display:flex;align-items:flex-end;justify-content:space-between;gap:24px;margin-bottom:8px}
.history-section-header>div{display:grid;gap:8px;min-width:0}
.history-section-header h2{font-size:28px}
.history-count{font-size:14px;color:#68576F;flex-shrink:0}
.history-list{list-style:none;padding:0}
.history-row{display:grid;grid-template-columns:minmax(0,1fr) auto;align-items:center;gap:24px;padding:24px 0}
.history-row+.history-row{border-top:1px solid #E7DFEB}
.history-row:last-child{padding-bottom:0}
.history-row-main{display:grid;gap:8px;min-width:0}
.history-row-heading{display:flex;align-items:center;gap:12px;flex-wrap:wrap}
.history-latest-tag{font-size:14px;background:#EEE4F9;border-radius:999px;padding:2px 10px;line-height:1.5}
.history-row h3{font-size:24px;overflow-wrap:anywhere}
.history-name-link{display:inline-block;min-height:44px;padding:4px 0}
.history-row-date{overflow-wrap:anywhere}
.history-row-aside{display:grid;gap:16px;justify-items:end;min-width:0}
.history-row-score{display:flex;align-items:center;gap:12px;font-size:14px}
.history-row-score strong{font-size:16px;white-space:nowrap}
.history-row-main>.history-personalization{margin-top:4px}
.history-state{display:grid;gap:20px;padding:32px;border:1px dashed #C2AECD;border-radius:12px;background:#FFFFFFBF}
.history-state h2{font-size:32px;max-width:800px}
.history-state>p:not(.history-eyebrow){max-width:760px}
.history-page :is(a,button):focus-visible{outline:3px solid #7843CF;outline-offset:3px}
.history-page :is(a,button){touch-action:manipulation}
@media(max-width:1099px){.history-header{align-items:flex-start;flex-direction:column;gap:24px}.history-latest{grid-template-columns:minmax(0,1.4fr) minmax(0,1fr);gap:24px}.history-latest-aside{padding-left:24px}.history-stat{gap:12px;padding:20px 16px}.history-row{grid-template-columns:minmax(0,1fr)}.history-row-aside{justify-items:start;gap:12px}}
@media(max-width:799px){.history-latest{grid-template-columns:minmax(0,1fr)}.history-latest-aside{border-left:0;border-top:1px solid #D8CBDD;padding:20px 0 0}.history-stat{align-items:flex-start;flex-direction:column;gap:8px}.history-section-header{align-items:flex-start;flex-direction:column;gap:12px}}
@media(max-width:599px){.history-container{padding:24px 20px 48px}.history-back{margin-bottom:20px}.history-header h1{font-size:40px}.history-stats{grid-template-columns:minmax(0,1fr)}.history-stat{align-items:center;flex-direction:row;min-height:72px;padding:16px 0;gap:16px}.history-stat+.history-stat{border-left:0;border-top:1px solid #E7DFEB}.history-stat dd{min-width:36px;font-size:26px}.history-latest{padding:24px 20px}.history-latest h2{font-size:28px}.history-list-section{padding:24px 20px}.history-section-header h2{font-size:26px}.history-row{gap:16px}.history-actions{align-items:stretch;flex-direction:column;width:100%}.history-row-aside{width:100%}.history-row-aside .history-actions{gap:8px}.history-row-aside .history-text-link{justify-content:flex-start;align-self:flex-start}.history-state{padding:24px}.history-state h2{font-size:28px}}
@media(prefers-reduced-motion:reduce){.history-page *{animation:none!important;transition:none!important;scroll-behavior:auto!important}}
`;
