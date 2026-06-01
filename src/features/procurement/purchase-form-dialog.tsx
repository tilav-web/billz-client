"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { toast } from "sonner";
import { Loader2, Plus, Trash2 } from "lucide-react";

import { useCreatePurchase, useSuppliers } from "./api";
import { useWarehouses } from "@/features/inventory/api";
import { useProducts } from "@/features/catalog/api";
import { formatMoney } from "@/lib/format";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

interface Line {
  variantId: string;
  label: string;
  quantity: string;
  unitCost: string;
}

interface Props {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function PurchaseFormDialog({ open, onOpenChange }: Props) {
  const t = useTranslations("procurement");
  const suppliers = useSuppliers();
  const warehouses = useWarehouses();
  const products = useProducts({ limit: 200 });
  const create = useCreatePurchase();

  const [supplierId, setSupplierId] = useState<string>();
  const [warehouseId, setWarehouseId] = useState<string>();
  const [lines, setLines] = useState<Line[]>([]);
  const [pickProduct, setPickProduct] = useState<string>();

  function reset() {
    setSupplierId(undefined);
    setWarehouseId(undefined);
    setLines([]);
    setPickProduct(undefined);
  }

  function addLine(productId: string) {
    const p = products.data?.items.find((x) => x.id === productId);
    if (!p) return;
    const variant = p.variants?.find((v) => v.isDefault) ?? p.variants?.[0];
    if (!variant) {
      toast.error(t("noVariant"));
      return;
    }
    if (lines.some((l) => l.variantId === variant.id)) return;
    setLines((prev) => [
      ...prev,
      { variantId: variant.id, label: p.name, quantity: "1", unitCost: variant.costPrice || "0" },
    ]);
    setPickProduct(undefined);
  }

  function updateLine(i: number, patch: Partial<Line>) {
    setLines((prev) => prev.map((l, idx) => (idx === i ? { ...l, ...patch } : l)));
  }

  const total = lines.reduce(
    (sum, l) => sum + (Number(l.quantity) || 0) * (Number(l.unitCost) || 0),
    0,
  );

  async function onSubmit() {
    if (!supplierId || !warehouseId || lines.length === 0) {
      toast.error(t("fillRequired"));
      return;
    }
    try {
      await create.mutateAsync({
        supplierId,
        warehouseId,
        items: lines.map((l) => ({
          variantId: l.variantId,
          quantity: Number(l.quantity) || 0,
          unitCost: Number(l.unitCost) || 0,
        })),
      });
      toast.success(t("purchaseCreated"));
      reset();
      onOpenChange(false);
    } catch (err) {
      toast.error(t("saveFailed"), { description: err instanceof Error ? err.message : undefined });
    }
  }

  return (
    <Dialog open={open} onOpenChange={(o) => { if (!o) reset(); onOpenChange(o); }}>
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-2xl">
        <DialogHeader>
          <DialogTitle>{t("newPurchase")}</DialogTitle>
        </DialogHeader>

        <div className="space-y-4">
          <div className="grid gap-3 sm:grid-cols-2">
            <div className="space-y-2">
              <Label>{t("supplier")}</Label>
              <Select value={supplierId} onValueChange={setSupplierId}>
                <SelectTrigger>
                  <SelectValue placeholder={t("selectSupplier")} />
                </SelectTrigger>
                <SelectContent>
                  {(suppliers.data ?? []).map((s) => (
                    <SelectItem key={s.id} value={s.id}>
                      {s.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>{t("warehouse")}</Label>
              <Select value={warehouseId} onValueChange={setWarehouseId}>
                <SelectTrigger>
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
            </div>
          </div>

          {/* Mahsulot qo'shish */}
          <div className="space-y-2">
            <Label>{t("addProduct")}</Label>
            <Select value={pickProduct ?? ""} onValueChange={addLine}>
              <SelectTrigger>
                <SelectValue placeholder={t("selectProduct")} />
              </SelectTrigger>
              <SelectContent>
                {(products.data?.items ?? []).map((p) => (
                  <SelectItem key={p.id} value={p.id}>
                    {p.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Satrlar */}
          {lines.length > 0 && (
            <div className="space-y-2 rounded-lg border p-3">
              {lines.map((l, i) => (
                <div key={l.variantId} className="flex items-end gap-2">
                  <div className="min-w-0 flex-1">
                    <span className="block truncate text-sm font-medium">{l.label}</span>
                  </div>
                  <div className="w-20">
                    <Label className="text-xs text-muted-foreground">{t("qty")}</Label>
                    <Input
                      inputMode="decimal"
                      value={l.quantity}
                      onChange={(e) => updateLine(i, { quantity: e.target.value })}
                    />
                  </div>
                  <div className="w-28">
                    <Label className="text-xs text-muted-foreground">{t("unitCost")}</Label>
                    <Input
                      inputMode="decimal"
                      value={l.unitCost}
                      onChange={(e) => updateLine(i, { unitCost: e.target.value })}
                    />
                  </div>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="text-destructive"
                    onClick={() => setLines((prev) => prev.filter((_, idx) => idx !== i))}
                  >
                    <Trash2 className="size-4" />
                  </Button>
                </div>
              ))}
              <div className="flex justify-between border-t pt-2 text-sm font-medium">
                <span>{t("total")}</span>
                <span>{formatMoney(total)}</span>
              </div>
            </div>
          )}
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            {t("cancel")}
          </Button>
          <Button onClick={onSubmit} disabled={create.isPending}>
            {create.isPending && <Loader2 className="size-4 animate-spin" />}
            <Plus className="size-4" />
            {t("createDraft")}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
