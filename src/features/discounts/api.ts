"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { apiFetch } from "@/lib/api/client";
import type { CreateDiscountDto } from "@/lib/api/generated/model/createDiscountDto";
import type { Discount } from "./types";

export function useDiscounts() {
  return useQuery({
    queryKey: ["discounts"],
    queryFn: () => apiFetch<Discount[]>("/discounts"),
  });
}

export function useCreateDiscount() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (dto: CreateDiscountDto) =>
      apiFetch<Discount>("/discounts", { method: "POST", body: dto }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["discounts"] }),
  });
}

export function useUpdateDiscount(id: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (dto: Partial<CreateDiscountDto>) =>
      apiFetch<Discount>(`/discounts/${id}`, { method: "PATCH", body: dto }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["discounts"] }),
  });
}

export function useDeleteDiscount() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => apiFetch<void>(`/discounts/${id}`, { method: "DELETE" }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["discounts"] }),
  });
}
