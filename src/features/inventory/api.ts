"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { apiFetch, apiFetchPaginated } from "@/lib/api/client";
import type { CreateWarehouseDto } from "@/lib/api/generated/model/createWarehouseDto";
import type { CreateWriteOffDto } from "@/lib/api/generated/model/createWriteOffDto";
import type { CreateTransferDto } from "@/lib/api/generated/model/createTransferDto";
import type { StockRow, Warehouse } from "./types";

export function useWarehouses() {
  return useQuery({
    queryKey: ["warehouses"],
    queryFn: () => apiFetch<Warehouse[]>("/inventory/warehouses"),
    staleTime: 5 * 60_000,
  });
}

export function useCreateWarehouse() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (dto: CreateWarehouseDto) =>
      apiFetch<Warehouse>("/inventory/warehouses", { method: "POST", body: dto }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["warehouses"] }),
  });
}

export function useWarehouseStock(
  warehouseId: string | undefined,
  opts: { lowStockOnly?: boolean; page?: number; limit?: number } = {},
) {
  const page = opts.page ?? 1;
  const limit = opts.limit ?? 50;
  return useQuery({
    queryKey: ["stock", warehouseId, opts.lowStockOnly, page],
    queryFn: () => {
      const sp = new URLSearchParams({ warehouseId: warehouseId!, page: String(page), limit: String(limit) });
      if (opts.lowStockOnly) sp.set("lowStockOnly", "true");
      return apiFetchPaginated<StockRow>(`/inventory/stock?${sp.toString()}`);
    },
    enabled: Boolean(warehouseId),
    placeholderData: (prev) => prev,
  });
}

export function useCreateWriteOff() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (dto: CreateWriteOffDto) =>
      apiFetch("/inventory/write-offs", { method: "POST", body: dto }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["stock"] }),
  });
}

export function useCreateTransfer() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (dto: CreateTransferDto) =>
      apiFetch("/inventory/transfers", { method: "POST", body: dto }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["stock"] }),
  });
}
