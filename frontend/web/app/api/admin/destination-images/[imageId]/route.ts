import { cookies } from "next/headers";
import { NextRequest, NextResponse } from "next/server";

const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_BASE_URL ?? "http://localhost:8080";

const ADMIN_AUTH_COOKIE_NAME = "destimatch.admin.token";

type RouteContext = {
  params: Promise<{
    imageId: string;
  }>;
};

async function getAdminToken() {
  const cookieStore = await cookies();

  return cookieStore.get(ADMIN_AUTH_COOKIE_NAME)?.value ?? null;
}

export async function PATCH(request: NextRequest, context: RouteContext) {
  const { imageId } = await context.params;
  const token = await getAdminToken();

  if (!token) {
    return NextResponse.json(
      { message: "Non authentifié." },
      { status: 401 }
    );
  }

  const body = await request.text();

  const backendResponse = await fetch(
    `${API_BASE_URL}/admin/destination-images/${encodeURIComponent(imageId)}`,
    {
      method: "PATCH",
      headers: {
        "Content-Type": "application/json",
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

export async function DELETE(_: NextRequest, context: RouteContext) {
  const { imageId } = await context.params;
  const token = await getAdminToken();

  if (!token) {
    return NextResponse.json(
      { message: "Non authentifié." },
      { status: 401 }
    );
  }

  const backendResponse = await fetch(
    `${API_BASE_URL}/admin/destination-images/${encodeURIComponent(imageId)}`,
    {
      method: "DELETE",
      headers: {
        Authorization: `Bearer ${token}`,
      },
      cache: "no-store",
    }
  );

  if (backendResponse.status === 204) {
    return new NextResponse(null, { status: 204 });
  }

  const responseBody = await backendResponse.text();

  return new NextResponse(responseBody, {
    status: backendResponse.status,
    headers: {
      "Content-Type":
        backendResponse.headers.get("content-type") ?? "application/json",
    },
  });
}
