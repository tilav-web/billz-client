"use client";

import { useEffect, useMemo } from "react";
import { useTranslations } from "next-intl";
import { Check, ChevronsUpDown, MapPin } from "lucide-react";

import { useBranches } from "@/features/branches/api";
import { useAuthStore } from "@/stores/auth-store";
import { useEffective } from "@/hooks/use-permission";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";

export function BranchSwitcher() {
  const t = useTranslations("shell");
  const eff = useEffective();
  const { data: branches, isLoading } = useBranches();
  const activeBranchId = useAuthStore((s) => s.activeBranchId);
  const setActiveBranch = useAuthStore((s) => s.setActiveBranch);

  // Foydalanuvchi ko'ra oladigan filiallar (seesAll → hammasi).
  const visible = useMemo(() => {
    const all = branches ?? [];
    if (!eff || eff.seesAllBranches) return all;
    return all.filter((b) => eff.branches.includes(b.id));
  }, [branches, eff]);

  // Aktiv filial yo'q bo'lsa — birinchisini tanlaymiz.
  useEffect(() => {
    if (!activeBranchId && visible.length > 0) {
      setActiveBranch(visible[0].id);
    }
  }, [activeBranchId, visible, setActiveBranch]);

  if (isLoading) return <Skeleton className="h-10 w-36" />;
  if (visible.length === 0) return null;

  const active = visible.find((b) => b.id === activeBranchId) ?? visible[0];
  const single = visible.length === 1;

  const trigger = (
    <Button variant="outline" className="h-10 max-w-[200px] justify-start gap-2" disabled={single}>
      <MapPin className="size-4 shrink-0 text-muted-foreground" />
      <span className="min-w-0 flex-1 truncate text-left text-sm">{active?.name ?? "—"}</span>
      {!single && <ChevronsUpDown className="size-4 shrink-0 text-muted-foreground" />}
    </Button>
  );

  if (single) return trigger;

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>{trigger}</DropdownMenuTrigger>
      <DropdownMenuContent align="start" className="w-56">
        <DropdownMenuLabel>{t("branches")}</DropdownMenuLabel>
        <DropdownMenuSeparator />
        {visible.map((b) => (
          <DropdownMenuItem key={b.id} onClick={() => setActiveBranch(b.id)} className="gap-2">
            <Check className={cn("size-4", b.id === active?.id ? "opacity-100" : "opacity-0")} />
            <span className="flex-1 truncate">{b.name}</span>
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
