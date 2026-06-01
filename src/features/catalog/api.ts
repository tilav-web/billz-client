"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { apiFetch, apiFetchPaginated } from "@/lib/api/client";
import type { CreateProductDto } from "@/lib/api/generated/model/createProductDto";
import type { UpdateProductDto } from "@/lib/api/generated/model/updateProductDto";
import type { CreateCategoryDto } from "@/lib/api/generated/model/createCategoryDto";
import type { CreateBrandDto } from "@/lib/api/generated/model/createBrandDto";
import type { CreateUnitDto } from "@/lib/api/generated/model/createUnitDto";
import type { Brand, Category, Product, ProductListParams, Unit } from "./types";

const KEYS = {
  products: (params: ProductListParams) => ["products", params] as const,
  product: (id: string) => ["products", id] as const,
  categories: ["categories"] as const,
  brands: ["brands"] as const,
  units: ["units"] as const,
};

function buildQuery(params: ProductListParams): string {
  const sp = new URLSearchParams();
  if (params.page) sp.set("page", String(params.page));
  if (params.limit) sp.set("limit", String(params.limit));
  if (params.search) sp.set("search", params.search);
  if (params.categoryId) sp.set("categoryId", params.categoryId);
  if (params.brandId) sp.set("brandId", params.brandId);
  if (params.status) sp.set("status", params.status);
  const qs = sp.toString();
  return qs ? `?${qs}` : "";
}

// ─── Products ──────────────────────────────────────────────────────
export function useProducts(params: ProductListParams) {
  return useQuery({
    queryKey: KEYS.products(params),
    queryFn: () => apiFetchPaginated<Product>(`/products${buildQuery(params)}`),
    placeholderData: (prev) => prev,
  });
}

export function useProduct(id: string) {
  return useQuery({
    queryKey: KEYS.product(id),
    queryFn: () => apiFetch<Product>(`/products/${id}`),
    enabled: Boolean(id),
  });
}

export function useCreateProduct() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (dto: CreateProductDto) =>
      apiFetch<Product>("/products", { method: "POST", body: dto }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["products"] }),
  });
}

export function useUpdateProduct(id: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (dto: UpdateProductDto) =>
      apiFetch<Product>(`/products/${id}`, { method: "PATCH", body: dto }),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: ["products"] });
    },
  });
}

export function useDeleteProduct() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => apiFetch<void>(`/products/${id}`, { method: "DELETE" }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["products"] }),
  });
}

export function useUploadProductImage(productId: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (file: File) => {
      const form = new FormData();
      form.append("file", file);
      return apiFetch(`/products/${productId}/images`, { method: "POST", body: form });
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["products", productId] }),
  });
}

// ─── Taksonomiya ───────────────────────────────────────────────────
export function useCategories() {
  return useQuery({
    queryKey: KEYS.categories,
    queryFn: () => apiFetch<Category[]>("/categories"),
    staleTime: 5 * 60_000,
  });
}

export function useCreateCategory() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (dto: CreateCategoryDto) =>
      apiFetch<Category>("/categories", { method: "POST", body: dto }),
    onSuccess: () => qc.invalidateQueries({ queryKey: KEYS.categories }),
  });
}

export function useBrands() {
  return useQuery({
    queryKey: KEYS.brands,
    queryFn: () => apiFetch<Brand[]>("/brands"),
    staleTime: 5 * 60_000,
  });
}

export function useCreateBrand() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (dto: CreateBrandDto) => apiFetch<Brand>("/brands", { method: "POST", body: dto }),
    onSuccess: () => qc.invalidateQueries({ queryKey: KEYS.brands }),
  });
}

export function useUnits() {
  return useQuery({
    queryKey: KEYS.units,
    queryFn: () => apiFetch<Unit[]>("/units"),
    staleTime: 5 * 60_000,
  });
}

export function useCreateUnit() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (dto: CreateUnitDto) => apiFetch<Unit>("/units", { method: "POST", body: dto }),
    onSuccess: () => qc.invalidateQueries({ queryKey: KEYS.units }),
  });
}
