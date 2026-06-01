export interface DashboardStats {
  today: { sales_count?: number; revenue?: number; profit?: number };
  month: { sales_count?: number; revenue?: number; profit?: number; avg_check?: number };
  customersCount: number;
}

export type SalesGroupBy = "day" | "week" | "month" | "branch" | "cashier" | "product" | "category";

/** GET /reports/sales — camelCase (mapRow). */
export interface SalesReportRow {
  bucket: string;
  label: string;
  salesCount: number;
  revenue: number;
  discount: number;
  cost: number;
  profit: number;
}

export interface TopCustomer {
  customer_id: string;
  full_name: string;
  phone?: string | null;
  sales_count: number;
  total_spent: number;
  avg_check: number;
}

export interface AbcRow {
  variantId: string;
  productName: string;
  revenue: number;
  profit: number;
  revenueShare: number;
  cumulativePercent: number;
  class: "A" | "B" | "C";
}

export interface LowStockRow {
  variant_id: string;
  warehouse_id: string;
  quantity: number;
  low_stock_threshold: number;
  sku: string;
  product_name: string;
}
