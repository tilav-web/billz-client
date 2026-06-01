"use client";

import { useState } from "react";
import Link from "next/link";
import { useTranslations } from "next-intl";
import { toast } from "sonner";
import { ArrowLeft, FolderTree, Loader2, Plus } from "lucide-react";

import { useCategories, useCreateCategory } from "@/features/catalog/api";
import { PageHeader } from "@/components/shared/page-header";
import { Can } from "@/components/shared/can";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

const ROOT = "__root__";

export default function CategoriesPage() {
  const t = useTranslations("catalog");
  const { data: categories, isLoading } = useCategories();
  const create = useCreateCategory();

  const [open, setOpen] = useState(false);
  const [name, setName] = useState("");
  const [parentId, setParentId] = useState<string>();

  async function onCreate() {
    if (!name.trim()) return;
    try {
      await create.mutateAsync({ name: name.trim(), parentId });
      toast.success(t("categoryCreated"));
      setName("");
      setParentId(undefined);
      setOpen(false);
    } catch (err) {
      toast.error(t("saveFailed"), { description: err instanceof Error ? err.message : undefined });
    }
  }

  return (
    <div>
      <PageHeader
        title={t("categories")}
        description={t("categoriesSubtitle")}
        actions={
          <>
            <Button variant="outline" asChild>
              <Link href="/products">
                <ArrowLeft className="size-4" />
                {t("products")}
              </Link>
            </Button>
            <Can permission="product.create">
              <Dialog open={open} onOpenChange={setOpen}>
                <DialogTrigger asChild>
                  <Button>
                    <Plus className="size-4" />
                    {t("newCategory")}
                  </Button>
                </DialogTrigger>
                <DialogContent className="sm:max-w-md">
                  <DialogHeader>
                    <DialogTitle>{t("newCategory")}</DialogTitle>
                  </DialogHeader>
                  <div className="space-y-4">
                    <div className="space-y-2">
                      <Label htmlFor="cat-name">{t("fields.name")}</Label>
                      <Input
                        id="cat-name"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        placeholder={t("fields.namePlaceholder")}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label>{t("fields.parent")}</Label>
                      <Select
                        value={parentId ?? ROOT}
                        onValueChange={(v) => setParentId(v === ROOT ? undefined : v)}
                      >
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value={ROOT}>{t("rootCategory")}</SelectItem>
                          {(categories ?? []).map((c) => (
                            <SelectItem key={c.id} value={c.id}>
                              {c.name}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                  <DialogFooter>
                    <Button variant="outline" onClick={() => setOpen(false)}>
                      {t("cancel")}
                    </Button>
                    <Button onClick={onCreate} disabled={create.isPending}>
                      {create.isPending && <Loader2 className="size-4 animate-spin" />}
                      {t("save")}
                    </Button>
                  </DialogFooter>
                </DialogContent>
              </Dialog>
            </Can>
          </>
        }
      />

      <Card className="divide-y p-0">
        {isLoading ? (
          <div className="space-y-3 p-4">
            {Array.from({ length: 5 }).map((_, i) => (
              <Skeleton key={i} className="h-6 w-48" />
            ))}
          </div>
        ) : (categories ?? []).length === 0 ? (
          <div className="flex flex-col items-center gap-2 p-10 text-center text-muted-foreground">
            <FolderTree className="size-8" />
            <p>{t("noCategories")}</p>
          </div>
        ) : (
          (categories ?? []).map((c) => (
            <div
              key={c.id}
              className="flex items-center gap-2 px-4 py-3 text-sm"
              style={{ paddingLeft: `${16 + (c.depth ?? 0) * 20}px` }}
            >
              <FolderTree className="size-4 text-muted-foreground" />
              <span className="font-medium">{c.name}</span>
              {!c.isActive && (
                <span className="text-xs text-muted-foreground">({t("inactive")})</span>
              )}
            </div>
          ))
        )}
      </Card>
    </div>
  );
}
