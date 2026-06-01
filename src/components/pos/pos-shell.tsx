"use client";

import { useEffect, type ReactNode } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import { Loader2, LogOut, ScanLine } from "lucide-react";

import { bootstrapSession } from "@/lib/auth/session";
import { useAuthStore } from "@/stores/auth-store";
import { Button } from "@/components/ui/button";
import { ThemeToggle } from "@/components/theme-toggle";

export function PosShell({ children }: { children: ReactNode }) {
  const t = useTranslations("pos");
  const router = useRouter();
  const status = useAuthStore((s) => s.status);
  const user = useAuthStore((s) => s.user);

  useEffect(() => {
    if (status === "idle") {
      void bootstrapSession().then((ok) => {
        if (!ok) router.replace("/login");
      });
    } else if (status === "unauthenticated") {
      router.replace("/login");
    }
  }, [status, router]);

  if (status !== "authenticated") {
    return (
      <div className="flex min-h-svh items-center justify-center">
        <Loader2 className="size-6 animate-spin text-muted-foreground" />
      </div>
    );
  }

  return (
    <div className="flex h-svh flex-col bg-muted/30">
      <header className="flex h-14 shrink-0 items-center gap-3 border-b bg-background px-4">
        <div className="flex items-center gap-2">
          <span className="flex size-8 items-center justify-center rounded-lg bg-primary text-primary-foreground">
            <ScanLine className="size-4.5" />
          </span>
          <span className="font-semibold tracking-tight">{t("title")}</span>
        </div>
        <div className="flex-1" />
        <span className="hidden text-sm text-muted-foreground sm:block">{user?.fullName}</span>
        <ThemeToggle />
        <Button variant="outline" size="sm" asChild>
          <Link href="/dashboard">
            <LogOut className="size-4" />
            {t("exit")}
          </Link>
        </Button>
      </header>
      <main className="min-h-0 flex-1">{children}</main>
    </div>
  );
}
