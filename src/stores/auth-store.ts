import { create } from "zustand";

/**
 * Auth holati — access token XOTIRADA saqlanadi (persist EMAS, xavfsizlik uchun).
 * Refresh token httpOnly cookie'da (BFF route handler orqali).
 */
export interface AuthUser {
  id: string;
  fullName: string;
  phone: string;
  email?: string | null;
  mustChangePassword?: boolean;
  isPlatformStaff?: boolean;
  platformRole?: string | null;
}

export interface Membership {
  tenantId: string;
  tenantName: string;
  role: string;
}

/** Backend `GET /users/me/effective-permissions` natijasi. */
export interface EffectivePermissions {
  isOwner: boolean;
  isAdmin: boolean;
  isReadOnly: boolean;
  role: string;
  roleId?: string;
  branches: string[];
  seesAllBranches: boolean;
  permissions: string[];
  platformPermissions: string[];
  isPlatformStaff: boolean;
  platformRole?: string | null;
}

export type AuthStatus = "idle" | "authenticated" | "unauthenticated";

interface SessionPayload {
  accessToken: string;
  user: AuthUser;
  memberships?: Membership[];
  activeTenantId?: string | null;
  activeBranchId?: string | null;
}

interface AuthState {
  status: AuthStatus;
  accessToken: string | null;
  user: AuthUser | null;
  memberships: Membership[];
  effective: EffectivePermissions | null;
  activeTenantId: string | null;
  activeBranchId: string | null;
  setSession: (s: SessionPayload) => void;
  setEffective: (e: EffectivePermissions | null) => void;
  setActiveBranch: (branchId: string | null) => void;
  setUnauthenticated: () => void;
  clear: () => void;
}

export const useAuthStore = create<AuthState>((set) => ({
  status: "idle",
  accessToken: null,
  user: null,
  memberships: [],
  effective: null,
  activeTenantId: null,
  activeBranchId: null,
  setSession: ({ accessToken, user, memberships, activeTenantId, activeBranchId }) =>
    set((prev) => ({
      status: "authenticated",
      accessToken,
      user,
      memberships: memberships ?? prev.memberships,
      activeTenantId: activeTenantId ?? prev.activeTenantId,
      activeBranchId: activeBranchId ?? prev.activeBranchId,
    })),
  setEffective: (effective) => set({ effective }),
  setActiveBranch: (activeBranchId) => set({ activeBranchId }),
  setUnauthenticated: () =>
    set({
      status: "unauthenticated",
      accessToken: null,
      user: null,
      memberships: [],
      effective: null,
      activeTenantId: null,
      activeBranchId: null,
    }),
  clear: () =>
    set({
      status: "unauthenticated",
      accessToken: null,
      user: null,
      memberships: [],
      effective: null,
      activeTenantId: null,
      activeBranchId: null,
    }),
}));

/** Store'dan tashqarida (interceptor) o'qish uchun. */
export const getAccessToken = (): string | null => useAuthStore.getState().accessToken;
export const getActiveBranchId = (): string | null => useAuthStore.getState().activeBranchId;

/** Effective permissions asosida ruxsat tekshiruvi (owner → god mode). */
export function hasPermission(permission: string): boolean {
  const eff = useAuthStore.getState().effective;
  if (!eff) return false;
  if (eff.isOwner) return true;
  return eff.permissions.includes(permission);
}
