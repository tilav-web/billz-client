import { API_BASE_URL } from "@/lib/api/client";
import { getAccessToken, getActiveBranchId } from "@/stores/auth-store";

/** Mahsulotlarni XLSX qilib yuklab oladi (auth header bilan, brauzer download). */
export async function downloadProductsXlsx(): Promise<void> {
  const headers: Record<string, string> = {};
  const token = getAccessToken();
  if (token) headers.Authorization = `Bearer ${token}`;
  const branchId = getActiveBranchId();
  if (branchId) headers["X-Branch-Id"] = branchId;

  const res = await fetch(`${API_BASE_URL}/api/v1/products/export/xlsx`, { headers });
  if (!res.ok) throw new Error(`Export failed (${res.status})`);

  const blob = await res.blob();
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = "products.xlsx";
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
}
