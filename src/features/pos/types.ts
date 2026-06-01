export type ShiftStatus = "open" | "closed";

export interface Shift {
  id: string;
  number: string;
  branchId: string;
  cashboxId: string;
  cashierUserId: string;
  status: ShiftStatus;
  openingCash: string;
  expectedCash?: string | null;
  countedCash?: string | null;
  cashDifference?: string | null;
  salesCount: number;
  salesTotal: string;
  returnsTotal: string;
  totalsByMethod: Record<string, string>;
  openedAt: string;
  closedAt?: string | null;
}

export interface ZReport {
  shiftId: string;
  number: string;
  openedAt: string;
  closedAt?: string | null;
  openingCash: string;
  salesCount: number;
  salesTotal: string;
  returnsTotal: string;
  totalsByMethod: Record<string, string>;
  cashIn: string;
  cashOut: string;
  expectedCash: string;
  countedCash: string;
  cashDifference: string;
}

export interface Cashbox {
  id: string;
  branchId: string;
  name: string;
  isActive: boolean;
  currentShiftId?: string | null;
}

export interface PaymentMethod {
  code: string;
  name: string;
  isCash: boolean;
  isActive: boolean;
}

export interface BarcodeLookup {
  variantId: string;
  productId: string;
  productName: string;
  sku: string;
  variantName?: string | null;
  defaultPrice: string;
  unitId?: string | null;
  isWeighed: boolean;
  isService: boolean;
}

export interface SaleResultItem {
  productName: string;
  quantity: string;
  unitPrice: string;
  lineTotal: string;
}

export interface SaleResult {
  id: string;
  number: string;
  total: string;
  paidTotal: string;
  changeAmount: string;
  itemCount: number;
  items?: SaleResultItem[];
}
