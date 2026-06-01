"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import { LogOut, Menu, User } from "lucide-react";

import { logoutViaBff } from "@/lib/auth/session";
import { useAuthStore } from "@/stores/auth-store";
import { Sidebar } from "@/components/layout/sidebar";
import { TenantSwitcher } from "@/components/layout/tenant-switcher";
import { BranchSwitcher } from "@/components/layout/branch-switcher";
import { LangToggle } from "@/components/layout/lang-toggle";
import { ThemeToggle } from "@/components/theme-toggle";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Sheet, SheetContent, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { Separator } from "@/components/ui/separator";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

function initials(name?: string | null): string {
  if (!name) return "?";
  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase() ?? "")
    .join("");
}

export function Topbar() {
  const t = useTranslations("shell");
  const router = useRouter();
  const user = useAuthStore((s) => s.user);
  const effectiveRole = useAuthStore((s) => s.effective?.role);
  const [mobileOpen, setMobileOpen] = useState(false);

  async function onLogout() {
    await logoutViaBff();
    router.replace("/login");
  }

  return (
    <header className="sticky top-0 z-30 flex h-16 items-center gap-2 border-b bg-background/95 px-4 backdrop-blur supports-[backdrop-filter]:bg-background/80">
      {/* Mobil sidebar */}
      <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
        <SheetTrigger asChild>
          <Button variant="ghost" size="icon" className="lg:hidden" aria-label={t("menu")}>
            <Menu className="size-5" />
          </Button>
        </SheetTrigger>
        <SheetContent side="left" className="w-72 p-0">
          <SheetTitle className="sr-only">{t("menu")}</SheetTitle>
          <Sidebar onNavigate={() => setMobileOpen(false)} />
        </SheetContent>
      </Sheet>

      <TenantSwitcher />
      <Separator orientation="vertical" className="mx-1 hidden h-6 sm:block" />
      <div className="hidden sm:block">
        <BranchSwitcher />
      </div>

      <div className="flex-1" />

      <LangToggle />
      <ThemeToggle />

      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button variant="ghost" className="h-10 gap-2 px-2">
            <Avatar className="size-8">
              <AvatarFallback className="bg-primary/10 text-sm font-medium text-primary">
                {initials(user?.fullName)}
              </AvatarFallback>
            </Avatar>
            <span className="hidden text-left text-sm md:block">
              <span className="block max-w-[140px] truncate font-medium leading-tight">
                {user?.fullName}
              </span>
              {effectiveRole && (
                <span className="block text-xs capitalize text-muted-foreground">
                  {effectiveRole}
                </span>
              )}
            </span>
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="w-56">
          <DropdownMenuLabel className="flex flex-col">
            <span className="truncate">{user?.fullName}</span>
            <span className="text-xs font-normal text-muted-foreground">{user?.phone}</span>
          </DropdownMenuLabel>
          <DropdownMenuSeparator />
          <DropdownMenuItem onClick={() => router.push("/settings")}>
            <User className="size-4" />
            {t("profile")}
          </DropdownMenuItem>
          <DropdownMenuSeparator />
          <DropdownMenuItem variant="destructive" onClick={onLogout}>
            <LogOut className="size-4" />
            {t("logout")}
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    </header>
  );
}
