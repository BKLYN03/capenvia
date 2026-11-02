const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_BASE_URL ?? "http://localhost:8080";

export type WishlistItem = {
  id: string;
  destinationId: string;
  destinationName: string;
  destinationSlug: string;
  countryName: string | null;
  note: string | null;
  createdAt: string;
};

export type UserReview = {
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

export type SaveWishlistPayload = {
  destinationId: string;
  note?: string | null;
};

export type UserRecommendationSession = {
  sessionId: string;
  tripIntentId: string;
  travelerType: string | null;
  budgetLevel: string | null;
  durationDays: number | null;
  preferredPeriod: string | null;
  createdAt: string;
  topDestinationName: string | null;
  topDestinationSlug: string | null;
  topScore: number | null;
  usedProfile: boolean;
  usedFeedback: boolean;
  usedWishlist: boolean;
};

export type UserProfile = {
  id: string;
  userId: string;
  primaryPersona: string;
  budgetLevel: string | null;
  baseDailyBudget: number | null;
  budgetFlexibilityPercent: number | null;
  crowdTolerance: string | null;
  safetySensitivity: string | null;
  accessibilityNeeds: string | null;
  preferredContinents: string[] | null;
  excludedContinents: string[] | null;
  createdAt: string;
  updatedAt: string;
};

export type UpdateUserProfilePayload = {
  primaryPersona?: string | null;
  budgetLevel?: string | null;
  baseDailyBudget?: number | null;
  budgetFlexibilityPercent?: number | null;
  crowdTolerance?: string | null;
  safetySensitivity?: string | null;
  accessibilityNeeds?: string | null;
  preferredContinents?: string[] | null;
  excludedContinents?: string[] | null;
};

export async function getMyWishlist(token: string): Promise<WishlistItem[]> {
  const response = await fetch(`${API_BASE_URL}/api/me/wishlist`, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
    cache: "no-store",
  });

  if (!response.ok) {
    throw new Error("Impossible de charger la wishlist.");
  }

  return response.json();
}

export async function getMyReviews(token: string): Promise<UserReview[]> {
  const response = await fetch(`${API_BASE_URL}/api/me/reviews`, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
    cache: "no-store",
  });

  if (!response.ok) {
    throw new Error("Impossible de charger les avis.");
  }

  return response.json();
}

export async function saveWishlistItem(
  token: string,
  payload: SaveWishlistPayload
): Promise<WishlistItem> {
  const response = await fetch(`${API_BASE_URL}/api/me/wishlist`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(payload),
    cache: "no-store",
  });

  if (!response.ok) {
    throw new Error("Impossible de sauvegarder cette destination.");
  }

  return response.json();
}

export async function deleteWishlistItem(
  token: string,
  destinationId: string
): Promise<void> {
  const response = await fetch(
    `${API_BASE_URL}/api/me/wishlist/${destinationId}`,
    {
      method: "DELETE",
      headers: {
        Authorization: `Bearer ${token}`,
      },
      cache: "no-store",
    }
  );

  if (!response.ok) {
    throw new Error("Impossible de retirer cette destination.");
  }
}

export async function getMyRecommendationSessions(
  token: string
): Promise<UserRecommendationSession[]> {
  const response = await fetch(
    `${API_BASE_URL}/api/me/recommendation-sessions`,
    {
      headers: {
        Authorization: `Bearer ${token}`,
      },
      cache: "no-store",
    }
  );

  if (!response.ok) {
    throw new Error("Impossible de charger les recommandations.");
  }

  return response.json();
}

export async function getMyProfile(token: string): Promise<UserProfile> {
  const response = await fetch(`${API_BASE_URL}/api/me/profile`, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
    cache: "no-store",
  });

  if (!response.ok) {
    throw new Error("Impossible de charger le profil voyage.");
  }

  return response.json();
}

export async function updateMyProfile(
  token: string,
  payload: UpdateUserProfilePayload
): Promise<UserProfile> {
  const response = await fetch(`${API_BASE_URL}/api/me/profile`, {
    method: "PATCH",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(payload),
    cache: "no-store",
  });

  if (!response.ok) {
    throw new Error("Impossible de mettre à jour le profil voyage.");
  }

  return response.json();
}
