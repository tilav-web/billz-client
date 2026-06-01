/**
 * Catalog javob (response) view-tiplari. Backend OpenAPI'da response sxemalari
 * to'liq emas (`@ApiOkResponse` yo'q → orval `void` beradi), shuning uchun bu
 * tiplar qo'lda. INPUT (DTO) tiplari Orval'dan olinadi.
 */

export interface Paginated<T> {
  items: T[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

export type ProductStatus = "active" | "archived" | "draft";

export interface Barcode {
  id: string;
  variantId: string;
  code: string;
  type: string;
  isPrimary: boolean;
}

export interface ProductVariant {
  id: string;
  productId: string;
  sku: string;
  name?: string | null;
  isDefault: boolean;
  costPrice: string;
  defaultPrice: string;
  minPrice?: string | null;
  weightGrams?: number | null;
  isActive: boolean;
  barcodes?: Barcode[];
}

export interface ProductImage {
  id: string;
  productId: string;
  variantId?: string | null;
  url: string;
  alt?: string | null;
  isPrimary: boolean;
  sortOrder: number;
}

export interface Product {
  id: string;
  name: string;
  slug?: string | null;
  description?: string | null;
  sku?: string | null;
  categoryId?: string | null;
  brandId?: string | null;
  unitId?: string | null;
  hasVariants: boolean;
  status: ProductStatus;
  isService: boolean;
  isWeighed: boolean;
  tags?: string[];
  variants?: ProductVariant[];
  images?: ProductImage[];
  createdAt?: string;
}

export interface Category {
  id: string;
  name: string;
  slug: string;
  parentId?: string | null;
  depth: number;
  sortOrder: number;
  isActive: boolean;
  iconUrl?: string | null;
}

export interface Brand {
  id: string;
  name: string;
  slug: string;
  country?: string | null;
  isActive: boolean;
}

export interface Unit {
  id: string;
  code: string;
  name: string;
  shortName: string;
  unitType: string;
  allowFractional: boolean;
  precision: number;
}

export interface ProductListParams {
  page?: number;
  limit?: number;
  search?: string;
  categoryId?: string;
  brandId?: string;
  status?: ProductStatus;
}
