export interface Supplier {
  id: string;
  code: string;
  name: string;
  phone?: string | null;
  email?: string | null;
  inn?: string | null;
  contactPerson?: string | null;
  balance: string;
  isActive: boolean;
  note?: string | null;
}

export type PurchaseStatus = "draft" | "confirmed" | "cancelled";

export interface PurchaseItem {
  id: string;
  variantId: string;
  productName?: string | null;
  sku?: string | null;
  quantity: string;
  unitCost: string;
  lineTotal: string;
}

export interface Purchase {
  id: string;
  number: string;
  supplierId: string;
  warehouseId: string;
  status: PurchaseStatus;
  paymentMode: "cash" | "credit" | "partial";
  totalAmount: string;
  paidAmount: string;
  note?: string | null;
  confirmedAt?: string | null;
  createdAt?: string;
  items?: PurchaseItem[];
}
