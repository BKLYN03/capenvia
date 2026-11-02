import { cookies } from "next/headers";
import { NextRequest, NextResponse } from "next/server";

const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_BASE_URL ?? "http://localhost:8080";

const ADMIN_AUTH_COOKIE_NAME = "destimatch.admin.token";

export async function GET(request: NextRequest) {
  const cookieStore = await cookies();
  const token = cookieStore.get(ADMIN_AUTH_COOKIE_NAME)?.value;

  if (!token) {
    return NextResponse.json(
      { message: "Non authentifié." },
      { status: 401 }
    );
  }

  const status = request.nextUrl.searchParams.get("status");
  const queryString = status ? `?status=${encodeURIComponent(status)}` : "";

  const backendResponse = await fetch(
    `${API_BASE_URL}/api/admin/reviews${queryString}`,
    {
      headers: {
        Authorization: `Bearer ${token}`,
      },
      cache: "no-store",
    }
  );

  const body = await backendResponse.text();

  return new NextResponse(body, {
    status: backendResponse.status,
    headers: {
      "Content-Type":
        backendResponse.headers.get("content-type") ?? "application/json",
    },
  });
}
