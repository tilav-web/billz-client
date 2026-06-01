"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { toast } from "sonner";
import { Loader2 } from "lucide-react";

import { useCreateDiscount } from "./api";
import type { DiscountType, DiscountValueType } from "./types";
import { useProducts, useCategories } from "@/features/catalog/api";
import { useCustomerGroups } from "@/features/customers/api";
import type { CreateDiscountDto } from "@/lib/api/generated/model/createDiscountDto";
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

const TYPES: DiscountType[] = ["product", "category", "cart", "volume", "customer_group"];

interface Props {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function DiscountFormDialog({ open, onOpenChange }: Props) {
  const t = useTranslations("discounts");
  const create = useCreateDiscount();
  const products = useProducts({ limit: 200 });
  const categories = useCategories();
  const groups = useCustomerGroups();

  const [name, setName] = useState("");
  const [type, setType] = useState<DiscountType>("cart");
  const [valueType, setValueType] = useState<DiscountValueType>("percent");
  const [value, setValue] = useState("");
  const [targetId, setTargetId] = useState<string>();
  const [minValue, setMinValue] = useState("");

  function reset() {
    setName("");
    setType("cart");
    setValueType("percent");
    setValue("");
    setTargetId(undefined);
    setMinValue("");
  }

  async function onSubmit() {
    if (!name.trim() || !value) {
      toast.error(t("fillRequired"));
      return;
    }
    const dto: CreateDiscountDto = {
      name: name.trim(),
      type,
      valueType,
      value,
      isActive: true,
    };
    if (type === "product") dto.targetProductId = targetId;
    if (type === "category") dto.targetCategoryId = targetId;
    if (type === "customer_group") dto.customerGroupId = targetId;
    if (type === "volume") dto.minQuantity = minValue || undefined;
    if (type === "cart") dto.minCartTotal = minValue || undefined;

    try {
      await create.mutateAsync(dto);
      toast.success(t("created"));
      reset();
      onOpenChange(false);
    } catch (err) {
      toast.error(t("saveFailed"), { description: err instanceof Error ? err.message : undefined });
    }
  }

  return (
    <Dialog open={open} onOpenChange={(o) => { if (!o) reset(); onOpenChange(o); }}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>{t("newDiscount")}</DialogTitle>
        </DialogHeader>

        <div className="space-y-4">
          <div className="space-y-2">
            <Label>{t("fields.name")}</Label>
            <Input value={name} onChange={(e) => setName(e.target.value)} />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-2">
              <Label>{t("fields.type")}</Label>
              <Select value={type} onValueChange={(v) => { setType(v as DiscountType); setTargetId(undefined); }}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {TYPES.map((ty) => (
                    <SelectItem key={ty} value={ty}>
                      {t(`types.${ty}`)}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>{t("fields.valueType")}</Label>
              <Select value={valueType} onValueChange={(v) => setValueType(v as DiscountValueType)}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="percent">{t("valueTypes.percent")}</SelectItem>
                  <SelectItem value="fixed">{t("valueTypes.fixed")}</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="space-y-2">
            <Label>{valueType === "percent" ? t("fields.percent") : t("fields.amount")}</Label>
            <Input inputMode="decimal" value={value} onChange={(e) => setValue(e.target.value)} />
          </div>

          {type === "product" && (
            <TargetSelect
              label={t("fields.product")}
              value={targetId}
              onChange={setTargetId}
              options={(products.data?.items ?? []).map((p) => ({ id: p.id, name: p.name }))}
            />
          )}
          {type === "category" && (
            <TargetSelect
              label={t("fields.category")}
              value={targetId}
              onChange={setTargetId}
              options={(categories.data ?? []).map((c) => ({ id: c.id, name: c.name }))}
            />
          )}
          {type === "customer_group" && (
            <TargetSelect
              label={t("fields.group")}
              value={targetId}
              onChange={setTargetId}
              options={(groups.data ?? []).map((g) => ({ id: g.id, name: g.name }))}
            />
          )}
          {type === "volume" && (
            <div className="space-y-2">
              <Label>{t("fields.minQuantity")}</Label>
              <Input inputMode="decimal" value={minValue} onChange={(e) => setMinValue(e.target.value)} />
            </div>
          )}
          {type === "cart" && (
            <div className="space-y-2">
              <Label>{t("fields.minCartTotal")}</Label>
              <Input inputMode="decimal" value={minValue} onChange={(e) => setMinValue(e.target.value)} />
            </div>
          )}
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            {t("cancel")}
          </Button>
          <Button onClick={onSubmit} disabled={create.isPending}>
            {create.isPending && <Loader2 className="size-4 animate-spin" />}
            {t("save")}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

function TargetSelect({
  label,
  value,
  onChange,
  options,
}: {
  label: string;
  value?: string;
  onChange: (v: string) => void;
  options: { id: string; name: string }[];
}) {
  return (
    <div className="space-y-2">
      <Label>{label}</Label>
      <Select value={value} onValueChange={onChange}>
        <SelectTrigger>
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          {options.map((o) => (
            <SelectItem key={o.id} value={o.id}>
              {o.name}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  );
}
