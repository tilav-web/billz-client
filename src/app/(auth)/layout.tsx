import { getTranslations } from "next-intl/server";
import { Check, Store } from "lucide-react";

import { ThemeToggle } from "@/components/theme-toggle";

export default async function AuthLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  const t = await getTranslations("auth.brand");

  return (
    <div className="grid min-h-svh lg:grid-cols-2">
      {/* Brand panel */}
      <div className="relative hidden flex-col justify-between overflow-hidden bg-primary p-10 text-primary-foreground lg:flex">
        <div
          className="pointer-events-none absolute -right-24 -top-24 size-96 rounded-full bg-white/10 blur-3xl"
          aria-hidden
        />
        <div
          className="pointer-events-none absolute -bottom-32 -left-16 size-96 rounded-full bg-black/10 blur-3xl"
          aria-hidden
        />

        <div className="relative flex items-center gap-2.5">
          <div className="flex size-9 items-center justify-center rounded-lg bg-white/15 ring-1 ring-white/20">
            <Store className="size-5" />
          </div>
          <span className="text-xl font-bold tracking-tight">Billz</span>
        </div>

        <div className="relative space-y-6">
          <h2 className="max-w-md text-3xl font-semibold leading-tight tracking-tight">
            {t("tagline")}
          </h2>
          <p className="max-w-sm text-primary-foreground/80">{t("description")}</p>
          <ul className="space-y-3">
            {[t("feature1"), t("feature2"), t("feature3")].map((feature) => (
              <li key={feature} className="flex items-center gap-3">
                <span className="flex size-6 items-center justify-center rounded-full bg-white/15">
                  <Check className="size-3.5" />
                </span>
                <span className="text-sm text-primary-foreground/90">{feature}</span>
              </li>
            ))}
          </ul>
        </div>

        <p className="relative text-xs text-primary-foreground/60">© 2026 Billz</p>
      </div>

      {/* Form area */}
      <div className="relative flex flex-col items-center justify-center bg-background p-6">
        <div className="absolute right-4 top-4">
          <ThemeToggle />
        </div>
        <div className="w-full max-w-sm">{children}</div>
      </div>
    </div>
  );
}
