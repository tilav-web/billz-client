"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { toast } from "sonner";
import { Loader2 } from "lucide-react";

import { useCloseShift } from "./api";
import type { ZReport } from "./types";
import { formatMoney } from "@/lib/format";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";

interface Props {
  shiftId: string;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function CloseShiftDialog({ shiftId, open, onOpenChange }: Props) {
  const t = useTranslations("pos");
  const close = useCloseShift(shiftId);
  const [countedCash, setCountedCash] = useState("0");
  const [zReport, setZReport] = useState<ZReport | null>(null);

  async function onClose() {
    try {
      const res = await close.mutateAsync({ countedCash: Number(countedCash) || 0 });
      setZReport(res.zReport);
    } catch (err) {
      toast.error(t("closeFailed"), { description: err instanceof Error ? err.message : undefined });
    }
  }

  function finish() {
    setZReport(null);
    setCountedCash("0");
    onOpenChange(false);
  }

  return (
    <Dialog open={open} onOpenChange={(o) => (zReport ? finish() : onOpenChange(o))}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>{zReport ? t("zReport") : t("closeShift")}</DialogTitle>
        </DialogHeader>

        {zReport ? (
          <div className="space-y-2 text-sm">
            <Row label={t("shiftNumber")} value={zReport.number} />
            <Row label={t("openingCash")} value={formatMoney(zReport.openingCash)} />
            <Row label={t("salesCount")} value={String(zReport.salesCount)} />
            <Row label={t("salesTotal")} value={formatMoney(zReport.salesTotal)} />
            <Row label={t("cashIn")} value={formatMoney(zReport.cashIn)} />
            <Row label={t("cashOut")} value={formatMoney(zReport.cashOut)} />
            <div className="my-1 border-t" />
            <Row label={t("expectedCash")} value={formatMoney(zReport.expectedCash)} strong />
            <Row label={t("countedCash")} value={formatMoney(zReport.countedCash)} />
            <Row
              label={t("cashDifference")}
              value={formatMoney(zReport.cashDifference)}
              strong
              danger={Number(zReport.cashDifference) !== 0}
            />
          </div>
        ) : (
          <div className="space-y-4">
            <p className="text-sm text-muted-foreground">{t("closeShiftHint")}</p>
            <div className="space-y-2">
              <Label htmlFor="counted-cash">{t("countedCash")}</Label>
              <Input
                id="counted-cash"
                inputMode="decimal"
                value={countedCash}
                onChange={(e) => setCountedCash(e.target.value)}
              />
            </div>
          </div>
        )}

        <DialogFooter>
          {zReport ? (
            <Button className="w-full" onClick={finish}>
              {t("done")}
            </Button>
          ) : (
            <>
              <Button variant="outline" onClick={() => onOpenChange(false)}>
                {t("cancel")}
              </Button>
              <Button variant="destructive" onClick={onClose} disabled={close.isPending}>
                {close.isPending && <Loader2 className="size-4 animate-spin" />}
                {t("closeShift")}
              </Button>
            </>
          )}
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

function Row({
  label,
  value,
  strong,
  danger,
}: {
  label: string;
  value: string;
  strong?: boolean;
  danger?: boolean;
}) {
  return (
    <div className="flex items-center justify-between">
      <span className="text-muted-foreground">{label}</span>
      <span className={`${strong ? "font-semibold" : ""} ${danger ? "text-destructive" : ""}`}>
        {value}
      </span>
    </div>
  );
}
