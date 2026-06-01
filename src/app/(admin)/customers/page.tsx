"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import { toast } from "sonner";
import type { ColumnDef } from "@tanstack/react-table";
import { Loader2, Plus, Search, Users } from "lucide-react";

import {
  useCustomers,
  useCustomerGroups,
  useCreateCustomerGroup,
} from "@/features/customers/api";
import { CustomerFormDialog } from "@/features/customers/customer-form-dialog";
import type { Customer } from "@/features/customers/types";
import { useDebounce } from "@/hooks/use-debounce";
import { formatMoney } from "@/lib/format";
import { PageHeader } from "@/components/shared/page-header";
import { DataTable } from "@/components/shared/data-table";
import { Can } from "@/components/shared/can";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

const PAGE_SIZE = 20;

export default function CustomersPage() {
  const t = useTranslations("customers");
  const router = useRouter();

  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const debounced = useDebounce(search);
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<Customer | undefined>();
  const [groupsOpen, setGroupsOpen] = useState(false);

  const { data, isLoading } = useCustomers({ search: debounced || undefined, page, limit: PAGE_SIZE });
  const groups = useCustomerGroups();

  const groupName = useMemo(() => {
    const map = new Map((groups.data ?? []).map((g) => [g.id, g.name]));
    return (id?: string | null) => (id ? map.get(id) : undefined);
  }, [groups.data]);

  const columns: ColumnDef<Customer>[] = [
    {
      header: t("fields.fullName"),
      cell: ({ row }) => <span className="font-medium">{row.original.fullName}</span>,
    },
    {
      header: t("fields.phone"),
      cell: ({ row }) => <span className="text-muted-foreground">{row.original.phone ?? "—"}</span>,
    },
    {
      header: t("fields.group"),
      cell: ({ row }) => {
        const name = groupName(row.original.groupId);
        return name ? <Badge variant="secondary">{name}</Badge> : <span className="text-muted-foreground">—</span>;
      },
    },
    { header: t("totalSpent"), cell: ({ row }) => formatMoney(row.original.totalSpent) },
    { header: t("salesCount"), cell: ({ row }) => row.original.salesCount },
  ];

  const total = data?.pagination.total ?? 0;
  const totalPages = data?.pagination.totalPages ?? 1;

  return (
    <div>
      <PageHeader
        title={t("title")}
        description={t("subtitle")}
        actions={
          <>
            <Button variant="outline" onClick={() => setGroupsOpen(true)}>
              <Users className="size-4" />
              {t("groups")}
            </Button>
            <Can permission="customer.create">
              <Button
                onClick={() => {
                  setEditing(undefined);
                  setFormOpen(true);
                }}
              >
                <Plus className="size-4" />
                {t("newCustomer")}
              </Button>
            </Can>
          </>
        }
      />

      <div className="relative mb-4 max-w-md">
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

      <DataTable
        columns={columns}
        data={data?.items ?? []}
        isLoading={isLoading}
        emptyText={t("noCustomers")}
        onRowClick={(c) => router.push(`/customers/${c.id}`)}
      />

      <div className="mt-4 flex items-center justify-between text-sm text-muted-foreground">
        <span>{t("totalCount", { count: total })}</span>
        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm" disabled={page <= 1} onClick={() => setPage((p) => p - 1)}>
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

      <CustomerFormDialog open={formOpen} onOpenChange={setFormOpen} customer={editing} />
      <GroupsDialog open={groupsOpen} onOpenChange={setGroupsOpen} />
    </div>
  );
}

function GroupsDialog({ open, onOpenChange }: { open: boolean; onOpenChange: (o: boolean) => void }) {
  const t = useTranslations("customers");
  const groups = useCustomerGroups();
  const create = useCreateCustomerGroup();
  const [name, setName] = useState("");
  const [discount, setDiscount] = useState("0");

  async function onCreate() {
    if (!name.trim()) return;
    try {
      await create.mutateAsync({ name: name.trim(), discountPercent: Number(discount) || 0 });
      toast.success(t("groupCreated"));
      setName("");
      setDiscount("0");
    } catch (err) {
      toast.error(t("saveFailed"), { description: err instanceof Error ? err.message : undefined });
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>{t("groups")}</DialogTitle>
        </DialogHeader>
        <div className="space-y-3">
          <ul className="divide-y rounded-lg border">
            {(groups.data ?? []).length === 0 ? (
              <li className="p-3 text-sm text-muted-foreground">{t("noGroups")}</li>
            ) : (
              (groups.data ?? []).map((g) => (
                <li key={g.id} className="flex items-center justify-between p-3 text-sm">
                  <span className="font-medium">{g.name}</span>
                  <Badge variant="secondary">−{Number(g.discountPercent)}%</Badge>
                </li>
              ))
            )}
          </ul>
          <Can permission="customer.create">
            <div className="flex items-end gap-2 border-t pt-3">
              <div className="flex-1 space-y-1">
                <Label className="text-xs">{t("fields.groupName")}</Label>
                <Input value={name} onChange={(e) => setName(e.target.value)} />
              </div>
              <div className="w-24 space-y-1">
                <Label className="text-xs">{t("fields.discountPercent")}</Label>
                <Input inputMode="decimal" value={discount} onChange={(e) => setDiscount(e.target.value)} />
              </div>
              <Button onClick={onCreate} disabled={create.isPending}>
                {create.isPending ? <Loader2 className="size-4 animate-spin" /> : <Plus className="size-4" />}
              </Button>
            </div>
          </Can>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            {t("close")}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
