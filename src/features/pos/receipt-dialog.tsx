"use client";

import { useTranslations } from "next-intl";
import { CheckCircle2 } from "lucide-react";

import type { SaleResult } from "./types";
import { formatMoney } from "@/lib/format";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";

interface Props {
  sale: SaleResult | null;
  onClose: () => void;
}

export function ReceiptDialog({ sale, onClose }: Props) {
  const t = useTranslations("pos");
  if (!sale) return null;

  return (
    <Dialog open={Boolean(sale)} onOpenChange={(o) => !o && onClose()}>
      <DialogContent className="sm:max-w-sm">
        <DialogHeader className="items-center text-center">
          <span className="mb-2 flex size-12 items-center justify-center rounded-full bg-success/15 text-success">
            <CheckCircle2 className="size-7" />
          </span>
          <DialogTitle>{t("saleComplete")}</DialogTitle>
        </DialogHeader>

        <div className="space-y-2 text-sm">
          <Row label={t("receiptNumber")} value={sale.number} />
          <Row label={t("itemCount")} value={String(sale.itemCount)} />
          <div className="my-2 border-t" />
          <Row label={t("total")} value={formatMoney(sale.total)} strong />
          <Row label={t("paid")} value={formatMoney(sale.paidTotal)} />
          <Row label={t("change")} value={formatMoney(sale.changeAmount)} strong />
        </div>

        <DialogFooter>
          <Button className="w-full" size="lg" onClick={onClose}>
            {t("newSale")}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

function Row({ label, value, strong }: { label: string; value: string; strong?: boolean }) {
  return (
    <div className="flex items-center justify-between">
      <span className="text-muted-foreground">{label}</span>
      <span className={strong ? "font-semibold" : ""}>{value}</span>
    </div>
  );
}
