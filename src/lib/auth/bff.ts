import "server-only";
import { NextResponse } from "next/server";

/** BFF (Next route handler) server-side helperlari — httpOnly refresh cookie boshqaruvi. */

export const INTERNAL_API = process.env.API_INTERNAL_URL ?? "http://localhost:3100";
export const REFRESH_COOKIE = "billz_rt";
const REFRESH_MAX_AGE = 60 * 60 * 24 * 30; // 30 kun (backend refresh TTL)

export interface LoginSuccess {
  twoFactorRequired?: boolean;
  twoFactorToken?: string;
  accessToken?: string;
  refreshToken?: string;
  user?: unknown;
  memberships?: unknown;
  activeTenantId?: string | null;
  activeBranchId?: string | null;
}

export interface Envelope<T> {
  success: boolean;
  data?: T;
  error?: { code: string; message: string; details?: unknown };
}

export async function callBackend(
  path: string,
  init: RequestInit,
): Promise<{ status: number; json: Envelope<LoginSuccess> | null }> {
  const r = await fetch(`${INTERNAL_API}/api/v1${path}`, {
    ...init,
    headers: { "Content-Type": "application/json", ...(init.headers ?? {}) },
    cache: "no-store",
  });
  let json: Envelope<LoginSuccess> | null = null;
  try {
    json = (await r.json()) as Envelope<LoginSuccess>;
  } catch {
    json = null;
  }
  return { status: r.status, json };
}

export function setRefreshCookie(res: NextResponse, token: string): void {
  res.cookies.set(REFRESH_COOKIE, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: REFRESH_MAX_AGE,
  });
}

export function clearRefreshCookie(res: NextResponse): void {
  res.cookies.set(REFRESH_COOKIE, "", { httpOnly: true, path: "/", maxAge: 0 });
}

/**
 * Backend `LoginSuccess` javobini sessiya javobiga aylantiradi:
 * refreshToken httpOnly cookie'ga yoziladi, qolgani client'ga qaytariladi.
 */
export function sessionResponse(data: LoginSuccess): NextResponse {
  const { refreshToken, ...session } = data;
  const res = NextResponse.json({ success: true, data: session });
  if (refreshToken) setRefreshCookie(res, refreshToken);
  return res;
}
