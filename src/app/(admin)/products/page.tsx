"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import { toast } from "sonner";
import type { ColumnDef } from "@tanstack/react-table";
import { Download, MoreHorizontal, Pencil, Plus, Search, Tags, Trash2 } from "lucide-react";

import { useProducts, useCategories, useBrands, useDeleteProduct } from "@/features/catalog/api";
import { downloadProductsXlsx } from "@/features/catalog/export";
import { ProductFormDialog } from "@/features/catalog/product-form-dialog";
import type { Product, ProductListParams, ProductStatus } from "@/features/catalog/types";
import { useDebounce } from "@/hooks/use-debounce";
import { formatMoney } from "@/lib/format";
import { PageHeader } from "@/components/shared/page-header";
import { DataTable } from "@/components/shared/data-table";
import { Can } from "@/components/shared/can";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";

const ALL = "__all__";
const PAGE_SIZE = 20;

function statusVariant(s: ProductStatus): "default" | "secondary" | "outline" {
  if (s === "active") return "default";
  if (s === "draft") return "secondary";
  return "outline";
}

function defaultPrice(p: Product): string {
  const v = p.variants?.find((x) => x.isDefault) ?? p.variants?.[0];
  return v?.defaultPrice ?? "0";
}

export default function ProductsPage() {
  const t = useTranslations("catalog");
  const router = useRouter();

  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [categoryId, setCategoryId] = useState<string>();
  const [brandId, setBrandId] = useState<string>();
  const [status, setStatus] = useState<ProductStatus>();
  const debouncedSearch = useDebounce(search);

  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<Product | undefined>();
  const [deleting, setDeleting] = useState<Product | undefined>();
  const [exporting, setExporting] = useState(false);

  const categories = useCategories();
  const brands = useBrands();
  const deleteProduct = useDeleteProduct();

  const categoryName = useMemo(() => {
    const map = new Map((categories.data ?? []).map((c) => [c.id, c.name]));
    return (id?: string | null) => (id ? (map.get(id) ?? "—") : "—");
  }, [categories.data]);

  const params: ProductListParams = {
    page,
    limit: PAGE_SIZE,
    search: debouncedSearch || undefined,
    categoryId,
    brandId,
    status,
  };
  const { data, isLoading, isError } = useProducts(params);

  const columns: ColumnDef<Product>[] = [
    {
      header: t("fields.name"),
      accessorKey: "name",
      cell: ({ row }) => (
        <div className="min-w-0">
          <div className="truncate font-medium">{row.original.name}</div>
          {row.original.variants?.[0]?.sku && (
            <div className="truncate text-xs text-muted-foreground">
              {row.original.variants[0].sku}
            </div>
          )}
        </div>
      ),
    },
    {
      header: t("fields.category"),
      cell: ({ row }) => (
        <span className="text-muted-foreground">{categoryName(row.original.categoryId)}</span>
      ),
    },
    {
      header: t("fields.price"),
      cell: ({ row }) => (
        <span className="font-medium">{formatMoney(defaultPrice(row.original))}</span>
      ),
    },
    {
      header: t("fields.status"),
      cell: ({ row }) => (
        <Badge variant={statusVariant(row.original.status)}>
          {t(`status.${row.original.status}`)}
        </Badge>
      ),
    },
    {
      id: "actions",
      header: "",
      cell: ({ row }) => (
        <div className="text-right" onClick={(e) => e.stopPropagation()}>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="icon" className="size-8">
                <MoreHorizontal className="size-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem
                onClick={() => {
                  setEditing(row.original);
                  setFormOpen(true);
                }}
              >
                <Pencil className="size-4" />
                {t("edit")}
              </DropdownMenuItem>
              <Can permission="product.delete">
                <DropdownMenuItem variant="destructive" onClick={() => setDeleting(row.original)}>
                  <Trash2 className="size-4" />
                  {t("delete")}
                </DropdownMenuItem>
              </Can>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      ),
    },
  ];

  async function onExport() {
    setExporting(true);
    try {
      await downloadProductsXlsx();
    } catch {
      toast.error(t("exportFailed"));
    } finally {
      setExporting(false);
    }
  }

  async function confirmDelete() {
    if (!deleting) return;
    try {
      await deleteProduct.mutateAsync(deleting.id);
      toast.success(t("productDeleted"));
    } catch (err) {
      toast.error(t("deleteFailed"), {
        description: err instanceof Error ? err.message : undefined,
      });
    } finally {
      setDeleting(undefined);
    }
  }

  const total = data?.pagination.total ?? 0;
  const totalPages = data?.pagination.totalPages ?? 1;

  return (
    <div>
      <PageHeader
        title={t("products")}
        description={t("productsSubtitle")}
        actions={
          <>
            <Button variant="outline" onClick={() => router.push("/products/categories")}>
              <Tags className="size-4" />
              {t("categories")}
            </Button>
            <Can permission="product.export">
              <Button variant="outline" onClick={onExport} disabled={exporting}>
                <Download className="size-4" />
                {t("export")}
              </Button>
            </Can>
            <Can permission="product.create">
              <Button
                onClick={() => {
                  setEditing(undefined);
                  setFormOpen(true);
                }}
              >
                <Plus className="size-4" />
                {t("newProduct")}
              </Button>
            </Can>
          </>
        }
      />

      {/* Filtrlar */}
      <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
            placeholder={t("searchPlaceholder")}
            className="pl-9"
          />
        </div>
        <Select
          value={categoryId ?? ALL}
          onValueChange={(v) => {
            setCategoryId(v === ALL ? undefined : v);
            setPage(1);
          }}
        >
          <SelectTrigger className="w-full sm:w-48">
            <SelectValue placeholder={t("fields.category")} />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value={ALL}>{t("allCategories")}</SelectItem>
            {(categories.data ?? []).map((c) => (
              <SelectItem key={c.id} value={c.id}>
                {c.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <Select
          value={brandId ?? ALL}
          onValueChange={(v) => {
            setBrandId(v === ALL ? undefined : v);
            setPage(1);
          }}
        >
          <SelectTrigger className="w-full sm:w-44">
            <SelectValue placeholder={t("fields.brand")} />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value={ALL}>{t("allBrands")}</SelectItem>
            {(brands.data ?? []).map((b) => (
              <SelectItem key={b.id} value={b.id}>
                {b.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <Select
          value={status ?? ALL}
          onValueChange={(v) => {
            setStatus(v === ALL ? undefined : (v as ProductStatus));
            setPage(1);
          }}
        >
          <SelectTrigger className="w-full sm:w-40">
            <SelectValue placeholder={t("fields.status")} />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value={ALL}>{t("allStatuses")}</SelectItem>
            <SelectItem value="active">{t("status.active")}</SelectItem>
            <SelectItem value="draft">{t("status.draft")}</SelectItem>
            <SelectItem value="archived">{t("status.archived")}</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <DataTable
        columns={columns}
        data={data?.items ?? []}
        isLoading={isLoading}
        emptyText={isError ? t("loadFailed") : t("noProducts")}
        onRowClick={(p) => router.push(`/products/${p.id}`)}
      />

      {/* Paginatsiya */}
      <div className="mt-4 flex items-center justify-between text-sm text-muted-foreground">
        <span>{t("totalCount", { count: total })}</span>
        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            disabled={page <= 1}
            onClick={() => setPage((p) => Math.max(1, p - 1))}
          >
            {t("prev")}
          </Button>
          <span>
            {page} / {totalPages}
          </span>
          <Button
            variant="outline"
            size="sm"
            disabled={page >= totalPages}
            onClick={() => setPage((p) => p + 1)}
          >
            {t("next")}
          </Button>
        </div>
      </div>

      <ProductFormDialog open={formOpen} onOpenChange={setFormOpen} product={editing} />

      <AlertDialog open={Boolean(deleting)} onOpenChange={(o) => !o && setDeleting(undefined)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>{t("deleteConfirmTitle")}</AlertDialogTitle>
            <AlertDialogDescription>
              {t("deleteConfirmBody", { name: deleting?.name ?? "" })}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>{t("cancel")}</AlertDialogCancel>
            <AlertDialogAction onClick={confirmDelete}>{t("delete")}</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
