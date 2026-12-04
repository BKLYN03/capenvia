const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_BASE_URL ?? "http://localhost:8080";

export type PublicDestinationTag = {
  id: string;
  name: string;
  slug: string;
  category: string;
  description: string;
};

export type PublicDestinationImage = {
  id: string;
  imageUrl: string;
  altText: string | null;
  creditLabel: string | null;
  creditUrl: string | null;
  position: number;
  isHero: boolean;
};

export type PublicDestinationListItem = {
  id: string;
  name: string;
  slug: string;
  countryName: string | null;
  city: string | null;
  continent: string | null;
  averageDailyCost: number | null;
  budgetLevel: string | null;
  shortTagline: string | null;
  heroImageUrl: string | null;
  bestPeriod: string | null;
  currencyCode: string | null;
  safetyLevel: string | null;
  aiScoreCleanliness: number | null;
  aiScorePrice: number | null;
  aiScoreVibe: number | null;
  aiSignalsReviewCount: number | null;
  tags: PublicDestinationTag[];
};

export type PublicDestinationBudgetProfile = {
  id: string;
  level: string;
  minDailyCost: number | null;
  typicalDailyCost: number | null;
  maxDailyCost: number | null;
  currencyCode: string;
  assumptions: string | null;
  position: number;
  geographicScope?: string;
  sourceName?: string | null;
  sourceUrl?: string | null;
  verifiedOn?: string | null;
};

export type PublicDestinationHighlight = {
  id: string;
  name: string;
  type: string | null;
  shortDescription: string | null;
  imageUrl: string | null;
  imageAlt: string | null;
  creditLabel: string | null;
  creditUrl: string | null;
  bestForTags: string | null;
  costLevel: string | null;
  visitDuration: string | null;
  position: number;
  latitude: number | null;
  longitude: number | null;
  locationNote: string | null;
  sourceName?: string | null;
  sourceUrl?: string | null;
  verifiedOn?: string | null;
};

export type PublicDestinationArrivalPoint = {
  id: string;
  kind: "airport" | "train_station" | "port" | string;
  name: string;
  code: string | null;
  accessNote: string | null;
  sourceName: string;
  sourceUrl: string;
  verifiedOn: string;
};

export type PublicDestinationContentSource = {
  sourceName: string;
  sourceUrl: string;
  verifiedOn: string;
};

export type PublicDestination = {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  countryCode: string | null;
  countryName: string | null;
  city: string | null;
  continent: string | null;
  latitude: number | null;
  longitude: number | null;
  coordinatesSource?: PublicDestinationContentSource | null;
  averageDailyCost: number | null;
  budgetLevel: string | null;
  ratingAverage: number | null;
  reviewCount: number;
  aiScoreCleanliness: number | null;
  aiScorePrice: number | null;
  aiScoreVibe: number | null;
  aiSignalsReviewCount: number | null;
  weightedRating: number | null;
  shortTagline: string | null;
  sourceName?: string | null;
  sourceUrl?: string | null;
  verifiedOn?: string | null;
  heroImageUrl: string | null;
  bestPeriod: string | null;
  primaryLanguage: string | null;
  spokenLanguages: string | null;
  currencyCode: string | null;
  timeZone: string | null;
  safetyLevel: string | null;
  safetySource?: PublicDestinationContentSource | null;
  englishProficiency: string | null;
  visaRequiredForFr: boolean | null;
  visaInfo: string | null;
  tags: PublicDestinationTag[];
  images: PublicDestinationImage[];
  budgetProfiles: PublicDestinationBudgetProfile[];
  highlights: PublicDestinationHighlight[];
  arrivalPoints?: PublicDestinationArrivalPoint[] | null;
};

export type PublicMonthlyContext = {
  id: string;
  month: number;
  climateAvgTempC: number | null;
  climateMinTempC: number | null;
  climateMaxTempC: number | null;
  climatePrecipitationMm: number | null;
  climateSource: string | null;
  crowdLevel: string | null;
  safetyLevel: string | null;
  safetyAdvisoryText: string | null;
  safetySource: string | null;
  costIndex: number | null;
  costCurrency: string | null;
  costSource: string | null;
  weatherScore: number | null;
  crowdIndex: number | null;
  seasonalCostMultiplier: number | null;
  eventDensityScore: number | null;
  safetyContextScore: number | null;
  bestForTags: Record<string, unknown> | null;
  sourceConfidence: number | null;
  updatedAt: string;
};

export type DepartureCity = {
  id: number;
  name: string;
  regionName: string | null;
  countryCode: string;
  latitude: number;
  longitude: number;
};

export function isDepartureCity(value: unknown): value is DepartureCity {
  if (!value || typeof value !== "object") return false;
  const city = value as Record<string, unknown>;
  return typeof city.id === "number" && Number.isSafeInteger(city.id) && city.id > 0
    && typeof city.name === "string" && city.name.trim().length > 0
    && (city.regionName === null || typeof city.regionName === "string")
    && typeof city.countryCode === "string" && /^[A-Z]{2}$/.test(city.countryCode)
    && typeof city.latitude === "number" && Number.isFinite(city.latitude) && Math.abs(city.latitude) <= 90
    && typeof city.longitude === "number" && Number.isFinite(city.longitude) && Math.abs(city.longitude) <= 180;
}

export type CreateTripIntentPayload = {
  travelerType: "solo" | "couple" | "family" | "friends";
  departureCountryCode?: string;
  departureCityId?: number;
  budgetLevel?: "low" | "medium" | "high" | "premium";
  durationDays?: number;
  preferredPeriod?: string;
  preferredContinents?: string[];
  climatePreference?: string;
  rhythmPreference?: string;
  safetyImportance?: "low" | "medium" | "high";
  languageComfort?: "low" | "medium" | "high";
  selectedTagIds?: string[];
};

export type TripIntentResponse = {
  id: string;
  travelerType: string;
  departureCountryCode: string | null;
  departureCity?: DepartureCity | null;
  budgetLevel: string | null;
  durationDays: number | null;
  preferredPeriod: string | null;
  preferredContinents: string[];
  climatePreference: string | null;
  rhythmPreference: string | null;
  safetyImportance: string | null;
  languageComfort: string | null;
  selectedTags: PublicDestinationTag[];
  createdAt: string;
};

export type RecommendationRequest = {
  tripIntentId: string;
};

export type RecommendationTravelerSignals = {
  analyzedReviewCount: number | null;
  cleanlinessScore: number | null;
  priceScore: number | null;
  vibeScore: number | null;
};

export type ScoreBreakdown = {
  tagAffinity: number;
  contextFit: number;
  dataConfidence: number;
  profileFit: number;
  feedbackFit: number;
  wishlistFit: number;
  evidenceScore: number;
};

export type RecommendationMatchedBudgetProfile = {
  level: string;
  typicalDailyCost: number | null;
  currencyCode: string | null;
};

export type RecommendationGeographicContext = {
  originMode: "selected_city" | "country_reference" | "legacy_country_reference" | "default_reference";
  countryCode: string | null;
  cityName: string | null;
  regionName: string | null;
  approximateDistanceKm: number | null;
};

export type RecommendationAccessibilitySummary = {
  level: "positive" | "neutral" | "warning" | string;
  label: string;
  description: string;
  tradeoffs: string[];
  geographicContext?: RecommendationGeographicContext | null;
};

export type RecommendationPresentationImage = {
  imageUrl: string;
  altText: string | null;
  creditLabel: string | null;
  creditUrl: string | null;
};

export type RecommendationResult = {
  presentationImage?: RecommendationPresentationImage | null;
  destinationId: string;
  destinationName: string;
  slug: string;
  countryName: string | null;
  continent: string | null;
  latitude: number | null;
  longitude: number | null;
  shortTagline: string | null;
  averageDailyCost: number | null;
  currencyCode: string | null;
  budgetLevel: string | null;
  matchedBudgetProfile: RecommendationMatchedBudgetProfile | null;
  safetyLevel: string | null;
  score: number;
  accessibilitySummary: RecommendationAccessibilitySummary | null;
  travelerSignals: RecommendationTravelerSignals | null;
  scoreBreakdown: ScoreBreakdown;
  matchedTags: string[];
  reasons: string[];
  tradeoffs: string[];
};

export type RecommendationSearchContext = {
  preferredContinents: string[];
  continentFilterApplied: boolean;
  publishedDestinationCount: number;
  eligibleDestinationCount: number;
};

export type RecommendationResponse = {
  sessionId: string;
  tripIntentId: string;
  searchContext?: RecommendationSearchContext | null;
  results: RecommendationResult[];
};

export type FeedbackType =
  | "liked"
  | "saved"
  | "disliked"
  | "too_expensive"
  | "too_touristic"
  | "not_my_style"
  | "bad_period"
  | "hidden";

export type FeedbackResponse = {
  id: string;
  destinationId: string;
  sessionId: string | null;
  feedbackType: FeedbackType;
  reason: string | null;
  createdAt: string;
};

export type PublicReview = {
  id: string;
  rating: number;
  content: string | null;
  detectedLanguage: string | null;
  createdAt: string;
};

export type CreateRecommendationsPayload = {
  tripIntentId: string;
};

export type CreateFeedbackPayload = {
  destinationId: string;
  sessionId?: string | null;
  feedbackType: FeedbackType;
  reason?: string | null;
};

export type UserFeedback = {
  id: string;
  destinationId: string;
  sessionId: string | null;
  feedbackType: FeedbackType;
  reason: string | null;
  createdAt: string;
};

export type CreateDestinationReviewPayload = {
  rating: number;
  content?: string | null;
};

export type UserReviewResponse = {
  id: string;
  destinationId: string;
  destinationName: string;
  destinationSlug: string;
  rating: number;
  content: string | null;
  moderationStatus: string;
  createdAt: string;
  updatedAt: string;
};

/*****************************************************************************************/

function authHeaders(token?: string): HeadersInit {
  return token
    ? {
      Authorization: `Bearer ${token}`,
    }
    : {};
}

async function publicFetch<T>(path: string): Promise<T> {
  const response = await fetch(`${API_BASE_URL}${path}`, {
    cache: "no-store",
  });

  if (!response.ok) {
    throw new Error(`Public API error ${response.status} on ${path}`);
  }

  return response.json();
}

export function getPublicDestinations() {
  return publicFetch<PublicDestinationListItem[]>("/api/destinations");
}

export function getPublicDestination(slug: string) {
  return publicFetch<PublicDestination>(
    `/api/destinations/${encodeURIComponent(slug)}`
  );
}

export async function getDepartureCities(
  countryCode: string,
  query: string,
  signal?: AbortSignal,
): Promise<DepartureCity[]> {
  const params = new URLSearchParams({ countryCode, q: query });
  const response = await fetch(`${API_BASE_URL}/api/departure-cities?${params}`, {
    cache: "no-store", credentials: "omit", signal,
  });
  if (!response.ok) throw new Error("La recherche de villes est momentanément indisponible.");
  const cities: unknown = await response.json();
  if (!Array.isArray(cities) || cities.length > 10
      || !cities.every((city) => isDepartureCity(city) && city.countryCode === countryCode)
      || new Set(cities.map((city: DepartureCity) => city.id)).size !== cities.length) {
    throw new Error("La réponse de recherche des villes n’est pas exploitable.");
  }
  return cities as DepartureCity[];
}

export function getPublicTags() {
  return publicFetch<PublicDestinationTag[]>("/api/tags");
}

export async function createTripIntent(
  payload: CreateTripIntentPayload,
  token?: string
) {
  const response = await fetch(`${API_BASE_URL}/api/trip-intents`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      ...authHeaders(token),
    },
    body: JSON.stringify(payload),
  });

  if (!response.ok) {
    throw new Error("Impossible de créer l’intention de voyage.");
  }

  return response.json();
}

export async function createRecommendations(
  payload: CreateRecommendationsPayload,
  token?: string
) {
  const response = await fetch(`${API_BASE_URL}/api/recommendations`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      ...authHeaders(token),
    },
    body: JSON.stringify(payload),
  });

  if (!response.ok) {
    throw new Error("Impossible de générer les recommandations.");
  }

  return response.json();
}

export function getTripIntent(id: string) {
  return publicFetch<TripIntentResponse>(
    `/api/trip-intents/${encodeURIComponent(id)}`
  );
}

export function getRecommendationSession(sessionId: string) {
  return publicFetch<RecommendationResponse>(
    `/api/recommendations/${encodeURIComponent(sessionId)}`
  );
}

export async function createFeedback(
  payload: CreateFeedbackPayload,
  token?: string
) {
  const response = await fetch(`${API_BASE_URL}/api/feedback`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      ...authHeaders(token),
    },
    body: JSON.stringify(payload),
  });

  if (!response.ok) {
    throw new Error("Impossible d’enregistrer le feedback.");
  }

  return response.json();
}

export async function getDestinationReviews(
  slug: string
): Promise<PublicReview[]> {
  const response = await fetch(
    `${API_BASE_URL}/api/destinations/${encodeURIComponent(slug)}/reviews`, {
      cache: "no-store",
    }
  );

  if (!response.ok) {
    throw new Error("Impossible de charger les avis.");
  }

  return response.json();
}

export async function getMyFeedbacks(
  token: string,
  sessionId?: string
): Promise<UserFeedback[]> {
  const searchParams = new URLSearchParams();

  if (sessionId) {
    searchParams.set("sessionId", sessionId);
  }

  const queryString = searchParams.toString();

  const response = await fetch(
    `${API_BASE_URL}/api/feedback/mine${queryString ? `?${queryString}` : ""}`,
    {
      headers: {
        ...authHeaders(token),
      },
      cache: "no-store",
    }
  );

  if (!response.ok) {
    throw new Error("Impossible de charger vos retours.");
  }

  return response.json();
}

export async function deleteMyFeedbackForDestination(
  destinationId: string,
  token: string
) {
  const searchParams = new URLSearchParams({
    destinationId,
  });

  const response = await fetch(
    `${API_BASE_URL}/api/feedback/mine?${searchParams.toString()}`,
    {
      method: "DELETE",
      headers: {
        ...authHeaders(token),
      },
    }
  );

  if (!response.ok) {
    throw new Error("Impossible de retirer votre retour.");
  }
}

export async function createDestinationReview(
  slug: string,
  payload: CreateDestinationReviewPayload,
  token: string
): Promise<UserReviewResponse> {
  const response = await fetch(
    `${API_BASE_URL}/api/destinations/${encodeURIComponent(slug)}/reviews`,
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        ...authHeaders(token),
      },
      body: JSON.stringify(payload),
    }
  );

  if (!response.ok) {
    const errorText = await response.text();

    throw new Error(
      errorText || "Impossible d’envoyer votre avis pour le moment."
    );
  }

  return response.json();
}

export function getDestinationContext(slug: string) {
  return publicFetch<PublicMonthlyContext[]>(
    `/api/destinations/${encodeURIComponent(slug)}/context`
  );
}
