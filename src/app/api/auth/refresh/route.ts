import { type NextRequest, NextResponse } from "next/server";

import { REFRESH_COOKIE, callBackend, clearRefreshCookie, sessionResponse } from "@/lib/auth/bff";

export async function POST(req: NextRequest): Promise<NextResponse> {
  const refreshToken = req.cookies.get(REFRESH_COOKIE)?.value;
  if (!refreshToken) {
    return NextResponse.json(
      { success: false, error: { code: "NO_SESSION", message: "Sessiya topilmadi" } },
      { status: 401 },
    );
  }

  const { status, json } = await callBackend("/auth/refresh", {
    method: "POST",
    body: JSON.stringify({ refreshToken }),
  });

  if (!json || json.success === false || !json.data?.accessToken) {
    // Refresh muvaffaqiyatsiz (reuse/expired) — cookie tozalanadi.
    const res = NextResponse.json(
      json ?? { success: false, error: { code: "REFRESH_FAILED", message: "Sessiya yangilanmadi" } },
      { status: status || 401 },
    );
    clearRefreshCookie(res);
    return res;
  }

  return sessionResponse(json.data);
}
