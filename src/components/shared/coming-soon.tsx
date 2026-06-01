import type { LucideIcon } from "lucide-react";
import { Hammer } from "lucide-react";

interface ComingSoonProps {
  icon?: LucideIcon;
  title: string;
  description?: string;
}

/** Hali qurilmagan modul uchun joy-egasi (FE sprintlarda to'ldiriladi). */
export function ComingSoon({ icon: Icon = Hammer, title, description }: ComingSoonProps) {
  return (
    <div className="flex min-h-[50vh] flex-col items-center justify-center rounded-xl border border-dashed bg-card/50 p-10 text-center">
      <span className="mb-4 flex size-14 items-center justify-center rounded-2xl bg-primary/10 text-primary">
        <Icon className="size-7" />
      </span>
      <h2 className="text-lg font-semibold">{title}</h2>
      {description && <p className="mt-1 max-w-sm text-sm text-muted-foreground">{description}</p>}
    </div>
  );
}
