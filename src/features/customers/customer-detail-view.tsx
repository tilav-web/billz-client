"use client";

import { useState } from "react";
import Link from "next/link";
import { useTranslations } from "next-intl";
import { ArrowLeft, Gift, Pencil } from "lucide-react";

import { useCustomer, useCustomerBalance, useCustomerTransactions } from "./api";
import { CustomerFormDialog } from "./customer-form-dialog";
import type { LoyaltyTxnType } from "./types";
import { formatMoney, formatDateTime } from "@/lib/format";
import { Can } from "@/components/shared/can";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

function txnVariant(type: LoyaltyTxnType): "default" | "secondary" | "outline" | "destructive" {
  if (type === "earn" || type === "refund_reverse") return "default";
  if (type === "spend") return "destructive";
  return "secondary";
}

export function CustomerDetailView({ id }: { id: string }) {
  const t = useTranslations("customers");
  const { data: customer, isLoading } = useCustomer(id);
  const balance = useCustomerBalance(id);
  const transactions = useCustomerTransactions(id);
  const [editOpen, setEditOpen] = useState(false);

  if (isLoading) {
    return <Skeleton className="h-64 w-full" />;
  }
  if (!customer) {
    return <p className="text-muted-foreground">{t("notFound")}</p>;
  }

  return (
    <div>
      <div className="mb-6 flex items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <Button variant="ghost" size="icon" asChild>
            <Link href="/customers" aria-label={t("back")}>
              <ArrowLeft className="size-5" />
            </Link>
          </Button>
          <div>
            <h1 className="text-2xl font-semibold tracking-tight">{customer.fullName}</h1>
            {customer.phone && <p className="text-sm text-muted-foreground">{customer.phone}</p>}
          </div>
        </div>
        <Can permission="customer.update">
          <Button variant="outline" onClick={() => setEditOpen(true)}>
            <Pencil className="size-4" />
            {t("edit")}
          </Button>
        </Can>
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle>{t("profile")}</CardTitle>
          </CardHeader>
          <CardContent className="grid gap-4 sm:grid-cols-2">
            <Field label={t("fields.email")} value={customer.email ?? "—"} />
            <Field label={t("fields.cardNumber")} value={customer.cardNumber ?? "—"} />
            <Field label={t("fields.gender")} value={t(`gender.${customer.gender}`)} />
            <Field label={t("totalSpent")} value={formatMoney(customer.totalSpent)} />
            <Field label={t("salesCount")} value={String(customer.salesCount)} />
            <Field label={t("lastSale")} value={customer.lastSaleAt ? formatDateTime(customer.lastSaleAt) : "—"} />
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Gift className="size-4 text-primary" />
              {t("bonusBalance")}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-semibold tracking-tight">
              {balance.isLoading ? "…" : formatMoney(balance.data?.balance ?? 0)}
            </div>
            <p className="mt-1 text-xs text-muted-foreground">{t("bonusHint")}</p>
          </CardContent>
        </Card>
      </div>

      <Card className="mt-4">
        <CardHeader>
          <CardTitle>{t("transactions")}</CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow className="hover:bg-transparent">
                <TableHead>{t("txn.type")}</TableHead>
                <TableHead>{t("txn.amount")}</TableHead>
                <TableHead>{t("txn.balance")}</TableHead>
                <TableHead>{t("txn.date")}</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {(transactions.data ?? []).length === 0 ? (
                <TableRow className="hover:bg-transparent">
                  <TableCell colSpan={4} className="h-24 text-center text-muted-foreground">
                    {t("noTransactions")}
                  </TableCell>
                </TableRow>
              ) : (
                (transactions.data ?? []).map((tx) => (
                  <TableRow key={tx.id}>
                    <TableCell>
                      <Badge variant={txnVariant(tx.type)}>{t(`txn.types.${tx.type}`)}</Badge>
                    </TableCell>
                    <TableCell className="font-medium">{formatMoney(tx.amount)}</TableCell>
                    <TableCell className="text-muted-foreground">{formatMoney(tx.balanceAfter)}</TableCell>
                    <TableCell className="text-muted-foreground">{formatDateTime(tx.createdAt)}</TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      <CustomerFormDialog open={editOpen} onOpenChange={setEditOpen} customer={customer} />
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
