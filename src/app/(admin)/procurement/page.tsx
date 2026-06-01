"use client";

import { useMemo, useState } from "react";
import { useTranslations } from "next-intl";
import { toast } from "sonner";
import type { ColumnDef } from "@tanstack/react-table";
import { CheckCircle2, Loader2, MoreHorizontal, Plus, X } from "lucide-react";

import {
  useSuppliers,
  useCreateSupplier,
  usePurchases,
  useConfirmPurchase,
  useCancelPurchase,
} from "@/features/procurement/api";
import { PurchaseFormDialog } from "@/features/procurement/purchase-form-dialog";
import type { Purchase, PurchaseStatus, Supplier } from "@/features/procurement/types";
import { formatMoney, formatDate } from "@/lib/format";
import { PageHeader } from "@/components/shared/page-header";
import { DataTable } from "@/components/shared/data-table";
import { Can } from "@/components/shared/can";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

function statusVariant(s: PurchaseStatus): "default" | "secondary" | "outline" {
  if (s === "confirmed") return "default";
  if (s === "draft") return "secondary";
  return "outline";
}

export default function ProcurementPage() {
  const t = useTranslations("procurement");

  const suppliers = useSuppliers();
  const purchases = usePurchases();
  const createSupplier = useCreateSupplier();
  const confirmPurchase = useConfirmPurchase();
  const cancelPurchase = useCancelPurchase();

  const [purchaseOpen, setPurchaseOpen] = useState(false);
  const [supplierOpen, setSupplierOpen] = useState(false);
  const [sName, setSName] = useState("");
  const [sPhone, setSPhone] = useState("");

  const supplierName = useMemo(() => {
    const map = new Map((suppliers.data ?? []).map((s) => [s.id, s.name]));
    return (id: string) => map.get(id) ?? "—";
  }, [suppliers.data]);

  async function onConfirm(id: string) {
    try {
      await confirmPurchase.mutateAsync(id);
      toast.success(t("purchaseConfirmed"));
    } catch (err) {
      toast.error(t("confirmFailed"), { description: err instanceof Error ? err.message : undefined });
    }
  }

  async function onCancel(id: string) {
    try {
      await cancelPurchase.mutateAsync(id);
      toast.success(t("purchaseCancelled"));
    } catch (err) {
      toast.error(t("saveFailed"), { description: err instanceof Error ? err.message : undefined });
    }
  }

  async function onCreateSupplier() {
    if (!sName.trim()) return;
    try {
      await createSupplier.mutateAsync({ name: sName.trim(), phone: sPhone || undefined });
      toast.success(t("supplierCreated"));
      setSName("");
      setSPhone("");
      setSupplierOpen(false);
    } catch (err) {
      toast.error(t("saveFailed"), { description: err instanceof Error ? err.message : undefined });
    }
  }

  const purchaseColumns: ColumnDef<Purchase>[] = [
    { header: t("number"), accessorKey: "number", cell: ({ row }) => <span className="font-medium">{row.original.number}</span> },
    { header: t("supplier"), cell: ({ row }) => supplierName(row.original.supplierId) },
    {
      header: t("status"),
      cell: ({ row }) => (
        <Badge variant={statusVariant(row.original.status)}>{t(`statuses.${row.original.status}`)}</Badge>
      ),
    },
    { header: t("total"), cell: ({ row }) => formatMoney(row.original.totalAmount) },
    { header: t("date"), cell: ({ row }) => formatDate(row.original.createdAt) },
    {
      id: "actions",
      header: "",
      cell: ({ row }) =>
        row.original.status === "draft" ? (
          <div className="text-right">
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" size="icon" className="size-8">
                  <MoreHorizontal className="size-4" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <Can permission="purchase.approve">
                  <DropdownMenuItem onClick={() => onConfirm(row.original.id)}>
                    <CheckCircle2 className="size-4" />
                    {t("confirm")}
                  </DropdownMenuItem>
                </Can>
                <DropdownMenuItem variant="destructive" onClick={() => onCancel(row.original.id)}>
                  <X className="size-4" />
                  {t("cancel")}
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        ) : null,
    },
  ];

  const supplierColumns: ColumnDef<Supplier>[] = [
    { header: t("supplierName"), accessorKey: "name", cell: ({ row }) => <span className="font-medium">{row.original.name}</span> },
    { header: t("phone"), cell: ({ row }) => <span className="text-muted-foreground">{row.original.phone ?? "—"}</span> },
    {
      header: t("balance"),
      cell: ({ row }) => {
        const bal = Number(row.original.balance);
        return <span className={bal < 0 ? "text-destructive" : ""}>{formatMoney(row.original.balance)}</span>;
      },
    },
  ];

  return (
    <div>
      <PageHeader title={t("title")} description={t("subtitle")} />

      <Tabs defaultValue="purchases">
        <TabsList>
          <TabsTrigger value="purchases">{t("purchases")}</TabsTrigger>
          <TabsTrigger value="suppliers">{t("suppliers")}</TabsTrigger>
        </TabsList>

        <TabsContent value="purchases" className="mt-4 space-y-4">
          <div className="flex justify-end">
            <Can permission="purchase.create">
              <Button onClick={() => setPurchaseOpen(true)}>
                <Plus className="size-4" />
                {t("newPurchase")}
              </Button>
            </Can>
          </div>
          <DataTable
            columns={purchaseColumns}
            data={purchases.data ?? []}
            isLoading={purchases.isLoading}
            emptyText={t("noPurchases")}
          />
        </TabsContent>

        <TabsContent value="suppliers" className="mt-4 space-y-4">
          <div className="flex justify-end">
            <Can permission="purchase.create">
              <Dialog open={supplierOpen} onOpenChange={setSupplierOpen}>
                <DialogTrigger asChild>
                  <Button>
                    <Plus className="size-4" />
                    {t("newSupplier")}
                  </Button>
                </DialogTrigger>
                <DialogContent className="sm:max-w-md">
                  <DialogHeader>
                    <DialogTitle>{t("newSupplier")}</DialogTitle>
                  </DialogHeader>
                  <div className="space-y-4">
                    <div className="space-y-2">
                      <Label htmlFor="s-name">{t("supplierName")}</Label>
                      <Input id="s-name" value={sName} onChange={(e) => setSName(e.target.value)} />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="s-phone">{t("phone")}</Label>
                      <Input id="s-phone" value={sPhone} onChange={(e) => setSPhone(e.target.value)} placeholder="+998..." />
                    </div>
                  </div>
                  <DialogFooter>
                    <Button variant="outline" onClick={() => setSupplierOpen(false)}>
                      {t("cancel")}
                    </Button>
                    <Button onClick={onCreateSupplier} disabled={createSupplier.isPending}>
                      {createSupplier.isPending && <Loader2 className="size-4 animate-spin" />}
                      {t("save")}
                    </Button>
                  </DialogFooter>
                </DialogContent>
              </Dialog>
            </Can>
          </div>
          <DataTable
            columns={supplierColumns}
            data={suppliers.data ?? []}
            isLoading={suppliers.isLoading}
            emptyText={t("noSuppliers")}
          />
        </TabsContent>
      </Tabs>

      <PurchaseFormDialog open={purchaseOpen} onOpenChange={setPurchaseOpen} />
    </div>
  );
}
