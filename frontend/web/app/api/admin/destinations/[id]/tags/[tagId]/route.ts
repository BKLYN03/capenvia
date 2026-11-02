import { cookies } from "next/headers";
import { NextRequest, NextResponse } from "next/server";

const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_BASE_URL ?? "http://localhost:8080";

const ADMIN_AUTH_COOKIE_NAME = "destimatch.admin.token";

type RouteContext = {
  params: Promise<{
    id: string;
    tagId: string;
  }>;
};

export async function DELETE(request: NextRequest, context: RouteContext) {
  const { id, tagId } = await context.params;

  const cookieStore = await cookies();
  const token = cookieStore.get(ADMIN_AUTH_COOKIE_NAME)?.value;

  if (!token) {
    return NextResponse.json(
      { message: "Non authentifié." },
      { status: 401 }
    );
  }

  const source = request.nextUrl.searchParams.get("source") ?? "manual";

  const backendResponse = await fetch(
    `${API_BASE_URL}/admin/destinations/${encodeURIComponent(
      id
    )}/tags/${encodeURIComponent(tagId)}?source=${encodeURIComponent(source)}`,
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
