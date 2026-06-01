import { type NextRequest, NextResponse } from "next/server";

import { REFRESH_COOKIE, callBackend, clearRefreshCookie } from "@/lib/auth/bff";

export async function POST(req: NextRequest): Promise<NextResponse> {
  const refreshToken = req.cookies.get(REFRESH_COOKIE)?.value;
  if (refreshToken) {
    await callBackend("/auth/logout", {
      method: "POST",
      body: JSON.stringify({ refreshToken }),
    }).catch(() => undefined);
  }
  const res = NextResponse.json({ success: true });
  clearRefreshCookie(res);
  return res;
}
