"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { toast } from "sonner";
import { Loader2, PlayCircle } from "lucide-react";

import { useCashboxes, useOpenShift } from "./api";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

export function OpenShiftCard() {
  const t = useTranslations("pos");
  const cashboxes = useCashboxes();
  const openShift = useOpenShift();

  const [cashboxId, setCashboxId] = useState<string>();
  const [openingCash, setOpeningCash] = useState("0");

  async function onOpen() {
    if (!cashboxId) {
      toast.error(t("selectCashbox"));
      return;
    }
    try {
      await openShift.mutateAsync({ cashboxId, openingCash: Number(openingCash) || 0 });
      toast.success(t("shiftOpened"));
    } catch (err) {
      toast.error(t("openFailed"), { description: err instanceof Error ? err.message : undefined });
    }
  }

  return (
    <div className="flex h-full items-center justify-center p-6">
      <Card className="w-full max-w-md">
        <CardHeader className="items-center text-center">
          <span className="mb-2 flex size-12 items-center justify-center rounded-2xl bg-primary/10 text-primary">
            <PlayCircle className="size-6" />
          </span>
          <CardTitle>{t("openShift")}</CardTitle>
          <CardDescription>{t("openShiftHint")}</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label>{t("cashbox")}</Label>
            <Select value={cashboxId} onValueChange={setCashboxId}>
              <SelectTrigger>
                <SelectValue placeholder={t("selectCashbox")} />
              </SelectTrigger>
              <SelectContent>
                {(cashboxes.data ?? []).map((c) => (
                  <SelectItem key={c.id} value={c.id} disabled={Boolean(c.currentShiftId)}>
                    {c.name}
                    {c.currentShiftId ? ` · ${t("busy")}` : ""}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-2">
            <Label htmlFor="opening-cash">{t("openingCash")}</Label>
            <Input
              id="opening-cash"
              inputMode="decimal"
              value={openingCash}
              onChange={(e) => setOpeningCash(e.target.value)}
            />
          </div>
          <Button className="w-full" size="lg" onClick={onOpen} disabled={openShift.isPending}>
            {openShift.isPending && <Loader2 className="size-4 animate-spin" />}
            {t("openShift")}
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}
