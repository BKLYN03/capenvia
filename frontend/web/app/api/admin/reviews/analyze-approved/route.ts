import { cookies } from "next/headers";
import { NextRequest, NextResponse } from "next/server";

const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_BASE_URL ?? "http://localhost:8080";

const ADMIN_AUTH_COOKIE_NAME = "destimatch.admin.token";

export async function POST(request: NextRequest) {
  const cookieStore = await cookies();
  const token = cookieStore.get(ADMIN_AUTH_COOKIE_NAME)?.value;

  if (!token) {
    return NextResponse.json(
      { message: "Admin authentication required." },
      { status: 401 }
    );
  }

  const limit = request.nextUrl.searchParams.get("limit") ?? "10";

  const response = await fetch(
    `${API_BASE_URL}/api/admin/reviews/analyze-approved?limit=${encodeURIComponent(
      limit
    )}`,
    {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`,
        Accept: "application/json",
      },
      cache: "no-store",
    }
  );

  const body = await response.text();

  return new NextResponse(body, {
    status: response.status,
    headers: {
      "Content-Type":
        response.headers.get("Content-Type") ?? "application/json",
    },
  });
}
