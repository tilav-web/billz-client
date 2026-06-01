import { useAuthStore, type AuthUser, type Membership } from "@/stores/auth-store";

/**
 * Access tokenni BFF (`/api/auth/refresh`) orqali yangilaydi (httpOnly refresh cookie'dan).
 * Single-flight: bir vaqtda faqat bitta refresh so'rovi ketadi (parallel 401'lar bitta kutadi).
 * Bu modul apiFetch'ni import qilmaydi — import siklini oldini olish uchun alohida.
 */

interface SessionData {
  accessToken: string;
  user: AuthUser;
  memberships?: Membership[];
  activeTenantId?: string | null;
  activeBranchId?: string | null;
}

let refreshInFlight: Promise<string | null> | null = null;

async function doRefresh(): Promise<string | null> {
  try {
    const res = await fetch("/api/auth/refresh", { method: "POST" });
    if (!res.ok) {
      useAuthStore.getState().setUnauthenticated();
      return null;
    }
    const json = (await res.json()) as { data?: SessionData };
    const data = json.data;
    if (!data?.accessToken) {
      useAuthStore.getState().setUnauthenticated();
      return null;
    }
    useAuthStore.getState().setSession({
      accessToken: data.accessToken,
      user: data.user,
      memberships: data.memberships,
      activeTenantId: data.activeTenantId,
      activeBranchId: data.activeBranchId,
    });
    return data.accessToken;
  } catch {
    useAuthStore.getState().setUnauthenticated();
    return null;
  }
}

export function refreshSession(): Promise<string | null> {
  if (!refreshInFlight) {
    refreshInFlight = doRefresh().finally(() => {
      refreshInFlight = null;
    });
  }
  return refreshInFlight;
}

/** Sessiya tugaganda login sahifasiga yo'naltirish (brauzerda). */
export function redirectToLogin(): void {
  if (typeof window !== "undefined" && !window.location.pathname.startsWith("/login")) {
    const next = encodeURIComponent(window.location.pathname + window.location.search);
    window.location.href = `/login?next=${next}`;
  }
}
