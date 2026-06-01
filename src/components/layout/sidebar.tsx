"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useTranslations } from "next-intl";
import { Store } from "lucide-react";

import { NAV_SECTIONS, type NavItem } from "@/config/nav";
import { useEffective } from "@/hooks/use-permission";
import { type EffectivePermissions } from "@/stores/auth-store";
import { ScrollArea } from "@/components/ui/scroll-area";
import { cn } from "@/lib/utils";

function canSee(eff: EffectivePermissions | null, item: NavItem): boolean {
  if (!item.permission && !item.anyOf) return true;
  if (!eff) return false;
  if (eff.isOwner) return true;
  if (item.permission && eff.permissions.includes(item.permission)) return true;
  if (item.anyOf?.some((p) => eff.permissions.includes(p))) return true;
  return false;
}

export function Sidebar({ onNavigate }: { onNavigate?: () => void }) {
  const t = useTranslations("nav");
  const pathname = usePathname();
  const eff = useEffective();

  return (
    <div className="flex h-full flex-col">
      <Link
        href="/dashboard"
        onClick={onNavigate}
        className="flex h-16 shrink-0 items-center gap-2.5 border-b px-5"
      >
        <span className="flex size-8 items-center justify-center rounded-lg bg-primary text-primary-foreground">
          <Store className="size-4.5" />
        </span>
        <span className="text-lg font-bold tracking-tight">Billz</span>
      </Link>

      <ScrollArea className="flex-1 px-3 py-4">
        {NAV_SECTIONS.map((section, idx) => {
          const items = section.items.filter((item) => canSee(eff, item));
          if (items.length === 0) return null;
          return (
            <div key={section.labelKey ?? idx} className="mb-5 last:mb-0">
              {section.labelKey && (
                <p className="mb-1.5 px-3 text-xs font-medium uppercase tracking-wider text-muted-foreground/70">
                  {t(`section.${section.labelKey}`)}
                </p>
              )}
              <nav className="space-y-0.5">
                {items.map((item) => {
                  const active =
                    pathname === item.href || pathname.startsWith(`${item.href}/`);
                  const Icon = item.icon;
                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      onClick={onNavigate}
                      className={cn(
                        "flex items-center gap-3 rounded-md px-3 py-2 text-sm font-medium transition-colors",
                        active
                          ? "bg-sidebar-accent text-sidebar-accent-foreground"
                          : "text-sidebar-foreground/80 hover:bg-sidebar-accent/60 hover:text-sidebar-accent-foreground",
                      )}
                    >
                      <Icon className="size-4.5 shrink-0" />
                      {t(item.key)}
                    </Link>
                  );
                })}
              </nav>
            </div>
          );
        })}
      </ScrollArea>
    </div>
  );
}
