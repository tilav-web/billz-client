import { type NextRequest, NextResponse } from "next/server";

import { callBackend, sessionResponse } from "@/lib/auth/bff";

export async function POST(req: NextRequest): Promise<NextResponse> {
  const body: unknown = await req.json();
  const { status, json } = await callBackend("/auth/login", {
    method: "POST",
    body: JSON.stringify(body),
  });

  if (!json || json.success === false || !json.data) {
    return NextResponse.json(
      json ?? { success: false, error: { code: "BACKEND_ERROR", message: "Server xatosi" } },
      { status: status || 502 },
    );
  }

  // 2FA kerak bo'lsa — sessiya o'rnatilmaydi, client 2FA sahifasiga o'tadi.
  if (json.data.twoFactorRequired) {
    return NextResponse.json({ success: true, data: json.data });
  }

  return sessionResponse(json.data);
}
