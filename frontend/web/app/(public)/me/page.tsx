"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { getMe, type AuthUser } from "@/lib/api/auth";
import { clearAuthToken, getAuthToken } from "@/lib/auth/session";
import {
  getMyProfile,
  getMyRecommendationSessions,
  getMyReviews,
  getMyWishlist,
  type UserProfile,
  type UserRecommendationSession,
  type UserReview,
  type WishlistItem,
} from "@/lib/api/me";
import { PageLoader } from "@/components/public/page-loader";

type SectionErrors = {
  wishlist: boolean;
  sessions: boolean;
  reviews: boolean;
  profile: boolean;
};

const LOGIN_HREF = "/login?next=/me";

const NO_ERRORS: SectionErrors = {
  wishlist: false,
  sessions: false,
  reviews: false,
  profile: false,
};

export default function MePage() {
  const router = useRouter();

  const [user, setUser] = useState<AuthUser | null>(null);
  const [wishlist, setWishlist] = useState<WishlistItem[]>([]);
  const [reviews, setReviews] = useState<UserReview[]>([]);
  const [sessions, setSessions] = useState<UserRecommendationSession[]>([]);
  const [profile, setProfile] = useState<UserProfile | null>(null);

  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState(false);
  const [sectionErrors, setSectionErrors] =
    useState<SectionErrors>(NO_ERRORS);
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

      const [account, saved, history, feedback, preferences] =
        await Promise.allSettled([
          getMe(token),
          getMyWishlist(token),
          getMyRecommendationSessions(token),
          getMyReviews(token),
          getMyProfile(token),
        ]);

      if (!active) return;

      if (account.status === "rejected") {
        setLoadError(true);
        setIsLoading(false);
        return;
      }

      setUser(account.value);
      setWishlist(saved.status === "fulfilled" ? saved.value : []);
      setSessions(history.status === "fulfilled" ? history.value : []);
      setReviews(feedback.status === "fulfilled" ? feedback.value : []);
      setProfile(
        preferences.status === "fulfilled" ? preferences.value : null,
      );

      setSectionErrors({
        wishlist: saved.status === "rejected",
        sessions: history.status === "rejected",
        reviews: feedback.status === "rejected",
        profile: preferences.status === "rejected",
      });

      setIsLoading(false);
    }

    void load();

    return () => {
      active = false;
    };
  }, [router, reloadKey]);

  const sortedWishlist = useMemo(
    () => newestFirst(wishlist),
    [wishlist],
  );

  const sortedSessions = useMemo(
    () => newestFirst(sessions),
    [sessions],
  );

  const sortedReviews = useMemo(
    () => newestFirst(reviews),
    [reviews],
  );

  const hasSectionError = Object.values(sectionErrors).some(Boolean);
  const latestSession = sortedSessions[0] ?? null;

  function retry() {
    setReloadKey((key) => key + 1);
  }

  function reconnect() {
    clearAuthToken();
    router.push(LOGIN_HREF);
  }

  function handleLogout() {
    clearAuthToken();
    router.push("/");
  }

  if (isLoading) {
    return <PageLoader label="Chargement de votre espace..." />;
  }

  if (loadError || !user) {
    return (
      <main className="me-page">
        <style>{STYLES}</style>

        <div className="me-container">
          <section
            className="me-error-state"
            aria-labelledby="me-load-title"
          >
            <p className="me-eyebrow">
              Votre espace · Chargement interrompu
            </p>

            <h1 id="me-load-title">
              Votre espace n’a pas pu être chargé.
            </h1>

            <p className="me-muted">
              Réessayez dans un instant. Si votre session a expiré,
              reconnectez-vous pour retrouver vos recherches et vos
              destinations sauvegardées.
            </p>

            <div className="me-actions">
              <button
                className="me-button me-primary"
                type="button"
                onClick={retry}
              >
                Réessayer
              </button>

              <button
                className="me-button"
                type="button"
                onClick={reconnect}
              >
                Me reconnecter
              </button>
            </div>

            <p className="me-small me-muted">
              Pas encore de compte ?{" "}
              <Link
                className="me-inline-link"
                href="/register?next=/me"
              >
                Créer un compte
              </Link>
            </p>
          </section>
        </div>
      </main>
    );
  }

  const displayName = user.displayName?.trim();

  return (
    <main className="me-page">
      <style>{STYLES}</style>

      <div className="me-container">
        <header className="me-header">
          <div>
            <p className="me-eyebrow">Votre espace personnel</p>

            <h1>
              {displayName
                ? `Bonjour, ${displayName}.`
                : "Bienvenue dans votre espace."}
            </h1>

            <p className="me-intro me-muted">
              Vos recherches, vos idées de voyage et vos préférences,
              au même endroit.
            </p>
          </div>

          <button
            className="me-logout"
            type="button"
            onClick={handleLogout}
          >
            Déconnexion <span aria-hidden="true">↗</span>
          </button>
        </header>

        {hasSectionError && (
          <div className="me-warning" role="alert">
            <p>
              Certaines rubriques n’ont pas pu être chargées. Les autres
              informations restent disponibles.
            </p>

            <button
              className="me-button"
              type="button"
              onClick={retry}
            >
              Réessayer
            </button>
          </div>
        )}

        <nav
          className="me-stats"
          aria-label="Les repères de votre espace"
        >
          <StatLink
            href="/me/wishlist"
            label="Destinations sauvegardées"
            value={sectionErrors.wishlist ? null : wishlist.length}
          />

          <StatLink
            href="/me/recommendations"
            label="Recherches enregistrées"
            value={sectionErrors.sessions ? null : sessions.length}
          />

          <StatLink
            href="#me-reviews"
            label="Avis envoyés"
            value={sectionErrors.reviews ? null : reviews.length}
          />
        </nav>

        <ResumeSection
          session={latestSession}
          unavailable={sectionErrors.sessions}
        />

        <div className="me-grid">
          <ShortlistSection
            wishlist={sortedWishlist}
            unavailable={sectionErrors.wishlist}
          />

          <ProfileSection
            user={user}
            profile={profile}
            unavailable={sectionErrors.profile}
          />

          <HistorySection
            sessions={sortedSessions}
            unavailable={sectionErrors.sessions}
          />

          <ReviewsSection
            reviews={sortedReviews}
            unavailable={sectionErrors.reviews}
          />
        </div>

        {!hasSectionError && (
          <NextStep
            wishlistCount={wishlist.length}
            hasSessions={sessions.length > 0}
            hasProfile={Boolean(profile)}
          />
        )}
      </div>
    </main>
  );
}

function StatLink({
  href,
  label,
  value,
}: {
  href: string;
  label: string;
  value: number | null;
}) {
  return (
    <Link className="me-stat" href={href}>
      <strong
        aria-label={
          value === null ? "Nombre indisponible" : undefined
        }
      >
        {value ?? "—"}
      </strong>

      <span>{label}</span>

      <span className="me-stat-arrow" aria-hidden="true">
        →
      </span>
    </Link>
  );
}

function ResumeSection({
  session,
  unavailable,
}: {
  session: UserRecommendationSession | null;
  unavailable: boolean;
}) {
  if (unavailable) {
    return (
      <section
        className="me-resume"
        aria-labelledby="me-resume-title"
      >
        <p className="me-eyebrow">Reprendre le fil</p>

        <h2 id="me-resume-title">Votre dernière recherche</h2>

        <Unavailable label="Votre historique de recherche n’a pas pu être chargé." />

        <Link
          className="me-button me-primary"
          href="/trip-intent"
        >
          Nouvelle recherche <span aria-hidden="true">→</span>
        </Link>
      </section>
    );
  }

  if (!session) {
    return (
      <section
        className="me-resume me-resume-empty"
        aria-labelledby="me-resume-title"
      >
        <div className="me-resume-copy">
          <p className="me-eyebrow">
            Tout commence par vos envies
          </p>

          <h2 id="me-resume-title">
            Et si on trouvait votre prochaine destination ?
          </h2>

          <p className="me-muted">
            Votre budget, votre période, votre façon de voyager :
            quelques repères pour découvrir des destinations qui vous
            correspondent.
          </p>

          <div className="me-actions">
            <Link
              className="me-button me-primary"
              href="/trip-intent"
            >
              Trouver où partir <span aria-hidden="true">→</span>
            </Link>

            <Link className="me-button" href="/destinations">
              Explorer les destinations
            </Link>
          </div>
        </div>

        <p className="me-resume-aside me-muted">
          Vos recherches apparaîtront ici pour vous permettre de les
          retrouver et de les ajuster.
        </p>
      </section>
    );
  }

  const hasScore =
    typeof session.topScore === "number" &&
    Number.isFinite(session.topScore);

  return (
    <section
      className="me-resume me-resume-filled"
      aria-labelledby="me-resume-title"
    >
      <div className="me-resume-copy">
        <p className="me-eyebrow">Reprendre le fil</p>

        <h2 id="me-resume-title">
          Votre dernière recherche vous attend.
        </h2>

        <p className="me-small me-muted">
          Enregistrée {formatRelativeDate(session.createdAt)}
        </p>

        <ul
          className="me-tags"
          aria-label="Les critères de cette recherche"
        >
          <li>{formatTravelerType(session.travelerType)}</li>
          <li>{formatBudgetLevel(session.budgetLevel)}</li>

          {session.durationDays != null &&
            session.durationDays > 0 && (
              <li>
                {session.durationDays} jour
                {session.durationDays > 1 ? "s" : ""}
              </li>
            )}
        </ul>

        <div className="me-actions">
          <Link
            className="me-button me-primary"
            href={`/recommendations/${encodeURIComponent(
              session.sessionId,
            )}`}
          >
            Revoir les résultats <span aria-hidden="true">→</span>
          </Link>

          <Link
            className="me-button"
            href={`/trip-intent?intentId=${encodeURIComponent(
              session.tripIntentId,
            )}`}
          >
            Ajuster cette recherche
          </Link>
        </div>
      </div>

      <div className="me-resume-aside">
        <p className="me-small me-muted">
          Première suggestion de cette recherche
        </p>

        {session.topDestinationName ? (
          <>
            <p className="me-top-name">
              {session.topDestinationName}
            </p>

            {hasScore && (
              <p className="me-small">
                Correspondance avec la recherche :{" "}
                <strong>
                  {Math.round(session.topScore!)} / 100
                </strong>
              </p>
            )}

            <p className="me-small me-muted">
              Un repère pour explorer vos pistes, pas une note de la
              destination.
            </p>
          </>
        ) : (
          <p className="me-muted">
            Aucune suggestion enregistrée pour cette recherche. Vous
            pouvez revoir ses résultats ou ajuster vos critères.
          </p>
        )}
      </div>
    </section>
  );
}

function ShortlistSection({
  wishlist,
  unavailable,
}: {
  wishlist: WishlistItem[];
  unavailable: boolean;
}) {
  return (
    <section
      className="me-card"
      aria-labelledby="me-shortlist-title"
    >
      <div className="me-section-heading">
        <div>
          <p className="me-eyebrow">Ma shortlist</p>
          <h2 id="me-shortlist-title">Vos idées de voyage</h2>
        </div>

        {!unavailable && (
          <span className="me-count">
            {wishlist.length} sauvegardée
            {wishlist.length > 1 ? "s" : ""}
          </span>
        )}
      </div>

      {unavailable ? (
        <Unavailable label="Vos destinations sauvegardées n’ont pas pu être chargées." />
      ) : wishlist.length > 0 ? (
        <>
          <ul className="me-list">
            {wishlist.slice(0, 3).map((item) => (
              <li key={item.id}>
                <Link
                  className="me-row"
                  href={`/destinations/${encodeURIComponent(
                    item.destinationSlug,
                  )}`}
                >
                  <div>
                    <p className="me-row-title">
                      {item.destinationName}
                    </p>

                    <p className="me-small me-muted">
                      {item.countryName ??
                        "Destination à découvrir"}
                    </p>

                    {item.note?.trim() && (
                      <p className="me-excerpt me-small me-muted">
                        {item.note}
                      </p>
                    )}
                  </div>

                  <span aria-hidden="true">→</span>
                </Link>
              </li>
            ))}
          </ul>

          <div className="me-card-footer">
            {wishlist.length >= 2 ? (
              <Link
                className="me-button me-primary"
                href="/me/compare"
              >
                Comparer mes destinations
                <span aria-hidden="true">→</span>
              </Link>
            ) : (
              <p className="me-small me-muted">
                Sauvegardez une deuxième destination pour comparer
                vos pistes.
              </p>
            )}

            <Link
              className="me-text-link"
              href="/me/wishlist"
            >
              Gérer ma shortlist <span aria-hidden="true">→</span>
            </Link>
          </div>
        </>
      ) : (
        <EmptyState
          title="Votre prochaine idée de voyage vous attend."
          description="Gardez les destinations qui vous attirent depuis leurs fiches ou vos résultats. Vous les retrouverez ici."
          href="/destinations"
          label="Explorer les destinations"
        />
      )}
    </section>
  );
}

function ProfileSection({
  user,
  profile,
  unavailable,
}: {
  user: AuthUser;
  profile: UserProfile | null;
  unavailable: boolean;
}) {
  return (
    <section
      className="me-card"
      aria-labelledby="me-profile-title"
    >
      <div className="me-section-heading">
        <div>
          <p className="me-eyebrow">Vos préférences</p>
          <h2 id="me-profile-title">Votre profil voyage</h2>
        </div>
      </div>

      {unavailable ? (
        <Unavailable label="Votre profil voyage n’a pas pu être chargé." />
      ) : profile ? (
        <>
          <p className="me-profile-persona">
            {formatTravelerType(profile.primaryPersona)}
          </p>

          <dl className="me-profile-details">
            <div>
              <dt>Style de budget</dt>
              <dd>{formatBudgetLevel(profile.budgetLevel)}</dd>
            </div>

            <div>
              <dt>Budget de référence / jour</dt>
              <dd>
                {typeof profile.baseDailyBudget === "number" &&
                Number.isFinite(profile.baseDailyBudget)
                  ? `${profile.baseDailyBudget.toLocaleString(
                      "fr-FR",
                    )} €`
                  : "À préciser"}
              </dd>
            </div>

            <div>
              <dt>Tolérance à l’affluence</dt>
              <dd>
                {formatPreferenceLevel(profile.crowdTolerance)}
              </dd>
            </div>

            <div>
              <dt>Sensibilité à la sécurité</dt>
              <dd>
                {formatPreferenceLevel(profile.safetySensitivity)}
              </dd>
            </div>

            <div>
              <dt>Continents préférés</dt>
              <dd>
                {profile.preferredContinents?.length
                  ? profile.preferredContinents
                      .map(formatContinent)
                      .join(", ")
                  : "À préciser"}
              </dd>
            </div>
          </dl>

          <Link className="me-text-link" href="/me/profile">
            Modifier mon profil <span aria-hidden="true">→</span>
          </Link>
        </>
      ) : (
        <EmptyState
          title="Des préférences qui vous ressemblent."
          description="Précisez votre façon de voyager pour donner du contexte à vos prochaines recherches."
          href="/me/profile"
          label="Compléter mon profil"
        />
      )}

      <div className="me-account">
        <span className="me-small me-muted">Compte connecté</span>
        <p className="me-small">{user.email}</p>
      </div>
    </section>
  );
}

function HistorySection({
  sessions,
  unavailable,
}: {
  sessions: UserRecommendationSession[];
  unavailable: boolean;
}) {
  return (
    <section
      className="me-card"
      aria-labelledby="me-history-title"
    >
      <div className="me-section-heading">
        <div>
          <p className="me-eyebrow">Votre historique</p>
          <h2 id="me-history-title">Dernières recherches</h2>
        </div>

        {!unavailable && sessions.length > 0 && (
          <Link
            className="me-text-link"
            href="/me/recommendations"
          >
            Tout voir <span aria-hidden="true">→</span>
          </Link>
        )}
      </div>

      {unavailable ? (
        <Unavailable label="Vos dernières recherches n’ont pas pu être chargées." />
      ) : sessions.length > 0 ? (
        <ul className="me-list">
          {sessions.slice(0, 3).map((session) => (
            <li key={session.sessionId}>
              <Link
                className="me-row"
                href={`/recommendations/${encodeURIComponent(
                  session.sessionId,
                )}`}
              >
                <div>
                  <p className="me-row-title">
                    {session.topDestinationName
                      ? `Première piste : ${session.topDestinationName}`
                      : formatTravelerType(session.travelerType)}
                  </p>

                  <p className="me-small me-muted">
                    {formatBudgetLevel(session.budgetLevel)}
                    {session.durationDays != null &&
                    session.durationDays > 0
                      ? ` · ${session.durationDays} jour${
                          session.durationDays > 1 ? "s" : ""
                        }`
                      : ""}
                  </p>

                  <p className="me-small me-muted">
                    {formatRelativeDate(session.createdAt)}
                  </p>
                </div>

                <span aria-hidden="true">→</span>
              </Link>
            </li>
          ))}
        </ul>
      ) : (
        <EmptyState
          title="Votre première recherche commence ici."
          description="Vos sélections seront enregistrées pour que vous puissiez les retrouver et les ajuster."
          href="/trip-intent"
          label="Trouver où partir"
        />
      )}
    </section>
  );
}

function ReviewsSection({
  reviews,
  unavailable,
}: {
  reviews: UserReview[];
  unavailable: boolean;
}) {
  return (
    <section
      className="me-card"
      id="me-reviews"
      aria-labelledby="me-reviews-title"
    >
      <div className="me-section-heading">
        <div>
          <p className="me-eyebrow">Vos expériences</p>
          <h2 id="me-reviews-title">Vos avis voyageurs</h2>
        </div>

        {!unavailable && (
          <span className="me-count">
            {reviews.length} envoyé
            {reviews.length > 1 ? "s" : ""}
          </span>
        )}
      </div>

      {unavailable ? (
        <Unavailable label="Vos avis n’ont pas pu être chargés." />
      ) : reviews.length > 0 ? (
        <>
          <ul className="me-list">
            {reviews.slice(0, 3).map((review) => (
              <li key={review.id}>
                <Link
                  className="me-row"
                  href={`/destinations/${encodeURIComponent(
                    review.destinationSlug,
                  )}`}
                >
                  <div>
                    <div className="me-review-heading">
                      <p className="me-row-title">
                        {review.destinationName}
                      </p>

                      <span
                        className={`me-status me-status-${reviewTone(
                          review.moderationStatus,
                        )}`}
                      >
                        {formatReviewStatus(
                          review.moderationStatus,
                        )}
                      </span>
                    </div>

                    <p className="me-small me-muted">
                      <span className="me-rating">
                        {review.rating} / 5
                      </span>{" "}
                      · {formatRelativeDate(review.createdAt)}
                    </p>

                    {review.content?.trim() && (
                      <p className="me-excerpt me-small me-muted">
                        {review.content}
                      </p>
                    )}
                  </div>

                  <span aria-hidden="true">→</span>
                </Link>
              </li>
            ))}
          </ul>

          <p className="me-small me-muted me-section-note">
            Vos trois avis les plus récents au maximum. Le statut
            indique leur état de modération.
          </p>
        </>
      ) : (
        <div className="me-empty-inline">
          <p>Aucun avis envoyé pour le moment.</p>

          <p className="me-small me-muted">
            Après un séjour, partagez votre expérience depuis la fiche
            de la destination. Vos retours peuvent aider d’autres
            voyageurs à faire leur choix.
          </p>
        </div>
      )}
    </section>
  );
}

function NextStep({
  wishlistCount,
  hasSessions,
  hasProfile,
}: {
  wishlistCount: number;
  hasSessions: boolean;
  hasProfile: boolean;
}) {
  const action = !hasSessions
    ? {
        title: "Donnez le cap à votre prochain voyage.",
        description:
          "Partez de vos envies pour découvrir des destinations à explorer.",
        href: "/trip-intent",
        label: "Trouver où partir",
      }
    : wishlistCount === 0
      ? {
          title: "Gardez les idées qui vous attirent.",
          description:
            "Ouvrez les fiches de vos résultats et sauvegardez les destinations que vous souhaitez retrouver.",
          href: "/me/recommendations",
          label: "Revoir mes recherches",
        }
      : wishlistCount === 1
        ? {
            title: "Une deuxième piste pour éclairer votre choix.",
            description:
              "Ajoutez une autre destination à votre shortlist pour les comparer côte à côte.",
            href: "/destinations",
            label: "Explorer les destinations",
          }
        : !hasProfile
          ? {
              title: "Affinez vos préférences de voyage.",
              description:
                "Votre profil donne du contexte aux prochaines recommandations, sans vous enfermer dans un seul style.",
              href: "/me/profile",
              label: "Compléter mon profil",
            }
          : {
              title:
                "Vos idées méritent d’être mises en perspective.",
              description:
                "Budget, période, ambiance : comparez jusqu’à trois destinations et repérez les différences qui comptent pour vous.",
              href: "/me/compare",
              label: "Comparer mes destinations",
            };

  return (
    <footer className="me-next">
      <div>
        <p className="me-eyebrow">Pour la suite</p>
        <h2>{action.title}</h2>
        <p className="me-muted">{action.description}</p>
      </div>

      <Link
        className="me-button me-primary"
        href={action.href}
      >
        {action.label} <span aria-hidden="true">→</span>
      </Link>
    </footer>
  );
}

function EmptyState({
  title,
  description,
  href,
  label,
}: {
  title: string;
  description: string;
  href: string;
  label: string;
}) {
  return (
    <div className="me-empty-inline">
      <p>{title}</p>
      <p className="me-small me-muted">{description}</p>

      <Link className="me-button" href={href}>
        {label} <span aria-hidden="true">→</span>
      </Link>
    </div>
  );
}

function Unavailable({ label }: { label: string }) {
  return (
    <div className="me-unavailable">
      <p>{label}</p>

      <p className="me-small me-muted">
        Utilisez « Réessayer » en haut de page pour recharger cette
        rubrique.
      </p>
    </div>
  );
}

function newestFirst<T extends { createdAt: string }>(
  items: T[],
): T[] {
  return [...items].sort(
    (a, b) =>
      (new Date(b.createdAt).getTime() || 0) -
      (new Date(a.createdAt).getTime() || 0),
  );
}

function formatTravelerType(value: string | null | undefined) {
  const labels: Record<string, string> = {
    solo: "Voyage solo",
    couple: "Voyage en couple",
    family: "Voyage en famille",
    friends: "Voyage entre amis",
  };

  return value
    ? (labels[value] ?? value)
    : "Façon de voyager à préciser";
}

function formatBudgetLevel(value: string | null | undefined) {
  const labels: Record<string, string> = {
    low: "Budget doux",
    medium: "Budget modéré",
    high: "Budget confort",
    premium: "Budget premium",
  };

  return value ? (labels[value] ?? value) : "Budget à préciser";
}

function formatPreferenceLevel(value: string | null | undefined) {
  const labels: Record<string, string> = {
    low: "Faible",
    medium: "Modérée",
    high: "Élevée",
  };

  return value ? (labels[value] ?? value) : "À préciser";
}

function formatContinent(value: string) {
  const labels: Record<string, string> = {
    Europe: "Europe",
    Asia: "Asie",
    Africa: "Afrique",
    "North America": "Amérique du Nord",
    "South America": "Amérique du Sud",
    Oceania: "Océanie",
  };

  return labels[value] ?? value;
}

function formatReviewStatus(status: string) {
  const labels: Record<string, string> = {
    pending: "En attente",
    approved: "Approuvé",
    rejected: "Rejeté",
  };

  return labels[status.toLowerCase()] ?? status;
}

function reviewTone(status: string) {
  const tones: Record<string, string> = {
    pending: "pending",
    approved: "approved",
    rejected: "rejected",
  };

  return tones[status.toLowerCase()] ?? "neutral";
}

function formatRelativeDate(
  value: string | null | undefined,
) {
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
.me-page {
  min-height: 100vh;
  color: #371847;
  font-family: var(--font-inter, Arial), sans-serif;
  font-size: 16px;
  line-height: 1.6;
}

.me-page * {
  box-sizing: border-box;
}

:where(.me-page) :where(h1, h2, h3, p, ul, dl, dd) {
  margin: 0;
}

.me-page :is(h1, h2) {
  font-family: var(--font-playfair, Georgia), serif;
  font-weight: 600;
  line-height: 1.2;
}

.me-page a {
  color: inherit;
  text-decoration: none;
}

:where(.me-page) button {
  font: inherit;
  color: inherit;
}

.me-container {
  max-width: 1280px;
  margin: auto;
  padding: 40px 32px 64px;
}

.me-page .me-muted {
  color: #68576F;
}

.me-small {
  font-size: 14px;
  line-height: 1.6;
}

.me-eyebrow {
  font-size: 14px;
  font-weight: 600;
  color: #68576F;
}

.me-header {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 32px;
  margin-bottom: 32px;
}

.me-header > div {
  display: grid;
  gap: 16px;
  min-width: 0;
}

.me-header h1 {
  font-size: clamp(40px, 4.5vw, 56px);
  letter-spacing: -.025em;
  overflow-wrap: anywhere;
  max-width: 940px;
}

.me-intro {
  font-size: 18px;
  max-width: 760px;
}

.me-logout {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 12px;
  min-height: 44px;
  padding: 10px 12px;
  border: 1px solid transparent;
  border-radius: 8px;
  background: transparent;
  color: #68576F;
  font-size: 14px;
  font-weight: 500;
  cursor: pointer;
  flex-shrink: 0;
}

.me-logout:hover {
  background: #F2EAF8;
  color: #371847;
}

.me-button {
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

.me-button:hover {
  background: #F2EAF8;
}

.me-page .me-primary {
  background: #371847;
  border-color: #371847;
  color: #fff;
}

.me-page .me-primary:hover {
  background: #512364;
}

.me-actions {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 12px;
}

.me-text-link {
  display: inline-flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  min-height: 44px;
  font-size: 14px;
  font-weight: 600;
}

.me-text-link:hover,
.me-inline-link:hover {
  text-decoration: underline !important;
  text-underline-offset: 4px;
}

.me-inline-link {
  display: inline-flex;
  align-items: center;
  min-height: 44px;
  text-decoration: underline !important;
  text-underline-offset: 3px;
}

.me-stats {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  border-top: 1px solid #D8CBDD;
  border-bottom: 1px solid #D8CBDD;
  margin-bottom: 32px;
}

.me-stat {
  display: flex;
  align-items: center;
  gap: 16px;
  min-height: 92px;
  padding: 20px 24px;
  font-size: 14px;
  min-width: 0;
}

.me-stat:first-child {
  padding-left: 0;
}

.me-stat + .me-stat {
  border-left: 1px solid #D8CBDD;
}

.me-stat strong {
  font-size: 28px;
  font-weight: 600;
  line-height: 1.2;
}

.me-stat > span:not(.me-stat-arrow) {
  color: #68576F;
}

.me-stat-arrow {
  margin-left: auto;
}

.me-stat:hover {
  background: #F6F0FA;
}

.me-resume {
  border: 1px solid #D8CBDD;
  border-radius: 12px;
  background: #F8F2FA;
  padding: 32px;
  margin-bottom: 24px;
  display: grid;
  gap: 16px;
}

.me-resume-filled,
.me-resume-empty {
  grid-template-columns: minmax(0, 1.65fr) minmax(0, 1fr);
  gap: 32px;
  align-items: center;
}

.me-resume-copy {
  display: grid;
  gap: 16px;
  min-width: 0;
}

.me-resume h2 {
  font-size: 32px;
  max-width: 640px;
}

.me-resume-copy > p:not(.me-eyebrow) {
  max-width: 680px;
}

.me-resume-aside {
  display: grid;
  gap: 12px;
  border-left: 1px solid #D8CBDD;
  padding-left: 32px;
  min-width: 0;
}

.me-top-name {
  font-family: var(--font-playfair, Georgia), serif;
  font-size: 28px;
  line-height: 1.25;
  font-weight: 600;
  overflow-wrap: anywhere;
}

.me-tags {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  padding: 0;
  list-style: none;
}

.me-tags li {
  background: #EEE4F9;
  border-radius: 999px;
  padding: 4px 10px;
  font-size: 14px;
}

.me-resume > .me-button {
  justify-self: start;
}

.me-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 24px;
}

.me-card {
  min-width: 0;
  padding: 24px;
  border: 1px solid #D8CBDD;
  border-radius: 12px;
  background: #fff;
  display: flex;
  flex-direction: column;
  scroll-margin-top: 112px;
}

.me-section-heading {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 16px;
  margin-bottom: 16px;
}

.me-section-heading > div {
  display: grid;
  gap: 8px;
  min-width: 0;
}

.me-section-heading h2 {
  font-size: 28px;
  overflow-wrap: anywhere;
}

.me-count {
  font-size: 14px;
  color: #68576F;
  flex-shrink: 0;
  padding-top: 3px;
}

.me-section-heading > .me-text-link {
  flex-shrink: 0;
}

.me-list {
  list-style: none;
  padding: 0;
}

.me-list > li + li {
  border-top: 1px solid #E7DFEB;
}

.me-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 20px;
  padding: 16px 0;
  min-height: 76px;
  border-radius: 4px;
}

.me-row:hover {
  background: #FAF7FC;
}

.me-row > div {
  min-width: 0;
  flex: 1;
  display: grid;
  gap: 4px;
}

.me-row > span {
  flex-shrink: 0;
}

.me-row-title {
  font-weight: 600;
  font-size: 16px;
  overflow-wrap: anywhere;
}

.me-excerpt {
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
  overflow-wrap: anywhere;
  margin-top: 4px !important;
}

.me-card-footer {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 12px 20px;
  border-top: 1px solid #E7DFEB;
  padding-top: 20px;
  margin-top: auto;
}

.me-card-footer > .me-small {
  flex-basis: 100%;
}

.me-profile-persona {
  font-size: 16px;
  font-weight: 600;
  margin-bottom: 4px !important;
}

.me-profile-details {
  font-size: 14px;
  margin-bottom: 12px !important;
}

.me-profile-details > div {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 24px;
  padding: 10px 0;
  border-bottom: 1px solid #E7DFEB;
}

.me-profile-details dt {
  color: #68576F;
  flex: 1;
}

.me-profile-details dd {
  flex: 1;
  text-align: right;
  overflow-wrap: anywhere;
}

.me-account {
  border-top: 1px solid #E7DFEB;
  padding-top: 16px;
  margin-top: auto;
}

.me-account > p {
  overflow-wrap: anywhere;
}

.me-card > .me-text-link {
  align-self: flex-start;
  margin-bottom: 12px;
}

.me-empty-inline {
  display: grid;
  gap: 12px;
  padding: 16px 0 24px;
  max-width: 580px;
}

.me-empty-inline > p:first-child {
  font-weight: 600;
}

.me-empty-inline > .me-button {
  justify-self: start;
  margin-top: 4px;
}

.me-review-heading {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
}

.me-status {
  font-size: 14px;
  border-radius: 999px;
  padding: 3px 10px;
  line-height: 1.5;
  flex-shrink: 0;
}

.me-status-pending {
  background: #FFF3DE;
  color: #7B5015;
}

.me-status-approved {
  background: #EAF4EF;
  color: #256246;
}

.me-status-rejected {
  background: #FCEFEB;
  color: #943C39;
}

.me-status-neutral {
  background: #F2EDF5;
  color: #68576F;
}

.me-rating {
  color: #371847;
  font-weight: 500;
}

.me-section-note {
  margin-top: 12px !important;
  max-width: 560px;
}

.me-next {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 32px;
  margin-top: 32px;
  padding: 24px 0 0;
  border-top: 1px solid #D8CBDD;
}

.me-next > div {
  display: grid;
  gap: 12px;
  max-width: 760px;
}

.me-next h2 {
  font-size: 26px;
}

.me-next > .me-button {
  flex-shrink: 0;
}

.me-warning {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 24px;
  padding: 16px 20px;
  border: 1px solid #DBC393;
  background: #FFF6E7;
  border-radius: 8px;
  margin-bottom: 24px;
  font-size: 14px;
  color: #6E4B15;
}

.me-warning > .me-button {
  flex-shrink: 0;
}

.me-unavailable {
  display: grid;
  gap: 8px;
  border-left: 3px solid #CDB7E8;
  padding: 8px 0 8px 16px;
  margin: 8px 0 24px;
  font-size: 14px;
}

.me-unavailable > p:first-child {
  font-weight: 600;
}

.me-error-state {
  display: grid;
  gap: 20px;
  padding: 32px;
  border: 1px dashed #C2AECD;
  border-radius: 12px;
  background: #FFFFFFBF;
  margin-top: 16px;
}

.me-error-state h1 {
  font-size: 36px;
  max-width: 850px;
}

.me-error-state > p {
  max-width: 760px;
}

.me-page :is(a, button):focus-visible {
  outline: 3px solid #7843CF;
  outline-offset: 3px;
}

.me-page :is(a, button) {
  touch-action: manipulation;
}

@media (max-width: 1099px) {
  .me-resume-filled,
  .me-resume-empty {
    grid-template-columns: minmax(0, 1.4fr) minmax(0, 1fr);
    gap: 24px;
  }

  .me-resume-aside {
    padding-left: 24px;
  }

  .me-section-heading {
    flex-wrap: wrap;
  }

  .me-stat {
    padding: 20px 16px;
    gap: 12px;
  }

  .me-next {
    align-items: flex-start;
    flex-direction: column;
  }

  .me-review-heading {
    flex-wrap: wrap;
    justify-content: flex-start;
  }
}

@media (max-width: 799px) {
  .me-header {
    gap: 16px;
  }

  .me-grid {
    grid-template-columns: 1fr;
  }

  .me-resume-filled,
  .me-resume-empty {
    grid-template-columns: 1fr;
  }

  .me-resume-aside {
    border-left: 0;
    border-top: 1px solid #D8CBDD;
    padding: 20px 0 0;
  }

  .me-stat {
    align-items: flex-start;
    flex-wrap: wrap;
    gap: 8px;
  }

  .me-stat-arrow {
    display: none;
  }

  .me-stat > span:not(.me-stat-arrow) {
    flex-basis: 100%;
  }

  .me-warning {
    align-items: flex-start;
    flex-direction: column;
  }
}

@media (max-width: 599px) {
  .me-container {
    padding: 24px 20px 48px;
  }

  .me-header {
    flex-direction: column;
  }

  .me-header h1 {
    font-size: 40px;
  }

  .me-logout {
    padding-left: 0;
  }

  .me-resume {
    padding: 24px;
  }

  .me-resume h2 {
    font-size: 28px;
  }

  .me-card {
    padding: 20px;
  }

  .me-section-heading h2 {
    font-size: 26px;
  }

  .me-stat {
    padding: 16px 12px;
    min-height: 100px;
  }

  .me-stat strong {
    font-size: 24px;
  }

  .me-stats {
    grid-template-columns: repeat(3, minmax(0, 1fr));
  }

  .me-stat:first-child {
    padding-left: 0;
  }

  .me-actions {
    align-items: stretch;
    flex-direction: column;
  }

  .me-card-footer {
    align-items: stretch;
    flex-direction: column;
  }

  .me-next > .me-button {
    width: 100%;
  }

  .me-error-state {
    padding: 24px;
  }

  .me-error-state h1 {
    font-size: 30px;
  }

  .me-profile-details > div {
    gap: 16px;
  }
}

@media (prefers-reduced-motion: reduce) {
  .me-page * {
    transition: none !important;
    animation: none !important;
  }
}
`;
