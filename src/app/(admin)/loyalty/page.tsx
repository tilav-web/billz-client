"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { toast } from "sonner";
import { Gift, Loader2 } from "lucide-react";

import { useLoyaltyProgram, useUpsertLoyaltyProgram } from "@/features/customers/api";
import type { LoyaltyProgram } from "@/features/customers/types";
import { PageHeader } from "@/components/shared/page-header";
import { Can } from "@/components/shared/can";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

export default function LoyaltyPage() {
  const t = useTranslations("loyalty");
  const { data: programs, isLoading } = useLoyaltyProgram();

  return (
    <div>
      <PageHeader title={t("title")} description={t("subtitle")} />
      {isLoading ? (
        <Skeleton className="h-72 w-full max-w-xl" />
      ) : (
        <ProgramForm program={programs?.[0]} defaultName={t("defaultName")} />
      )}
    </div>
  );
}

function ProgramForm({ program, defaultName }: { program?: LoyaltyProgram; defaultName: string }) {
  const t = useTranslations("loyalty");
  const upsert = useUpsertLoyaltyProgram();

  // Data yuklangach mount bo'ladi → initializer joriy qiymatlarni oladi (effekt'siz).
  const [name, setName] = useState(program?.name ?? defaultName);
  const [cashback, setCashback] = useState(String(Number(program?.cashbackPercent ?? 0)));
  const [maxRedeem, setMaxRedeem] = useState(String(Number(program?.maxRedeemPercent ?? 100)));
  const [expiry, setExpiry] = useState(program?.bonusExpiryDays ? String(program.bonusExpiryDays) : "");

  async function onSave() {
    if (!name.trim()) return;
    try {
      await upsert.mutateAsync({
        name: name.trim(),
        type: "cashback",
        cashbackPercent: Number(cashback) || 0,
        maxRedeemPercent: Number(maxRedeem) || 100,
        bonusExpiryDays: expiry ? Number(expiry) : undefined,
      });
      toast.success(t("saved"));
    } catch (err) {
      toast.error(t("saveFailed"), { description: err instanceof Error ? err.message : undefined });
    }
  }

  return (
    <Card className="max-w-xl">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Gift className="size-5 text-primary" />
          {t("cashbackProgram")}
        </CardTitle>
        <CardDescription>{t("cashbackHint")}</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="space-y-2">
          <Label>{t("programName")}</Label>
          <Input value={name} onChange={(e) => setName(e.target.value)} />
        </div>
        <div className="grid gap-4 sm:grid-cols-3">
          <div className="space-y-2">
            <Label>{t("cashbackPercent")}</Label>
            <Input inputMode="decimal" value={cashback} onChange={(e) => setCashback(e.target.value)} />
          </div>
          <div className="space-y-2">
            <Label>{t("maxRedeemPercent")}</Label>
            <Input inputMode="decimal" value={maxRedeem} onChange={(e) => setMaxRedeem(e.target.value)} />
          </div>
          <div className="space-y-2">
            <Label>{t("expiryDays")}</Label>
            <Input
              inputMode="numeric"
              value={expiry}
              onChange={(e) => setExpiry(e.target.value)}
              placeholder="—"
            />
          </div>
        </div>
        <Can permission="loyalty.manage">
          <Button onClick={onSave} disabled={upsert.isPending}>
            {upsert.isPending && <Loader2 className="size-4 animate-spin" />}
            {t("save")}
          </Button>
        </Can>
      </CardContent>
    </Card>
  );
}
