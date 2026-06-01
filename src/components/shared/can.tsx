"use client";

import type { ReactNode } from "react";

import { useAuthStore, type EffectivePermissions } from "@/stores/auth-store";

interface CanProps {
  /** Bitta permission. */
  permission?: string;
  /** Kamida bittasi bo'lsa. */
  anyOf?: string[];
  /** Hammasi bo'lsa. */
  allOf?: string[];
  fallback?: ReactNode;
  children: ReactNode;
}

function has(eff: EffectivePermissions | null, p: string): boolean {
  if (!eff) return false;
  if (eff.isOwner) return true;
  return eff.permissions.includes(p);
}

function evaluate(eff: EffectivePermissions | null, props: CanProps): boolean {
  if (props.permission && !has(eff, props.permission)) return false;
  if (props.anyOf && !props.anyOf.some((p) => has(eff, p))) return false;
  if (props.allOf && !props.allOf.every((p) => has(eff, p))) return false;
  return true;
}

/**
 * RBAC gate — ruxsat bo'lmasa children ko'rsatilmaydi (faqat UX; backend ham tekshiradi).
 * Misol: `<Can permission="product.create"><Button.../></Can>`
 */
export function Can(props: CanProps): ReactNode {
  const allowed = useAuthStore((s) => evaluate(s.effective, props));
  return allowed ? props.children : (props.fallback ?? null);
}
