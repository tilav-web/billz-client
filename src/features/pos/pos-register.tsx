"use client";

import { useRef, useState } from "react";
import { useTranslations } from "next-intl";
import { toast } from "sonner";
import { Minus, Plus, Search, ShoppingCart, Trash2, X } from "lucide-react";

import { lookupBarcode, useCreateSale } from "./api";
import { PaymentDialog } from "./payment-dialog";
import { ReceiptDialog } from "./receipt-dialog";
import { CloseShiftDialog } from "./close-shift-dialog";
import type { SaleResult, Shift } from "./types";
import { useProducts } from "@/features/catalog/api";
import type { Product } from "@/features/catalog/types";
import { useCartStore, cartTotals } from "@/stores/cart-store";
import { useDebounce } from "@/hooks/use-debounce";
import { formatMoney } from "@/lib/format";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";

function defaultVariant(p: Product) {
  return p.variants?.find((v) => v.isDefault) ?? p.variants?.[0];
}

export function PosRegister({ shift }: { shift: Shift }) {
  const t = useTranslations("pos");
  const searchRef = useRef<HTMLInputElement>(null);
  const [query, setQuery] = useState("");
  const debounced = useDebounce(query, 300);
  const [payOpen, setPayOpen] = useState(false);
  const [closeOpen, setCloseOpen] = useState(false);
  const [receipt, setReceipt] = useState<SaleResult | null>(null);

  const products = useProducts({ search: debounced || undefined, limit: 24 });
  const createSale = useCreateSale();

  const { lines, cartDiscount, customerId, addItem, increment, decrement, removeItem, clear } =
    useCartStore();
  const totals = cartTotals(lines, cartDiscount);

  function addProduct(p: Product) {
    const v = defaultVariant(p);
    if (!v) {
      toast.error(t("noVariant"));
      return;
    }
    addItem({ variantId: v.id, name: p.name, sku: v.sku, unitPrice: Number(v.defaultPrice) || 0 });
  }

  async function onScan(e: React.KeyboardEvent<HTMLInputElement>) {
    if (e.key !== "Enter" || !query.trim()) return;
    const code = query.trim();
    const found = await lookupBarcode(code);
    if (found) {
      addItem({
        variantId: found.variantId,
        name: found.productName,
        sku: found.sku,
        unitPrice: Number(found.defaultPrice) || 0,
      });
      setQuery("");
      searchRef.current?.focus();
    }
  }

  async function onConfirmPayment(payments: { methodCode: string; amount: number }[]) {
    try {
      const sale = await createSale.mutateAsync({
        shiftId: shift.id,
        items: lines.map((l) => ({
          variantId: l.variantId,
          quantity: l.quantity,
          unitPrice: l.unitPrice,
          discount: l.discount || undefined,
        })),
        payments,
        cartDiscount: cartDiscount || undefined,
        customerId: customerId ?? undefined,
      });
      setPayOpen(false);
      clear();
      setReceipt(sale);
    } catch (err) {
      toast.error(t("saleFailed"), { description: err instanceof Error ? err.message : undefined });
    }
  }

  return (
    <div className="grid h-full grid-rows-[1fr_auto] lg:grid-cols-[1fr_400px] lg:grid-rows-1">
      {/* Mahsulot qidiruv + grid */}
      <div className="flex min-h-0 flex-col border-r">
        <div className="flex items-center gap-2 border-b p-3">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              ref={searchRef}
              autoFocus
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              onKeyDown={onScan}
              placeholder={t("scanOrSearch")}
              className="h-11 pl-9"
            />
          </div>
          <Badge variant="secondary" className="hidden sm:inline-flex">
            {t("shiftNo", { number: shift.number })}
          </Badge>
          <Button variant="outline" onClick={() => setCloseOpen(true)}>
            <X className="size-4" />
            {t("closeShift")}
          </Button>
        </div>

        <ScrollArea className="min-h-0 flex-1 p-3">
          {products.isLoading ? (
            <p className="p-4 text-sm text-muted-foreground">{t("loading")}</p>
          ) : (products.data?.items.length ?? 0) === 0 ? (
            <p className="p-4 text-sm text-muted-foreground">{t("noProducts")}</p>
          ) : (
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 xl:grid-cols-4">
              {products.data?.items.map((p) => {
                const v = defaultVariant(p);
                return (
                  <button
                    key={p.id}
                    onClick={() => addProduct(p)}
                    className="flex flex-col rounded-lg border bg-card p-3 text-left transition hover:border-primary hover:shadow-sm"
                  >
                    <span className="line-clamp-2 min-h-[2.5rem] text-sm font-medium">{p.name}</span>
                    <span className="mt-1 text-sm font-semibold text-primary">
                      {formatMoney(v?.defaultPrice ?? "0")}
                    </span>
                  </button>
                );
              })}
            </div>
          )}
        </ScrollArea>
      </div>

      {/* Savat */}
      <div className="flex min-h-0 flex-col bg-card">
        <div className="flex items-center justify-between border-b p-3">
          <span className="flex items-center gap-2 font-semibold">
            <ShoppingCart className="size-4" />
            {t("cart")}
          </span>
          {lines.length > 0 && (
            <Button variant="ghost" size="sm" onClick={clear}>
              {t("clear")}
            </Button>
          )}
        </div>

        <ScrollArea className="min-h-0 flex-1">
          {lines.length === 0 ? (
            <div className="flex h-full min-h-[200px] flex-col items-center justify-center gap-2 p-6 text-center text-muted-foreground">
              <ShoppingCart className="size-8 opacity-40" />
              <p className="text-sm">{t("emptyCart")}</p>
            </div>
          ) : (
            <ul className="divide-y">
              {lines.map((l) => (
                <li key={l.variantId} className="flex items-center gap-2 p-3">
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-medium">{l.name}</p>
                    <p className="text-xs text-muted-foreground">{formatMoney(l.unitPrice)}</p>
                  </div>
                  <div className="flex items-center gap-1">
                    <Button variant="outline" size="icon" className="size-7" onClick={() => decrement(l.variantId)}>
                      <Minus className="size-3.5" />
                    </Button>
                    <span className="w-8 text-center text-sm font-medium">{l.quantity}</span>
                    <Button variant="outline" size="icon" className="size-7" onClick={() => increment(l.variantId)}>
                      <Plus className="size-3.5" />
                    </Button>
                  </div>
                  <span className="w-24 text-right text-sm font-semibold">
                    {formatMoney(l.unitPrice * l.quantity)}
                  </span>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="size-7 text-destructive"
                    onClick={() => removeItem(l.variantId)}
                  >
                    <Trash2 className="size-3.5" />
                  </Button>
                </li>
              ))}
            </ul>
          )}
        </ScrollArea>

        <div className="space-y-3 border-t p-4">
          <div className="flex items-center justify-between text-sm text-muted-foreground">
            <span>{t("subtotal")}</span>
            <span>{formatMoney(totals.subtotal)}</span>
          </div>
          {totals.discountTotal > 0 && (
            <div className="flex items-center justify-between text-sm text-muted-foreground">
              <span>{t("discount")}</span>
              <span>−{formatMoney(totals.discountTotal)}</span>
            </div>
          )}
          <div className="flex items-center justify-between text-lg font-semibold">
            <span>{t("total")}</span>
            <span>{formatMoney(totals.total)}</span>
          </div>
          <Button
            className="h-12 w-full text-base"
            disabled={lines.length === 0}
            onClick={() => setPayOpen(true)}
          >
            {t("pay")} · {formatMoney(totals.total)}
          </Button>
        </div>
      </div>

      <PaymentDialog
        open={payOpen}
        onOpenChange={setPayOpen}
        total={totals.total}
        pending={createSale.isPending}
        onConfirm={onConfirmPayment}
      />
      <ReceiptDialog sale={receipt} onClose={() => setReceipt(null)} />
      <CloseShiftDialog shiftId={shift.id} open={closeOpen} onOpenChange={setCloseOpen} />
    </div>
  );
}
