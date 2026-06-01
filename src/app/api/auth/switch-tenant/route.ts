import { type NextRequest, NextResponse } from "next/server";

import { callBackend, sessionResponse } from "@/lib/auth/bff";

export async function POST(req: NextRequest): Promise<NextResponse> {
  const auth = req.headers.get("authorization");
  const body: unknown = await req.json();

  const { status, json } = await callBackend("/auth/switch-tenant", {
    method: "POST",
    headers: auth ? { Authorization: auth } : {},
    body: JSON.stringify(body),
  });

  if (!json || json.success === false || !json.data?.accessToken) {
    return NextResponse.json(
      json ?? { success: false, error: { code: "BACKEND_ERROR", message: "Server xatosi" } },
      { status: status || 502 },
    );
  }

  return sessionResponse(json.data);
}
