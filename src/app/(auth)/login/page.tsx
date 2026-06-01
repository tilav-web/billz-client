import type { Metadata } from "next";
import Link from "next/link";
import { getTranslations } from "next-intl/server";
import { Store } from "lucide-react";

import { LoginForm } from "@/features/auth/login-form";
import { ConnectionStatus } from "@/components/connection-status";

export const metadata: Metadata = {
  title: "Kirish",
};

export default async function LoginPage() {
  const t = await getTranslations("auth.login");

  return (
    <div className="space-y-8">
      {/* Mobil brand (panel ko'rinmaydigan ekranlarda) */}
      <div className="flex items-center justify-center gap-2 lg:hidden">
        <div className="flex size-9 items-center justify-center rounded-lg bg-primary text-primary-foreground">
          <Store className="size-5" />
        </div>
        <span className="text-xl font-bold tracking-tight">Billz</span>
      </div>

      <div className="space-y-2 text-center lg:text-left">
        <h1 className="text-2xl font-semibold tracking-tight">{t("title")}</h1>
        <p className="text-sm text-muted-foreground">{t("subtitle")}</p>
      </div>

      <LoginForm />

      <p className="text-center text-sm text-muted-foreground">
        {t("noAccount")}{" "}
        <Link href="/register" className="font-medium text-primary hover:underline">
          {t("register")}
        </Link>
      </p>

      <ConnectionStatus />
    </div>
  );
}
