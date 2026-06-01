"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { toast } from "sonner";
import type { ColumnDef } from "@tanstack/react-table";
import { MoreHorizontal, Plus, Trash2 } from "lucide-react";

import { useDiscounts, useDeleteDiscount } from "@/features/discounts/api";
import { DiscountFormDialog } from "@/features/discounts/discount-form-dialog";
import type { Discount } from "@/features/discounts/types";
import { formatMoney } from "@/lib/format";
import { PageHeader } from "@/components/shared/page-header";
import { DataTable } from "@/components/shared/data-table";
import { Can } from "@/components/shared/can";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

export default function DiscountsPage() {
  const t = useTranslations("discounts");
  const { data, isLoading } = useDiscounts();
  const deleteDiscount = useDeleteDiscount();
  const [open, setOpen] = useState(false);

  async function onDelete(id: string) {
    try {
      await deleteDiscount.mutateAsync(id);
      toast.success(t("deleted"));
    } catch (err) {
      toast.error(t("saveFailed"), { description: err instanceof Error ? err.message : undefined });
    }
  }

  const columns: ColumnDef<Discount>[] = [
    { header: t("fields.name"), cell: ({ row }) => <span className="font-medium">{row.original.name}</span> },
    {
      header: t("fields.type"),
      cell: ({ row }) => <Badge variant="secondary">{t(`types.${row.original.type}`)}</Badge>,
    },
    {
      header: t("fields.value"),
      cell: ({ row }) =>
        row.original.valueType === "percent"
          ? `−${Number(row.original.value)}%`
          : `−${formatMoney(row.original.value)}`,
    },
    {
      header: t("fields.status"),
      cell: ({ row }) => (
        <Badge variant={row.original.isActive ? "default" : "outline"}>
          {row.original.isActive ? t("active") : t("inactive")}
        </Badge>
      ),
    },
    {
      id: "actions",
      header: "",
      cell: ({ row }) => (
        <div className="text-right">
          <Can permission="discount.manage">
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" size="icon" className="size-8">
                  <MoreHorizontal className="size-4" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuItem variant="destructive" onClick={() => onDelete(row.original.id)}>
                  <Trash2 className="size-4" />
                  {t("delete")}
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </Can>
        </div>
      ),
    },
  ];

  return (
    <div>
      <PageHeader
        title={t("title")}
        description={t("subtitle")}
        actions={
          <Can permission="discount.manage">
            <Button onClick={() => setOpen(true)}>
              <Plus className="size-4" />
              {t("newDiscount")}
            </Button>
          </Can>
        }
      />

      <DataTable
        columns={columns}
        data={data ?? []}
        isLoading={isLoading}
        emptyText={t("noDiscounts")}
      />

      <DiscountFormDialog open={open} onOpenChange={setOpen} />
    </div>
  );
}
