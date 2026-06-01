"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { apiFetch } from "@/lib/api/client";
import type { CreateSupplierDto } from "@/lib/api/generated/model/createSupplierDto";
import type { CreatePurchaseDto } from "@/lib/api/generated/model/createPurchaseDto";
import type { Purchase, Supplier } from "./types";

// ─── Suppliers ─────────────────────────────────────────────────────
export function useSuppliers() {
  return useQuery({
    queryKey: ["suppliers"],
    queryFn: () => apiFetch<Supplier[]>("/procurement/suppliers"),
    staleTime: 60_000,
  });
}

export function useCreateSupplier() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (dto: CreateSupplierDto) =>
      apiFetch<Supplier>("/procurement/suppliers", { method: "POST", body: dto }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["suppliers"] }),
  });
}

// ─── Purchases ─────────────────────────────────────────────────────
export function usePurchases() {
  return useQuery({
    queryKey: ["purchases"],
    queryFn: () => apiFetch<Purchase[]>("/procurement/purchases"),
  });
}

export function usePurchase(id: string) {
  return useQuery({
    queryKey: ["purchases", id],
    queryFn: () => apiFetch<Purchase>(`/procurement/purchases/${id}`),
    enabled: Boolean(id),
  });
}

export function useCreatePurchase() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (dto: CreatePurchaseDto) =>
      apiFetch<Purchase>("/procurement/purchases", { method: "POST", body: dto }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["purchases"] }),
  });
}

export function useConfirmPurchase() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) =>
      apiFetch<Purchase>(`/procurement/purchases/${id}/confirm`, { method: "POST" }),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: ["purchases"] });
      void qc.invalidateQueries({ queryKey: ["stock"] });
      void qc.invalidateQueries({ queryKey: ["suppliers"] });
    },
  });
}

export function useCancelPurchase() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) =>
      apiFetch<Purchase>(`/procurement/purchases/${id}/cancel`, { method: "POST" }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["purchases"] }),
  });
}
