import "server-only";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import type {
  AdminDestination,
  AdminDestinationImage,
  AdminStats,
  AdminTag,
  DestinationTag,
} from "@/lib/api/admin";

const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_BASE_URL ?? "http://localhost:8080";

const ADMIN_AUTH_COOKIE_NAME = "destimatch.admin.token";

async function getAdminToken() {
  const cookieStore = await cookies();
  return cookieStore.get(ADMIN_AUTH_COOKIE_NAME)?.value ?? null;
}

async function adminServerFetch<T>(path: string): Promise<T> {
  const token = await getAdminToken();

  if (!token) {
    redirect("/admin/login");
  }

  const response = await fetch(`${API_BASE_URL}${path}`, {
    headers: {
      Authorization: `Bearer ${token}`,
      Accept: "application/json",
      "Content-Type": "application/json",
    },
    cache: "no-store",
  });

  if (response.status === 401 || response.status === 403) {
    redirect("/admin/login");
  }

  if (!response.ok) {
    const errorText = await response.text();

    throw new Error(
      `Admin API error ${response.status} on ${path}: ${errorText}`
    );
  }

  return response.json();
}

export function getAdminStats() {
  return adminServerFetch<AdminStats>("/admin/stats");
}

export function getAdminTags() {
  return adminServerFetch<AdminTag[]>("/admin/tags");
}

export function getAdminDestinations() {
  return adminServerFetch<AdminDestination[]>("/admin/destinations");
}

export function getAdminDestinationTags(destinationId: string) {
  return adminServerFetch<DestinationTag[]>(
    `/admin/destinations/${destinationId}/tags`
  );
}

export function getAdminDestination(destinationId: string) {
  return adminServerFetch<AdminDestination>(
    `/admin/destinations/${destinationId}`
  );
}

export function getAdminDestinationImages(destinationId: string) {
  return adminServerFetch<AdminDestinationImage[]>(
    `/admin/destinations/${destinationId}/images`
  );
}
