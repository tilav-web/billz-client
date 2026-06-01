"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { Loader2, Plus, Trash2 } from "lucide-react";

import { usePaymentMethods } from "./api";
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

interface PayRow {
  methodCode: string;
  amount: string;
}

interface Props {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  total: number;
  pending: boolean;
  onConfirm: (payments: { methodCode: string; amount: number }[]) => void;
}

export function PaymentDialog({ open, onOpenChange, total, pending, onConfirm }: Props) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        {/* DialogContent har ochilishda remount bo'ladi → forma holati yangidan boshlanadi. */}
        {open && (
          <PaymentForm
            total={total}
            pending={pending}
            onConfirm={onConfirm}
            onCancel={() => onOpenChange(false)}
          />
        )}
      </DialogContent>
    </Dialog>
  );
}

function PaymentForm({
  total,
  pending,
  onConfirm,
  onCancel,
}: {
  total: number;
  pending: boolean;
  onConfirm: (payments: { methodCode: string; amount: number }[]) => void;
  onCancel: () => void;
}) {
  const t = useTranslations("pos");
  const methods = usePaymentMethods();
  const [rows, setRows] = useState<PayRow[]>(() => [{ methodCode: "cash", amount: String(total) }]);

  const paid = rows.reduce((s, r) => s + (Number(r.amount) || 0), 0);
  const change = Math.max(0, paid - total);
  const enough = paid + 0.001 >= total;

  return (
    <>
      <DialogHeader>
        <DialogTitle>{t("payment")}</DialogTitle>
      </DialogHeader>

      <div className="space-y-4">
        <div className="flex items-center justify-between rounded-lg bg-muted/50 px-4 py-3">
          <span className="text-sm text-muted-foreground">{t("toPay")}</span>
          <span className="text-xl font-semibold">{formatMoney(total)}</span>
        </div>

        <div className="space-y-2">
          {rows.map((row, i) => (
            <div key={i} className="flex items-end gap-2">
              <div className="flex-1">
                <Label className="text-xs text-muted-foreground">{t("method")}</Label>
                <Select
                  value={row.methodCode}
                  onValueChange={(v) =>
                    setRows((p) => p.map((r, idx) => (idx === i ? { ...r, methodCode: v } : r)))
                  }
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {(methods.data ?? []).map((m) => (
                      <SelectItem key={m.code} value={m.code}>
                        {m.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="w-32">
                <Label className="text-xs text-muted-foreground">{t("amount")}</Label>
                <Input
                  inputMode="decimal"
                  value={row.amount}
                  onChange={(e) =>
                    setRows((p) => p.map((r, idx) => (idx === i ? { ...r, amount: e.target.value } : r)))
                  }
                />
              </div>
              {rows.length > 1 && (
                <Button
                  variant="ghost"
                  size="icon"
                  className="text-destructive"
                  onClick={() => setRows((p) => p.filter((_, idx) => idx !== i))}
                >
                  <Trash2 className="size-4" />
                </Button>
              )}
            </div>
          ))}
          <Button
            variant="outline"
            size="sm"
            onClick={() => setRows((p) => [...p, { methodCode: "card", amount: "0" }])}
          >
            <Plus className="size-4" />
            {t("addPayment")}
          </Button>
        </div>

        <div className="flex items-center justify-between text-sm">
          <span className="text-muted-foreground">{t("change")}</span>
          <span className="font-medium">{formatMoney(change)}</span>
        </div>
      </div>

      <DialogFooter>
        <Button variant="outline" onClick={onCancel}>
          {t("cancel")}
        </Button>
        <Button
          disabled={!enough || pending}
          onClick={() =>
            onConfirm(rows.map((r) => ({ methodCode: r.methodCode, amount: Number(r.amount) || 0 })))
          }
        >
          {pending && <Loader2 className="size-4 animate-spin" />}
          {t("completeSale")}
        </Button>
      </DialogFooter>
    </>
  );
}
