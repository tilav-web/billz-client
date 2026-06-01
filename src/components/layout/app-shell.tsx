"use client";

import { useEffect, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import { Loader2 } from "lucide-react";

import { bootstrapSession } from "@/lib/auth/session";
import { useAuthStore } from "@/stores/auth-store";
import { Sidebar } from "@/components/layout/sidebar";
import { Topbar } from "@/components/layout/topbar";

export function AppShell({ children }: { children: ReactNode }) {
  const router = useRouter();
  const status = useAuthStore((s) => s.status);
  const mustChange = useAuthStore((s) => s.user?.mustChangePassword);

  // Hard-reload'da access token xotirada yo'q → refresh cookie'dan tiklash.
  useEffect(() => {
    if (status === "idle") {
      void bootstrapSession().then((ok) => {
        if (!ok) router.replace("/login");
      });
    } else if (status === "unauthenticated") {
      router.replace("/login");
    }
  }, [status, router]);

  // Vaqtinchalik parol → majburiy o'zgartirish.
  useEffect(() => {
    if (status === "authenticated" && mustChange) {
      router.replace("/change-password");
    }
  }, [status, mustChange, router]);

  if (status !== "authenticated") {
    return (
      <div className="flex min-h-svh items-center justify-center">
        <Loader2 className="size-6 animate-spin text-muted-foreground" />
      </div>
    );
  }

  return (
    <div className="flex min-h-svh bg-muted/20">
      <aside className="hidden w-64 shrink-0 border-r bg-sidebar lg:block">
        <div className="sticky top-0 h-svh">
          <Sidebar />
        </div>
      </aside>
      <div className="flex min-w-0 flex-1 flex-col">
        <Topbar />
        <main className="flex-1 p-4 sm:p-6 lg:p-8">{children}</main>
      </div>
    </div>
  );
}
