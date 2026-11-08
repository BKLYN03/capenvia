const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_BASE_URL ?? "http://localhost:8080";

export type AuthUser = {
  id: string;
  email: string;
  displayName: string | null;
  createdAt: string;
};

export type AuthResponse = {
  token: string;
  user: AuthUser;
};

export type RegisterPayload = {
  email: string;
  password: string;
  displayName?: string | null;
};

export type LoginPayload = {
  email: string;
  password: string;
};

export type PasswordResetResponse = {
  message: string;
};

export async function register(payload: RegisterPayload): Promise<AuthResponse> {
  const response = await fetch(`${API_BASE_URL}/api/auth/register`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(payload),
    cache: "no-store",
  });

  if (!response.ok) {
    throw new Error("Impossible de créer le compte.");
  }

  return response.json();
}

export async function login(payload: LoginPayload): Promise<AuthResponse> {
  const response = await fetch(`${API_BASE_URL}/api/auth/login`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(payload),
    cache: "no-store",
  });

  if (!response.ok) {
    throw new Error("Email ou mot de passe incorrect.");
  }

  return response.json();
}

export async function requestPasswordReset(email: string): Promise<PasswordResetResponse> {
  const response = await fetch(`${API_BASE_URL}/api/auth/password/forgot`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ email }),
    cache: "no-store",
  });

  if (!response.ok) {
    throw new Error("L’envoi de l’e-mail est temporairement indisponible. Réessayez plus tard.");
  }

  return response.json();
}

export async function resetPassword(
  token: string,
  password: string,
): Promise<PasswordResetResponse> {
  const response = await fetch(`${API_BASE_URL}/api/auth/password/reset`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ token, password }),
    cache: "no-store",
  });

  if (!response.ok) {
    throw new Error("Ce lien est invalide ou a expiré. Demandez un nouveau lien.");
  }

  return response.json();
}

export async function getMe(token: string): Promise<AuthUser> {
  const response = await fetch(`${API_BASE_URL}/api/auth/me`, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
    cache: "no-store",
  });

  if (!response.ok) {
    throw new Error("Session invalide.");
  }

  return response.json();
}
