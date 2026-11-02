const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_BASE_URL ?? "http://localhost:8080";

export type AdminUser = {
  id: string;
  username: string;
};

export type AdminAuthResponse = {
  token: string;
  admin: AdminUser;
};

export type AdminLoginPayload = {
  username: string;
  password: string;
};

export async function adminLogin(
  payload: AdminLoginPayload
): Promise<AdminAuthResponse> {
  const response = await fetch(`${API_BASE_URL}/api/admin/auth/login`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(payload),
    cache: "no-store",
  });

  if (!response.ok) {
    throw new Error("Identifiants admin incorrects.");
  }

  return response.json();
}
