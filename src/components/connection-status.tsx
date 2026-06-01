"use client";

import { useQuery } from "@tanstack/react-query";
import { useTranslations } from "next-intl";

import { apiFetch } from "@/lib/api/client";
import { cn } from "@/lib/utils";

interface HealthResult {
  status: string;
}

/** Backend bilan aloqani ko'rsatuvchi kichik indikator (FE Sprint 0 DoD). */
export function ConnectionStatus() {
  const t = useTranslations("health");
  const { data, isLoading, isError } = useQuery({
    queryKey: ["health"],
    queryFn: () => apiFetch<HealthResult>("/health", { raw: true }),
    retry: false,
    staleTime: 60_000,
  });

  const ok = !isLoading && !isError && data?.status === "ok";
  const label = isLoading ? t("checking") : ok ? t("connected") : t("failed");

  return (
    <div className="flex items-center justify-center gap-2 text-xs text-muted-foreground">
      <span
        className={cn(
          "size-2 rounded-full",
          isLoading
            ? "animate-pulse bg-muted-foreground/50"
            : ok
              ? "bg-success"
              : "bg-destructive",
        )}
      />
      {label}
    </div>
  );
}
