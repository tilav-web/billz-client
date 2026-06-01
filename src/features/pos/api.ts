"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { apiFetch, ApiError } from "@/lib/api/client";
import type { CreateSaleDto } from "@/lib/api/generated/model/createSaleDto";
import type { OpenShiftDto } from "@/lib/api/generated/model/openShiftDto";
import type { CloseShiftDto } from "@/lib/api/generated/model/closeShiftDto";
import type { BarcodeLookup, Cashbox, PaymentMethod, SaleResult, Shift, ZReport } from "./types";

// ─── Shift ─────────────────────────────────────────────────────────
export function useCurrentShift() {
  return useQuery({
    queryKey: ["shift", "current"],
    queryFn: async () => {
      try {
        return await apiFetch<Shift | null>("/shifts/current");
      } catch (err) {
        if (err instanceof ApiError && err.status === 404) return null;
        throw err;
      }
    },
  });
}

export function useOpenShift() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (dto: OpenShiftDto) => apiFetch<Shift>("/shifts/open", { method: "POST", body: dto }),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: ["shift"] });
      void qc.invalidateQueries({ queryKey: ["cashboxes"] });
    },
  });
}

export function useCloseShift(shiftId: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (dto: CloseShiftDto) =>
      apiFetch<{ shift: Shift; zReport: ZReport }>(`/shifts/${shiftId}/close`, {
        method: "POST",
        body: dto,
      }),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: ["shift"] });
      void qc.invalidateQueries({ queryKey: ["cashboxes"] });
    },
  });
}

// ─── Cashbox / payment ─────────────────────────────────────────────
export function useCashboxes() {
  return useQuery({
    queryKey: ["cashboxes"],
    queryFn: () => apiFetch<Cashbox[]>("/cashbox/cashboxes"),
  });
}

export function usePaymentMethods() {
  return useQuery({
    queryKey: ["payment-methods"],
    queryFn: () => apiFetch<PaymentMethod[]>("/cashbox/payment-methods"),
    staleTime: 5 * 60_000,
  });
}

// ─── Sale ──────────────────────────────────────────────────────────
export function useCreateSale() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (dto: CreateSaleDto) =>
      apiFetch<SaleResult>("/sales", {
        method: "POST",
        body: dto,
        headers: { "Idempotency-Key": crypto.randomUUID() },
      }),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: ["shift"] });
      void qc.invalidateQueries({ queryKey: ["stock"] });
    },
  });
}

/** Barcode bo'yicha mahsulot qidirish (POS skan). 404 → null. */
export async function lookupBarcode(code: string): Promise<BarcodeLookup | null> {
  try {
    return await apiFetch<BarcodeLookup>(`/products/barcode-lookup/${encodeURIComponent(code)}`);
  } catch (err) {
    if (err instanceof ApiError && err.status === 404) return null;
    throw err;
  }
}
