export type DiscountType =
  | "product"
  | "category"
  | "cart"
  | "volume"
  | "time"
  | "customer_group";

export type DiscountValueType = "percent" | "fixed";

export interface Discount {
  id: string;
  name: string;
  type: DiscountType;
  valueType: DiscountValueType;
  value: string;
  targetProductId?: string | null;
  targetCategoryId?: string | null;
  minQuantity?: string | null;
  minCartTotal?: string | null;
  customerGroupId?: string | null;
  priority: number;
  isActive: boolean;
}
