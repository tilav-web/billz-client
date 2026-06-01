"use client";

import { useTranslations } from "next-intl";
import { BarChart3, Receipt, TrendingUp, Users, type LucideIcon } from "lucide-react";

import { useAuthStore } from "@/stores/auth-store";
import { PageHeader } from "@/components/shared/page-header";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

interface Kpi {
  key: string;
  icon: LucideIcon;
  value: string;
  accent: string;
}

const KPIS: Kpi[] = [
  { key: "salesToday", icon: TrendingUp, value: "—", accent: "text-chart-1 bg-chart-1/10" },
  { key: "receipts", icon: Receipt, value: "—", accent: "text-chart-2 bg-chart-2/10" },
  { key: "customers", icon: Users, value: "—", accent: "text-chart-4 bg-chart-4/10" },
  { key: "lowStock", icon: BarChart3, value: "—", accent: "text-chart-3 bg-chart-3/10" },
];

export default function DashboardPage() {
  const t = useTranslations("dashboard");
  const fullName = useAuthStore((s) => s.user?.fullName);

  return (
    <div>
      <PageHeader
        title={t("greeting", { name: fullName ?? "" })}
        description={t("subtitle")}
      />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {KPIS.map(({ key, icon: Icon, value, accent }) => (
          <Card key={key}>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">
                {t(`kpi.${key}`)}
              </CardTitle>
              <span className={`flex size-9 items-center justify-center rounded-lg ${accent}`}>
                <Icon className="size-4.5" />
              </span>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-semibold tracking-tight">{value}</div>
              <p className="mt-1 text-xs text-muted-foreground">{t("kpiHint")}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      <Card className="mt-6">
        <CardHeader>
          <CardTitle>{t("welcomeTitle")}</CardTitle>
        </CardHeader>
        <CardContent className="text-sm text-muted-foreground">{t("welcomeBody")}</CardContent>
      </Card>
    </div>
  );
}
