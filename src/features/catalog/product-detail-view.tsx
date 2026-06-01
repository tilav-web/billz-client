"use client";

import { useRef, useState } from "react";
import Link from "next/link";
import { useTranslations } from "next-intl";
import { toast } from "sonner";
import { ArrowLeft, ImagePlus, Loader2, Pencil } from "lucide-react";

import { useProduct, useUploadProductImage, useCategories, useBrands } from "./api";
import { ProductFormDialog } from "./product-form-dialog";
import type { ProductVariant } from "./types";
import { formatMoney } from "@/lib/format";
import { Can } from "@/components/shared/can";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

function barcodesOf(v: ProductVariant): string {
  return (v.barcodes ?? []).map((b) => b.code).join(", ") || "—";
}

export function ProductDetailView({ id }: { id: string }) {
  const t = useTranslations("catalog");
  const { data: product, isLoading } = useProduct(id);
  const categories = useCategories();
  const brands = useBrands();
  const upload = useUploadProductImage(id);
  const fileRef = useRef<HTMLInputElement>(null);
  const [editOpen, setEditOpen] = useState(false);

  if (isLoading) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-8 w-64" />
        <Skeleton className="h-64 w-full" />
      </div>
    );
  }
  if (!product) {
    return <p className="text-muted-foreground">{t("notFound")}</p>;
  }

  const categoryName = categories.data?.find((c) => c.id === product.categoryId)?.name ?? "—";
  const brandName = brands.data?.find((b) => b.id === product.brandId)?.name ?? "—";

  async function onFile(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      await upload.mutateAsync(file);
      toast.success(t("imageUploaded"));
    } catch (err) {
      toast.error(t("uploadFailed"), { description: err instanceof Error ? err.message : undefined });
    } finally {
      if (fileRef.current) fileRef.current.value = "";
    }
  }

  return (
    <div>
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <Button variant="ghost" size="icon" asChild>
            <Link href="/products" aria-label={t("back")}>
              <ArrowLeft className="size-5" />
            </Link>
          </Button>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-2xl font-semibold tracking-tight">{product.name}</h1>
              <Badge variant={product.status === "active" ? "default" : "secondary"}>
                {t(`status.${product.status}`)}
              </Badge>
            </div>
            {product.sku && <p className="text-sm text-muted-foreground">{product.sku}</p>}
          </div>
        </div>
        <Button variant="outline" onClick={() => setEditOpen(true)}>
          <Pencil className="size-4" />
          {t("edit")}
        </Button>
      </div>

      <Tabs defaultValue="overview">
        <TabsList>
          <TabsTrigger value="overview">{t("tabs.overview")}</TabsTrigger>
          <TabsTrigger value="variants">{t("tabs.variants")}</TabsTrigger>
          <TabsTrigger value="images">{t("tabs.images")}</TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="mt-4">
          <Card>
            <CardHeader>
              <CardTitle>{t("tabs.overview")}</CardTitle>
            </CardHeader>
            <CardContent className="grid gap-4 sm:grid-cols-2">
              <Field label={t("fields.category")} value={categoryName} />
              <Field label={t("fields.brand")} value={brandName} />
              <Field label={t("fields.isService")} value={product.isService ? t("yes") : t("no")} />
              <Field label={t("fields.isWeighed")} value={product.isWeighed ? t("yes") : t("no")} />
              {product.description && (
                <div className="sm:col-span-2">
                  <Field label={t("fields.description")} value={product.description} />
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="variants" className="mt-4">
          <div className="overflow-hidden rounded-lg border bg-card">
            <Table>
              <TableHeader>
                <TableRow className="hover:bg-transparent">
                  <TableHead>{t("fields.sku")}</TableHead>
                  <TableHead>{t("fields.name")}</TableHead>
                  <TableHead>{t("fields.price")}</TableHead>
                  <TableHead>{t("fields.cost")}</TableHead>
                  <TableHead>{t("fields.barcodes")}</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {(product.variants ?? []).map((v) => (
                  <TableRow key={v.id}>
                    <TableCell className="font-medium">{v.sku}</TableCell>
                    <TableCell className="text-muted-foreground">{v.name ?? "—"}</TableCell>
                    <TableCell>{formatMoney(v.defaultPrice)}</TableCell>
                    <TableCell>{formatMoney(v.costPrice)}</TableCell>
                    <TableCell className="text-muted-foreground">{barcodesOf(v)}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </TabsContent>

        <TabsContent value="images" className="mt-4">
          <Can permission="product.update" fallback={<p className="text-sm text-muted-foreground">{t("noPermission")}</p>}>
            <input
              ref={fileRef}
              type="file"
              accept="image/*"
              className="hidden"
              onChange={onFile}
            />
            <Button
              variant="outline"
              onClick={() => fileRef.current?.click()}
              disabled={upload.isPending}
              className="mb-4"
            >
              {upload.isPending ? (
                <Loader2 className="size-4 animate-spin" />
              ) : (
                <ImagePlus className="size-4" />
              )}
              {t("uploadImage")}
            </Button>
          </Can>

          {product.images && product.images.length > 0 ? (
            <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
              {product.images.map((img) => (
                <div key={img.id} className="relative aspect-square overflow-hidden rounded-lg border bg-muted">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={img.url} alt={img.alt ?? product.name} className="size-full object-cover" />
                </div>
              ))}
            </div>
          ) : (
            <p className="text-sm text-muted-foreground">{t("noImages")}</p>
          )}
        </TabsContent>
      </Tabs>

      <ProductFormDialog open={editOpen} onOpenChange={setEditOpen} product={product} />
    </div>
  );
}

function Field({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <p className="text-xs uppercase tracking-wide text-muted-foreground">{label}</p>
      <p className="mt-0.5 text-sm">{value}</p>
    </div>
  );
}
