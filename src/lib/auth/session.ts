import { apiFetch, ApiError } from "@/lib/api/client";
import { refreshSession } from "@/lib/auth/refresh";
import {
  getAccessToken,
  useAuthStore,
  type AuthUser,
  type EffectivePermissions,
  type Membership,
} from "@/stores/auth-store";

interface SessionData {
  accessToken: string;
  user: AuthUser;
  memberships?: Membership[];
  activeTenantId?: string | null;
  activeBranchId?: string | null;
  twoFactorRequired?: boolean;
  twoFactorToken?: string;
}

interface BffEnvelope {
  success: boolean;
  data?: SessionData;
  error?: { code: string; message: string };
}

export interface LoginResult {
  twoFactorRequired: boolean;
  twoFactorToken?: string;
  user?: AuthUser;
}

async function postBff(path: string, body: unknown): Promise<SessionData> {
  const token = getAccessToken();
  const res = await fetch(path, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    body: JSON.stringify(body),
  });
  let json: BffEnvelope | null = null;
  try {
    json = (await res.json()) as BffEnvelope;
  } catch {
    json = null;
  }
  if (!res.ok || !json || json.success === false || !json.data) {
    throw new ApiError(
      json?.error?.code ?? "REQUEST_FAILED",
      json?.error?.message ?? "So'rov bajarilmadi",
      res.status,
    );
  }
  return json.data;
}

function applySession(data: SessionData): void {
  useAuthStore.getState().setSession({
    accessToken: data.accessToken,
    user: data.user,
    memberships: data.memberships,
    activeTenantId: data.activeTenantId,
    activeBranchId: data.activeBranchId,
  });
}

/** Backend'dan effective-permissions yuklab, store'ga yozadi (RBAC menyu/Can uchun). */
export async function fetchEffectivePermissions(): Promise<void> {
  const eff = await apiFetch<EffectivePermissions>("/users/me/effective-permissions");
  useAuthStore.getState().setEffective(eff);
}

export async function loginViaBff(input: {
  phone: string;
  password: string;
}): Promise<LoginResult> {
  const data = await postBff("/api/auth/login", input);
  if (data.twoFactorRequired) {
    return { twoFactorRequired: true, twoFactorToken: data.twoFactorToken };
  }
  applySession(data);
  await fetchEffectivePermissions().catch(() => undefined);
  return { twoFactorRequired: false, user: data.user };
}

export async function registerViaBff(input: {
  companyName: string;
  fullName: string;
  phone: string;
  password: string;
  email?: string;
}): Promise<AuthUser> {
  const data = await postBff("/api/auth/register", input);
  applySession(data);
  await fetchEffectivePermissions().catch(() => undefined);
  return data.user;
}

export async function switchTenant(tenantId: string): Promise<void> {
  const data = await postBff("/api/auth/switch-tenant", { tenantId });
  applySession(data);
  await fetchEffectivePermissions().catch(() => undefined);
}

export async function logoutViaBff(): Promise<void> {
  try {
    await fetch("/api/auth/logout", { method: "POST" });
  } finally {
    useAuthStore.getState().setUnauthenticated();
  }
}

/**
 * Ilova yuklanganda sessiyani tiklash: refresh cookie'dan access token oladi,
 * so'ng effective-permissions yuklaydi. true → autentifikatsiyalangan.
 */
export async function bootstrapSession(): Promise<boolean> {
  const token = await refreshSession();
  if (!token) return false;
  await fetchEffectivePermissions().catch(() => undefined);
  return true;
}
