"use client";

import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useTranslations } from "next-intl";
import { toast } from "sonner";
import { Loader2 } from "lucide-react";

import { useCreateProduct, useUpdateProduct, useCategories, useBrands, useUnits } from "./api";
import type { Product } from "./types";
import type { CreateProductDto } from "@/lib/api/generated/model/createProductDto";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

const NONE = "__none__";

const schema = z.object({
  name: z.string().min(1),
  description: z.string().optional(),
  categoryId: z.string().optional(),
  brandId: z.string().optional(),
  unitId: z.string().optional(),
  status: z.enum(["active", "draft", "archived"]),
  isService: z.boolean(),
  isWeighed: z.boolean(),
  sku: z.string().optional(),
  defaultPrice: z.string().optional(),
  costPrice: z.string().optional(),
  barcode: z.string().optional(),
});

type FormValues = z.infer<typeof schema>;

interface Props {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  product?: Product;
}

export function ProductFormDialog({ open, onOpenChange, product }: Props) {
  const t = useTranslations("catalog");
  const isEdit = Boolean(product);
  const categories = useCategories();
  const brands = useBrands();
  const units = useUnits();
  const create = useCreateProduct();
  const update = useUpdateProduct(product?.id ?? "");
  const [pending, setPending] = useState(false);

  const form = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      name: "",
      description: "",
      status: "active",
      isService: false,
      isWeighed: false,
      sku: "",
      defaultPrice: "",
      costPrice: "",
      barcode: "",
    },
  });

  useEffect(() => {
    if (open) {
      form.reset({
        name: product?.name ?? "",
        description: product?.description ?? "",
        categoryId: product?.categoryId ?? undefined,
        brandId: product?.brandId ?? undefined,
        unitId: product?.unitId ?? undefined,
        status: product?.status ?? "active",
        isService: product?.isService ?? false,
        isWeighed: product?.isWeighed ?? false,
        sku: "",
        defaultPrice: "",
        costPrice: "",
        barcode: "",
      });
    }
  }, [open, product, form]);

  async function onSubmit(values: FormValues) {
    setPending(true);
    try {
      if (isEdit) {
        await update.mutateAsync({
          name: values.name,
          description: values.description || undefined,
          categoryId: values.categoryId,
          brandId: values.brandId,
          unitId: values.unitId,
          status: values.status,
          isService: values.isService,
          isWeighed: values.isWeighed,
        });
        toast.success(t("productUpdated"));
      } else {
        const dto: CreateProductDto = {
          name: values.name,
          description: values.description || undefined,
          categoryId: values.categoryId,
          brandId: values.brandId,
          unitId: values.unitId,
          status: values.status,
          isService: values.isService,
          isWeighed: values.isWeighed,
          hasVariants: false,
          defaultVariant: {
            sku: values.sku || undefined,
            isDefault: true,
            defaultPrice: values.defaultPrice || "0",
            costPrice: values.costPrice || "0",
            barcodes: values.barcode ? [{ code: values.barcode }] : undefined,
          },
        };
        await create.mutateAsync(dto);
        toast.success(t("productCreated"));
      }
      onOpenChange(false);
    } catch (err) {
      toast.error(t("saveFailed"), {
        description: err instanceof Error ? err.message : undefined,
      });
    } finally {
      setPending(false);
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>{isEdit ? t("editProduct") : t("newProduct")}</DialogTitle>
          <DialogDescription>{t("formHint")}</DialogDescription>
        </DialogHeader>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <FormField
              control={form.control}
              name="name"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>{t("fields.name")}</FormLabel>
                  <FormControl>
                    <Input placeholder={t("fields.namePlaceholder")} {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <div className="grid grid-cols-2 gap-3">
              <FormField
                control={form.control}
                name="categoryId"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>{t("fields.category")}</FormLabel>
                    <Select
                      value={field.value ?? NONE}
                      onValueChange={(v) => field.onChange(v === NONE ? undefined : v)}
                    >
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder={t("fields.none")} />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        <SelectItem value={NONE}>{t("fields.none")}</SelectItem>
                        {(categories.data ?? []).map((c) => (
                          <SelectItem key={c.id} value={c.id}>
                            {c.name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="brandId"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>{t("fields.brand")}</FormLabel>
                    <Select
                      value={field.value ?? NONE}
                      onValueChange={(v) => field.onChange(v === NONE ? undefined : v)}
                    >
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder={t("fields.none")} />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        <SelectItem value={NONE}>{t("fields.none")}</SelectItem>
                        {(brands.data ?? []).map((b) => (
                          <SelectItem key={b.id} value={b.id}>
                            {b.name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </FormItem>
                )}
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <FormField
                control={form.control}
                name="unitId"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>{t("fields.unit")}</FormLabel>
                    <Select
                      value={field.value ?? NONE}
                      onValueChange={(v) => field.onChange(v === NONE ? undefined : v)}
                    >
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder={t("fields.none")} />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        <SelectItem value={NONE}>{t("fields.none")}</SelectItem>
                        {(units.data ?? []).map((u) => (
                          <SelectItem key={u.id} value={u.id}>
                            {u.name} ({u.shortName})
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="status"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>{t("fields.status")}</FormLabel>
                    <Select value={field.value} onValueChange={field.onChange}>
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        <SelectItem value="active">{t("status.active")}</SelectItem>
                        <SelectItem value="draft">{t("status.draft")}</SelectItem>
                        <SelectItem value="archived">{t("status.archived")}</SelectItem>
                      </SelectContent>
                    </Select>
                  </FormItem>
                )}
              />
            </div>

            {!isEdit && (
              <div className="space-y-4 rounded-lg border bg-muted/30 p-4">
                <p className="text-sm font-medium">{t("defaultVariant")}</p>
                <div className="grid grid-cols-2 gap-3">
                  <FormField
                    control={form.control}
                    name="sku"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>{t("fields.sku")}</FormLabel>
                        <FormControl>
                          <Input placeholder="SKU-001" {...field} />
                        </FormControl>
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="barcode"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>{t("fields.barcode")}</FormLabel>
                        <FormControl>
                          <Input inputMode="numeric" placeholder="4780..." {...field} />
                        </FormControl>
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="defaultPrice"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>{t("fields.price")}</FormLabel>
                        <FormControl>
                          <Input inputMode="decimal" placeholder="0" {...field} />
                        </FormControl>
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="costPrice"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>{t("fields.cost")}</FormLabel>
                        <FormControl>
                          <Input inputMode="decimal" placeholder="0" {...field} />
                        </FormControl>
                      </FormItem>
                    )}
                  />
                </div>
              </div>
            )}

            <div className="flex gap-6">
              <FormField
                control={form.control}
                name="isService"
                render={({ field }) => (
                  <FormItem className="flex items-center gap-2 space-y-0">
                    <FormControl>
                      <Switch checked={field.value} onCheckedChange={field.onChange} />
                    </FormControl>
                    <FormLabel className="!mt-0">{t("fields.isService")}</FormLabel>
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="isWeighed"
                render={({ field }) => (
                  <FormItem className="flex items-center gap-2 space-y-0">
                    <FormControl>
                      <Switch checked={field.value} onCheckedChange={field.onChange} />
                    </FormControl>
                    <FormLabel className="!mt-0">{t("fields.isWeighed")}</FormLabel>
                  </FormItem>
                )}
              />
            </div>

            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
                {t("cancel")}
              </Button>
              <Button type="submit" disabled={pending}>
                {pending && <Loader2 className="size-4 animate-spin" />}
                {t("save")}
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
