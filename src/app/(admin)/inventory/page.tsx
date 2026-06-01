"use client";

import { useMemo, useState } from "react";
import { useTranslations } from "next-intl";
import { toast } from "sonner";
import type { ColumnDef } from "@tanstack/react-table";
import { Loader2, Plus } from "lucide-react";

import { useWarehouses, useCreateWarehouse, useWarehouseStock } from "@/features/inventory/api";
import type { StockRow } from "@/features/inventory/types";
import { useProducts } from "@/features/catalog/api";
import { useBranches } from "@/features/branches/api";
import { formatMoney } from "@/lib/format";
import { PageHeader } from "@/components/shared/page-header";
import { DataTable } from "@/components/shared/data-table";
import { Can } from "@/components/shared/can";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Badge } from "@/components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";

export default function InventoryPage() {
  const t = useTranslations("inventory");
  const warehouses = useWarehouses();
  const branches = useBranches();
  const products = useProducts({ limit: 200 });
  const createWarehouse = useCreateWarehouse();

  const [selectedWarehouse, setSelectedWarehouse] = useState<string>();
  const [lowStockOnly, setLowStockOnly] = useState(false);
  const [whOpen, setWhOpen] = useState(false);
  const [whName, setWhName] = useState("");
  const [whBranch, setWhBranch] = useState<string>();

  // Default ombor — state'siz derivatsiya (effekt'da setState yo'q).
  const defaultWarehouse =
    warehouses.data?.find((w) => w.isDefault)?.id ?? warehouses.data?.[0]?.id;
  const warehouseId = selectedWarehouse ?? defaultWarehouse;

  const stock = useWarehouseStock(warehouseId, { lowStockOnly });

  // variantId → { nom, sku } xaritasi (qoldiq jadvalida nom ko'rsatish uchun)
  const variantMap = useMemo(() => {
    const map = new Map<string, { name: string; sku: string }>();
    for (const p of products.data?.items ?? []) {
      for (const v of p.variants ?? []) {
        map.set(v.id, { name: p.name, sku: v.sku });
      }
    }
    return map;
  }, [products.data]);

  const columns: ColumnDef<StockRow>[] = [
    {
      header: t("product"),
      cell: ({ row }) => {
        const info = variantMap.get(row.original.variantId);
        return (
          <div className="min-w-0">
            <div className="truncate font-medium">{info?.name ?? "—"}</div>
            <div className="truncate text-xs text-muted-foreground">
              {info?.sku ?? row.original.variantId.slice(0, 8)}
            </div>
          </div>
        );
      },
    },
    {
      header: t("quantity"),
      cell: ({ row }) => {
        const qty = Number(row.original.quantity);
        const low =
          row.original.lowStockThreshold != null &&
          qty <= Number(row.original.lowStockThreshold);
        return (
          <span className="flex items-center gap-2">
            <span className="font-medium">{qty}</span>
            {low && <Badge variant="destructive">{t("low")}</Badge>}
          </span>
        );
      },
    },
    {
      header: t("reserved"),
      cell: ({ row }) => <span className="text-muted-foreground">{Number(row.original.reservedQuantity)}</span>,
    },
    {
      header: t("avgCost"),
      cell: ({ row }) => formatMoney(row.original.avgCost),
    },
  ];

  async function onCreateWarehouse() {
    if (!whName.trim() || !whBranch) return;
    try {
      await createWarehouse.mutateAsync({ name: whName.trim(), branchId: whBranch });
      toast.success(t("warehouseCreated"));
      setWhName("");
      setWhBranch(undefined);
      setWhOpen(false);
    } catch (err) {
      toast.error(t("saveFailed"), { description: err instanceof Error ? err.message : undefined });
    }
  }

  return (
    <div>
      <PageHeader
        title={t("title")}
        description={t("subtitle")}
        actions={
          <Can permission="stock.adjust">
            <Dialog open={whOpen} onOpenChange={setWhOpen}>
              <DialogTrigger asChild>
                <Button variant="outline">
                  <Plus className="size-4" />
                  {t("newWarehouse")}
                </Button>
              </DialogTrigger>
              <DialogContent className="sm:max-w-md">
                <DialogHeader>
                  <DialogTitle>{t("newWarehouse")}</DialogTitle>
                </DialogHeader>
                <div className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="wh-name">{t("warehouseName")}</Label>
                    <Input id="wh-name" value={whName} onChange={(e) => setWhName(e.target.value)} />
                  </div>
                  <div className="space-y-2">
                    <Label>{t("branch")}</Label>
                    <Select value={whBranch} onValueChange={setWhBranch}>
                      <SelectTrigger>
                        <SelectValue placeholder={t("selectBranch")} />
                      </SelectTrigger>
                      <SelectContent>
                        {(branches.data ?? []).map((b) => (
                          <SelectItem key={b.id} value={b.id}>
                            {b.name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                </div>
                <DialogFooter>
                  <Button variant="outline" onClick={() => setWhOpen(false)}>
                    {t("cancel")}
                  </Button>
                  <Button onClick={onCreateWarehouse} disabled={createWarehouse.isPending}>
                    {createWarehouse.isPending && <Loader2 className="size-4 animate-spin" />}
                    {t("save")}
                  </Button>
                </DialogFooter>
              </DialogContent>
            </Dialog>
          </Can>
        }
      />

      <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center">
        <Select value={warehouseId} onValueChange={setSelectedWarehouse}>
          <SelectTrigger className="w-full sm:w-64">
            <SelectValue placeholder={t("selectWarehouse")} />
          </SelectTrigger>
          <SelectContent>
            {(warehouses.data ?? []).map((w) => (
              <SelectItem key={w.id} value={w.id}>
                {w.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <label className="flex items-center gap-2 text-sm">
          <Switch checked={lowStockOnly} onCheckedChange={setLowStockOnly} />
          {t("lowStockOnly")}
        </label>
      </div>

      <DataTable
        columns={columns}
        data={stock.data?.items ?? []}
        isLoading={stock.isLoading || warehouses.isLoading}
        emptyText={t("noStock")}
      />

      {stock.data && (
        <p className="mt-3 text-sm text-muted-foreground">
          {t("totalPositions", { count: stock.data.pagination.total })}
        </p>
      )}
    </div>
  );
}
