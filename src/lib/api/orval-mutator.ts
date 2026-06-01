import { API_BASE_URL, ApiError } from "./client";
import { refreshSession, redirectToLogin } from "@/lib/auth/refresh";
import { getAccessToken, getActiveBranchId } from "@/stores/auth-store";

/**
 * Orval ('fetch' httpClient) uchun mutator. Generatsiya qilingan funksiyalar
 * shu funksiyani chaqiradi: URL + RequestInit beriladi, parse qilingan `data`
 * qaytadi. Auth + X-Branch-Id headerlari qo'shiladi, backend envelope ochiladi.
 */
export async function orvalFetch<T>(
  url: string,
  options?: RequestInit,
  retried = false,
): Promise<T> {
  const fullUrl = url.startsWith("http") ? url : `${API_BASE_URL}${url}`;

  const headers = new Headers(options?.headers);
  if (options?.body !== undefined && !headers.has("Content-Type")) {
    headers.set("Content-Type", "application/json");
  }
  const token = getAccessToken();
  if (token) headers.set("Authorization", `Bearer ${token}`);
  const branchId = getActiveBranchId();
  if (branchId) headers.set("X-Branch-Id", branchId);

  let res: Response;
  try {
    res = await fetch(fullUrl, { ...options, headers });
  } catch {
    throw new ApiError("NETWORK_ERROR", "Serverga ulanib bo'lmadi", 0);
  }

  if (res.status === 401 && token && !retried) {
    const newToken = await refreshSession();
    if (newToken) return orvalFetch<T>(url, options, true);
    redirectToLogin();
  }

  if (res.status === 204) return undefined as T;

  let json: {
    success?: boolean;
    data?: T;
    error?: { code: string; message: string; details?: unknown };
  } | null = null;
  try {
    json = await res.json();
  } catch {
    if (!res.ok) {
      throw new ApiError("HTTP_ERROR", `So'rov xatosi (${res.status})`, res.status);
    }
    return undefined as T;
  }

  if (!res.ok || json?.success === false) {
    throw new ApiError(
      json?.error?.code ?? "UNKNOWN_ERROR",
      json?.error?.message ?? "Noma'lum xatolik",
      res.status,
      json?.error?.details,
    );
  }

  return (json?.data ?? (json as unknown as T)) as T;
}
