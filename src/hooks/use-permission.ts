"use client";

import { useAuthStore, type EffectivePermissions } from "@/stores/auth-store";

function allows(eff: EffectivePermissions | null, permission: string): boolean {
  if (!eff) return false;
  if (eff.isOwner) return true;
  return eff.permissions.includes(permission);
}

/** Bitta permission bormi (owner → har doim true). Reaktiv (store o'zgarsa yangilanadi). */
export function usePermission(permission: string): boolean {
  return useAuthStore((s) => allows(s.effective, permission));
}

/** Berilganlardan kamida bittasi bormi. */
export function useAnyPermission(permissions: string[]): boolean {
  return useAuthStore((s) => permissions.some((p) => allows(s.effective, p)));
}

/** Joriy effective permissions (RBAC holati). */
export function useEffective(): EffectivePermissions | null {
  return useAuthStore((s) => s.effective);
}
