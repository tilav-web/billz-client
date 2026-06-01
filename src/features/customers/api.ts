"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { apiFetch, apiFetchPaginated } from "@/lib/api/client";
import type { CreateCustomerDto } from "@/lib/api/generated/model/createCustomerDto";
import type { UpdateCustomerDto } from "@/lib/api/generated/model/updateCustomerDto";
import type { CreateCustomerGroupDto } from "@/lib/api/generated/model/createCustomerGroupDto";
import type { CreateProgramDto } from "@/lib/api/generated/model/createProgramDto";
import type {
  Customer,
  CustomerGroup,
  LoyaltyProgram,
  LoyaltyTransaction,
} from "./types";

// ─── Customers ─────────────────────────────────────────────────────
export function useCustomers(params: { search?: string; page?: number; limit?: number }) {
  const page = params.page ?? 1;
  return useQuery({
    queryKey: ["customers", params.search, page],
    queryFn: () => {
      const sp = new URLSearchParams({ page: String(page), limit: String(params.limit ?? 20) });
      if (params.search) sp.set("search", params.search);
      return apiFetchPaginated<Customer>(`/customers?${sp.toString()}`);
    },
    placeholderData: (prev) => prev,
  });
}

export function useCustomer(id: string) {
  return useQuery({
    queryKey: ["customers", id],
    queryFn: () => apiFetch<Customer>(`/customers/${id}`),
    enabled: Boolean(id),
  });
}

export function useCreateCustomer() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (dto: CreateCustomerDto) =>
      apiFetch<Customer>("/customers", { method: "POST", body: dto }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["customers"] }),
  });
}

export function useUpdateCustomer(id: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (dto: UpdateCustomerDto) =>
      apiFetch<Customer>(`/customers/${id}`, { method: "PATCH", body: dto }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["customers"] }),
  });
}

export function useDeleteCustomer() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => apiFetch<void>(`/customers/${id}`, { method: "DELETE" }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["customers"] }),
  });
}

// ─── Groups ────────────────────────────────────────────────────────
export function useCustomerGroups() {
  return useQuery({
    queryKey: ["customer-groups"],
    queryFn: () => apiFetch<CustomerGroup[]>("/customers/groups"),
    staleTime: 5 * 60_000,
  });
}

export function useCreateCustomerGroup() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (dto: CreateCustomerGroupDto) =>
      apiFetch<CustomerGroup>("/customers/groups", { method: "POST", body: dto }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["customer-groups"] }),
  });
}

// ─── Loyalty ───────────────────────────────────────────────────────
export function useLoyaltyProgram() {
  return useQuery({
    queryKey: ["loyalty-program"],
    queryFn: () => apiFetch<LoyaltyProgram[]>("/loyalty/programs"),
  });
}

export function useUpsertLoyaltyProgram() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (dto: CreateProgramDto) =>
      apiFetch<LoyaltyProgram>("/loyalty/programs", { method: "POST", body: dto }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["loyalty-program"] }),
  });
}

export function useCustomerBalance(customerId: string) {
  return useQuery({
    queryKey: ["loyalty-balance", customerId],
    queryFn: () => apiFetch<{ balance: number }>(`/loyalty/customers/${customerId}/balance`),
    enabled: Boolean(customerId),
  });
}

export function useCustomerTransactions(customerId: string) {
  return useQuery({
    queryKey: ["loyalty-transactions", customerId],
    queryFn: () => apiFetch<LoyaltyTransaction[]>(`/loyalty/customers/${customerId}/transactions`),
    enabled: Boolean(customerId),
  });
}
