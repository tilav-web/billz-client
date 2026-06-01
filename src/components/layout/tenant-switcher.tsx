"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import { toast } from "sonner";
import { Building2, Check, ChevronsUpDown, Loader2 } from "lucide-react";

import { switchTenant } from "@/lib/auth/session";
import { useAuthStore } from "@/stores/auth-store";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { cn } from "@/lib/utils";

export function TenantSwitcher() {
  const t = useTranslations("shell");
  const router = useRouter();
  const memberships = useAuthStore((s) => s.memberships);
  const activeTenantId = useAuthStore((s) => s.activeTenantId);
  const [switching, setSwitching] = useState(false);

  const active = memberships.find((m) => m.tenantId === activeTenantId) ?? memberships[0];
  const single = memberships.length <= 1;

  async function onSwitch(tenantId: string) {
    if (tenantId === activeTenantId) return;
    setSwitching(true);
    try {
      await switchTenant(tenantId);
      router.refresh();
    } catch {
      toast.error(t("switchTenantFailed"));
    } finally {
      setSwitching(false);
    }
  }

  const trigger = (
    <Button
      variant="ghost"
      className="h-10 max-w-[200px] justify-start gap-2 px-2"
      disabled={single || switching}
    >
      <span className="flex size-7 shrink-0 items-center justify-center rounded-md bg-primary/10 text-primary">
        {switching ? <Loader2 className="size-4 animate-spin" /> : <Building2 className="size-4" />}
      </span>
      <span className="min-w-0 flex-1 truncate text-left text-sm font-medium">
        {active?.tenantName ?? "—"}
      </span>
      {!single && <ChevronsUpDown className="size-4 shrink-0 text-muted-foreground" />}
    </Button>
  );

  if (single) return trigger;

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>{trigger}</DropdownMenuTrigger>
      <DropdownMenuContent align="start" className="w-60">
        <DropdownMenuLabel>{t("companies")}</DropdownMenuLabel>
        <DropdownMenuSeparator />
        {memberships.map((m) => (
          <DropdownMenuItem
            key={m.tenantId}
            onClick={() => onSwitch(m.tenantId)}
            className="gap-2"
          >
            <Check
              className={cn(
                "size-4",
                m.tenantId === activeTenantId ? "opacity-100" : "opacity-0",
              )}
            />
            <span className="flex-1 truncate">{m.tenantName}</span>
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
