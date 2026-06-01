export interface Warehouse {
  id: string;
  branchId: string;
  name: string;
  code: string;
  isDefault: boolean;
  isActive: boolean;
}

/** GET /inventory/stock qatori (backend StockRow). */
export interface StockRow {
  warehouseId: string;
  variantId: string;
  quantity: string;
  reservedQuantity: string;
  avgCost: string;
  lowStockThreshold: string | null;
}
