import { getAccessToken, getActiveBranchId } from "@/stores/auth-store";
import { refreshSession, redirectToLogin } from "@/lib/auth/refresh";

export const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:3000";

/** Backend yagona javob formati: { success, data, meta } yoki { success:false, error }. */
interface ApiEnvelope<T> {
  success: boolean;
  data?: T;
  error?: { code: string; message: string; details?: unknown };
  meta?: unknown;
}

export class ApiError extends Error {
  readonly code: string;
  readonly status: number;
  readonly details?: unknown;

  constructor(code: string, message: string, status: number, details?: unknown) {
    super(message);
    this.name = "ApiError";
    this.code = code;
    this.status = status;
    this.details = details;
  }
}

export interface ApiFetchOptions extends Omit<RequestInit, "body"> {
  body?: unknown;
  /** API prefiks ('/api/v1') qo'shilmasin (masalan /health uchun). */
  raw?: boolean;
  /** Ichki: 401 dan keyin refresh + qayta urinish allaqachon bajarilgan. */
  _retried?: boolean;
}

export interface PaginationMeta {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

/**
 * Asosiy fetch: auth + X-Branch-Id header, 401 → refresh + qayta urinish,
 * envelope'ni { data, meta } ko'rinishida qaytaradi, xatoda ApiError tashlaydi.
 */
async function requestEnvelope<T>(
  path: string,
  options: ApiFetchOptions = {},
): Promise<{ data: T; meta: Record<string, unknown> }> {
  const { body, raw, headers, _retried, ...rest } = options;
  const prefix = raw ? "" : "/api/v1";
  const url = path.startsWith("http") ? path : `${API_BASE_URL}${prefix}${path}`;

  const isForm = typeof FormData !== "undefined" && body instanceof FormData;
  const finalHeaders = new Headers(headers);
  // FormData uchun Content-Type'ni brauzer (boundary bilan) o'zi qo'yadi.
  if (body !== undefined && !isForm && !finalHeaders.has("Content-Type")) {
    finalHeaders.set("Content-Type", "application/json");
  }
  const token = getAccessToken();
  if (token) finalHeaders.set("Authorization", `Bearer ${token}`);
  const branchId = getActiveBranchId();
  if (branchId) finalHeaders.set("X-Branch-Id", branchId);

  let requestBody: BodyInit | undefined;
  if (body !== undefined) {
    requestBody = body instanceof FormData ? body : JSON.stringify(body);
  }

  let res: Response;
  try {
    res = await fetch(url, { ...rest, headers: finalHeaders, body: requestBody });
  } catch {
    throw new ApiError("NETWORK_ERROR", "Serverga ulanib bo'lmadi", 0);
  }

  // 401 → access token muddati tugagan: refresh + bir marta qayta urinish.
  if (res.status === 401 && token && !_retried) {
    const newToken = await refreshSession();
    if (newToken) return requestEnvelope<T>(path, { ...options, _retried: true });
    redirectToLogin();
  }

  if (res.status === 204) return { data: undefined as T, meta: {} };

  let json: ApiEnvelope<T> | null = null;
  try {
    json = (await res.json()) as ApiEnvelope<T>;
  } catch {
    if (!res.ok) throw new ApiError("HTTP_ERROR", `So'rov xatosi (${res.status})`, res.status);
    return { data: undefined as T, meta: {} };
  }

  if (!res.ok || json?.success === false) {
    const err = json?.error;
    throw new ApiError(
      err?.code ?? "UNKNOWN_ERROR",
      err?.message ?? "Noma'lum xatolik",
      res.status,
      err?.details,
    );
  }

  return {
    data: (json?.data ?? (json as unknown as T)) as T,
    meta: (json?.meta as Record<string, unknown>) ?? {},
  };
}

/**
 * Type-safe fetch wrapper. Envelope'dan `data`ni qaytaradi.
 * Orval mutatori ham shu wrapper bilan bir xil yo'l ishlatadi.
 */
export async function apiFetch<T = unknown>(
  path: string,
  options: ApiFetchOptions = {},
): Promise<T> {
  const { data } = await requestEnvelope<T>(path, options);
  return data;
}

/**
 * Paginatsiyalangan endpointlar uchun. Backend TransformInterceptor `items`ni
 * `data`ga, `pagination`ni `meta`ga ajratadi — bu yerda qayta birlashtiramiz.
 */
export async function apiFetchPaginated<T = unknown>(
  path: string,
  options: ApiFetchOptions = {},
): Promise<{ items: T[]; pagination: PaginationMeta }> {
  const { data, meta } = await requestEnvelope<T[]>(path, options);
  const m = meta as Partial<PaginationMeta>;
  const items = Array.isArray(data) ? data : [];
  return {
    items,
    pagination: {
      page: m.page ?? 1,
      limit: m.limit ?? items.length,
      total: m.total ?? items.length,
      totalPages: m.totalPages ?? 1,
    },
  };
}
