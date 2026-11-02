import { cookies } from "next/headers";
import { NextRequest, NextResponse } from "next/server";

const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_BASE_URL ?? "http://localhost:8080";

const ADMIN_AUTH_COOKIE_NAME = "destimatch.admin.token";

type RouteContext = {
  params: Promise<{
    id: string;
  }>;
};

async function getAdminToken() {
  const cookieStore = await cookies();

  return cookieStore.get(ADMIN_AUTH_COOKIE_NAME)?.value ?? null;
}

export async function GET(_: NextRequest, context: RouteContext) {
  const { id } = await context.params;
  const token = await getAdminToken();

  if (!token) {
    return NextResponse.json(
      { message: "Non authentifié." },
      { status: 401 }
    );
  }

  const backendResponse = await fetch(
    `${API_BASE_URL}/admin/destinations/${encodeURIComponent(id)}/images`,
    {
      headers: {
        Authorization: `Bearer ${token}`,
        Accept: "application/json",
      },
      cache: "no-store",
    }
  );

  const responseBody = await backendResponse.text();

  return new NextResponse(responseBody, {
    status: backendResponse.status,
    headers: {
      "Content-Type":
        backendResponse.headers.get("content-type") ?? "application/json",
    },
  });
}

export async function POST(request: NextRequest, context: RouteContext) {
  const { id } = await context.params;
  const token = await getAdminToken();

  if (!token) {
    return NextResponse.json(
      { message: "Non authentifié." },
      { status: 401 }
    );
  }

  const body = await request.text();

  const backendResponse = await fetch(
    `${API_BASE_URL}/admin/destinations/${encodeURIComponent(id)}/images`,
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
        Authorization: `Bearer ${token}`,
      },
      body,
      cache: "no-store",
    }
  );

  const responseBody = await backendResponse.text();

  return new NextResponse(responseBody, {
    status: backendResponse.status,
    headers: {
      "Content-Type":
        backendResponse.headers.get("content-type") ?? "application/json",
    },
  });
}
