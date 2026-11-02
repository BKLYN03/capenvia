const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_BASE_URL ?? "http://localhost:8080";

export type AdminTag = {
  id: string;
  name: string;
  slug: string;
  category: string;
  description: string | null;
  createdAt: string;
  updatedAt: string;
};

export type AdminDestination = {
  id: string;
  canonicalName: string;
  slug: string;
  description: string | null;
  countryCode: string | null;
  countryName: string | null;
  city: string | null;
  continent: string | null;
  latitude: number | null;
  longitude: number | null;
  averageDailyCost: number | null;
  budgetLevel: string | null;
  ratingAverage: number | null;
  reviewCount: number;
  dataQualityScore: number | null;
  published: boolean;
  shortTagline: string | null;
  heroImageUrl: string | null;
  bestPeriod: string | null;
  primaryLanguage: string | null;
  spokenLanguages: string | null;
  currencyCode: string | null;
  timeZone: string | null;
  safetyLevel: string | null;
  englishProficiency: string | null;
  visaRequiredForFr: boolean | null;
  visaInfo: string | null;
  createdAt: string;
  updatedAt: string;
};

export type DestinationTag = {
  destinationId: string;
  tagId: string;
  tagName: string;
  tagSlug: string;
  tagCategory: string;
  source: string;
  confidence: number | null;
  weight: number | null;
  createdAt: string;
};

export type AdminReview = {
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

export type ReviewModerationStatus = "pending" | "approved" | "rejected";

export type AdminStats = {
  tagCount: number;
  destinationCount: number;
  publishedDestinationCount: number;
  pendingReviewCount: number;
  approvedReviewCount: number;
  rejectedReviewCount: number;
  monthlyContextExpectedRowCount: number;
  monthlyContextRowCount: number;
  destinationsWithCompleteMonthlyContextCount: number;
  destinationsMissingMonthlyContextCount: number;
  destinationsMissingCoordinatesCount: number;
  climateAnomalyCount: number;
  climateAnomalies: AdminClimateAnomaly[];
};

export type AdminClimateAnomaly = {
  destinationName: string;
  slug: string;
  issue: string;
  avgYearTemp: number | null;
  minMonthTemp: number | null;
  maxMonthTemp: number | null;
  latitude: number | null;
  longitude: number | null;
};

export type ReviewAIAnalysisStatus = {
  enabled: boolean;
  provider: string;
  modelName: string;
  modelVersion: string;
  promptVersion: string;
  approvedReviews: number;
  analyzedReviews: number;
  pendingAnalysisReviews: number;
};

export type ReviewAIAnalysisBatchResult = {
  status: "ok" | "partial";
  analyzedReviews: number;
  skippedReviews: number;
  failedReviews: number;
  stoppedReason: string;
  limit: number;
};

export type UpdateAdminDestinationPayload = Partial<{
  canonicalName: string;
  slug: string;
  description: string | null;
  countryCode: string | null;
  countryName: string | null;
  city: string | null;
  continent: string | null;
  latitude: number | null;
  longitude: number | null;
  averageDailyCost: number | null;
  budgetLevel: string | null;
  published: boolean;
  shortTagline: string | null;
  heroImageUrl: string | null;
  bestPeriod: string | null;
  primaryLanguage: string | null;
  spokenLanguages: string | null;
  currencyCode: string | null;
  timeZone: string | null;
  safetyLevel: string | null;
  englishProficiency: string | null;
  visaRequiredForFr: boolean | null;
  visaInfo: string | null;
}>;

export type AssignDestinationTagPayload = {
  tagId: string;
  source?: string | null;
  confidence?: number | null;
  weight?: number | null;
};

export type AdminDestinationImage = {
  id: string;
  destinationId: string;
  imageUrl: string;
  altText: string | null;
  creditLabel: string | null;
  creditUrl: string | null;
  position: number;
  isHero: boolean;
  createdAt: string;
};

export type CreateAdminDestinationImagePayload = {
  imageUrl: string;
  altText?: string | null;
  creditLabel?: string | null;
  creditUrl?: string | null;
  position?: number | null;
  isHero?: boolean | null;
};

export type UpdateAdminDestinationImagePayload = Partial<{
  imageUrl: string;
  altText: string | null;
  creditLabel: string | null;
  creditUrl: string | null;
  position: number | null;
  isHero: boolean | null;
}>;

/*****************************************************************************************/

async function adminFetch<T>(path: string): Promise<T> {
  const response = await fetch(`${API_BASE_URL}${path}`, {
    cache: "no-store",
  });

  if (!response.ok) {
    throw new Error(`Admin API error ${response.status} on ${path}`);
  }

  return response.json();
}

export function getAdminTags() {
  return adminFetch<AdminTag[]>("/admin/tags");
}

export function getAdminDestinations() {
  return adminFetch<AdminDestination[]>("/admin/destinations");
}

export function getAdminDestinationTags(destinationId: string) {
  return adminFetch<DestinationTag[]>(
    `/admin/destinations/${destinationId}/tags`
  );
}

export async function getAdminReviews(
  status?: ReviewModerationStatus | "all"
): Promise<AdminReview[]> {
  const searchParams = new URLSearchParams();

  if (status && status !== "all") {
    searchParams.set("status", status);
  }

  const queryString = searchParams.toString();
  const url = queryString ? `/api/admin/reviews?${queryString}` : "/api/admin/reviews";

  const response = await fetch(url, {
    cache: "no-store",
  });

  if (!response.ok) {
    const errorText = await response.text();

    throw new Error(
      `Impossible de charger les avis. Status ${response.status}: ${errorText}`
    );
  }

  return response.json();
}

export async function moderateAdminReview(
  reviewId: string,
  moderationStatus: ReviewModerationStatus
): Promise<AdminReview> {
  const response = await fetch(`/api/admin/reviews/${reviewId}/moderation`, {
    method: "PATCH",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      moderationStatus,
    }),
  });

  if (!response.ok) {
    const errorText = await response.text();

    throw new Error(
      `Impossible de modérer cet avis. Status ${response.status}: ${errorText}`
    );
  }

  return response.json();
}

export function getAdminStats() {
  return adminFetch<AdminStats>("/admin/stats");
}

export async function updateAdminDestination(
  destinationId: string,
  payload: UpdateAdminDestinationPayload
): Promise<AdminDestination> {
  const response = await fetch(`/api/admin/destinations/${destinationId}`, {
    method: "PUT",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(payload),
  });

  if (!response.ok) {
    const errorText = await response.text();

    throw new Error(
      `Impossible de mettre à jour la destination. Status ${response.status}: ${errorText}`
    );
  }

  return response.json();
}

export async function recalculateAdminDestinationQuality(
  destinationId: string
): Promise<AdminDestination> {
  const response = await fetch(
    `/api/admin/destinations/${destinationId}/data-quality/recalculate`,
    {
      method: "POST",
    }
  );

  if (!response.ok) {
    const errorText = await response.text();

    throw new Error(
      `Impossible de recalculer la qualité. Status ${response.status}: ${errorText}`
    );
  }

  return response.json();
}

export async function getAdminDestinationTagsClient(
  destinationId: string
): Promise<DestinationTag[]> {
  const response = await fetch(
    `/api/admin/destinations/${destinationId}/tags`,
    {
      cache: "no-store",
    }
  );

  if (!response.ok) {
    const errorText = await response.text();

    throw new Error(
      `Impossible de charger les tags de la destination. Status ${response.status}: ${errorText}`
    );
  }

  return response.json();
}

export async function assignAdminDestinationTag(
  destinationId: string,
  payload: AssignDestinationTagPayload
): Promise<DestinationTag> {
  const response = await fetch(
    `/api/admin/destinations/${destinationId}/tags`,
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(payload),
    }
  );

  if (!response.ok) {
    const errorText = await response.text();

    throw new Error(
      `Impossible d’assigner le tag. Status ${response.status}: ${errorText}`
    );
  }

  return response.json();
}

export async function removeAdminDestinationTag(
  destinationId: string,
  tagId: string,
  source: string
): Promise<void> {
  const response = await fetch(
    `/api/admin/destinations/${destinationId}/tags/${tagId}?source=${encodeURIComponent(
      source
    )}`,
    {
      method: "DELETE",
    }
  );

  if (!response.ok) {
    const errorText = await response.text();

    throw new Error(
      `Impossible de retirer le tag. Status ${response.status}: ${errorText}`
    );
  }
}

export async function createAdminDestinationImage(
  destinationId: string,
  payload: CreateAdminDestinationImagePayload
): Promise<AdminDestinationImage> {
  const response = await fetch(
    `/api/admin/destinations/${destinationId}/images`,
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(payload),
    }
  );

  if (!response.ok) {
    const errorText = await response.text();

    throw new Error(
      `Impossible d’ajouter l’image. Status ${response.status}: ${errorText}`
    );
  }

  return response.json();
}

export async function updateAdminDestinationImage(
  imageId: string,
  payload: UpdateAdminDestinationImagePayload
): Promise<AdminDestinationImage> {
  const response = await fetch(`/api/admin/destination-images/${imageId}`, {
    method: "PATCH",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(payload),
  });

  if (!response.ok) {
    const errorText = await response.text();

    throw new Error(
      `Impossible de modifier l’image. Status ${response.status}: ${errorText}`
    );
  }

  return response.json();
}

export async function deleteAdminDestinationImage(
  imageId: string
): Promise<void> {
  const response = await fetch(`/api/admin/destination-images/${imageId}`, {
    method: "DELETE",
  });

  if (!response.ok) {
    const errorText = await response.text();

    throw new Error(
      `Impossible de supprimer l’image. Status ${response.status}: ${errorText}`
    );
  }
}

export async function getReviewAIAnalysisStatus(): Promise<ReviewAIAnalysisStatus> {
  const response = await fetch("/api/admin/reviews/ai-analysis/status", {
    cache: "no-store",
  });

  if (!response.ok) {
    const errorText = await response.text();

    throw new Error(
      `Impossible de charger le statut IA. Status ${response.status}: ${errorText}`
    );
  }

  return response.json();
}

export async function analyzeApprovedReviews(
  limit = 10
): Promise<ReviewAIAnalysisBatchResult> {
  const response = await fetch(
    `/api/admin/reviews/analyze-approved?limit=${encodeURIComponent(limit)}`,
    {
      method: "POST",
      cache: "no-store",
    }
  );

  if (!response.ok) {
    const errorText = await response.text();

    throw new Error(
      `Impossible d’analyser les avis. Status ${response.status}: ${errorText}`
    );
  }

  return response.json();
}
