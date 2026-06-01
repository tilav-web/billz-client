"use client";

import { useQuery } from "@tanstack/react-query";

import { apiFetch } from "@/lib/api/client";

export interface Branch {
  id: string;
  name: string;
  isMain: boolean;
  isActive: boolean;
}

/** Tenant filiallari. Sprint 2+ da Orval generatsiya hook'iga ko'chiriladi. */
export function useBranches() {
  return useQuery({
    queryKey: ["branches"],
    queryFn: () => apiFetch<Branch[]>("/branches"),
    staleTime: 5 * 60_000,
  });
}
