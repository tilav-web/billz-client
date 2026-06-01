"use client";

import { useEffect } from "react";
import { useTranslations } from "next-intl";
import { ShieldCheck } from "lucide-react";

import { bootstrapSession } from "@/lib/auth/session";
import { useAuthStore } from "@/stores/auth-store";
import { ChangePasswordForm } from "@/features/auth/change-password-form";
import { ThemeToggle } from "@/components/theme-toggle";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

export default function ChangePasswordPage() {
  const t = useTranslations("auth.changePassword");
  const status = useAuthStore((s) => s.status);

  // Hard-reload'da access token xotirada yo'q bo'lsa — cookie'dan tiklash.
  useEffect(() => {
    if (status === "idle") void bootstrapSession();
  }, [status]);

  return (
    <div className="relative flex min-h-svh items-center justify-center bg-muted/30 p-6">
      <div className="absolute right-4 top-4">
        <ThemeToggle />
      </div>
      <Card className="w-full max-w-md">
        <CardHeader className="items-center text-center">
          <span className="mb-2 flex size-12 items-center justify-center rounded-2xl bg-primary/10 text-primary">
            <ShieldCheck className="size-6" />
          </span>
          <CardTitle>{t("title")}</CardTitle>
          <CardDescription>{t("subtitle")}</CardDescription>
        </CardHeader>
        <CardContent>
          <ChangePasswordForm />
        </CardContent>
      </Card>
    </div>
  );
}
